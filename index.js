/**
 * Host half of the “Skills & rules” bundle.
 *
 * Two jobs the browser half cannot do:
 *  - read the live skill catalog from `ctx.skills` and toggle a skill by
 *    changing its official invocation frontmatter (or, for skills shipped
 *    read-only inside the app archive, by placing a disabled placeholder in
 *    the user skills root that wins by discovery priority);
 *  - read and write the AGENTS.md/CLAUDE.md instruction chain for the current
 *    workspace using the same root and candidate rules as agent-instructions.
 */
import { constants as fsConstants, promises as fs } from 'node:fs'
import { existsSync } from 'node:fs'
import os from 'node:os'
import path from 'node:path'

export const name = 'dsh-skill-rules'

/** The web server is the only hard dependency. `skills` and `agents` are optional. */
export const inject = ['webServer']

const API_PATH = '/skill-rules/api'
const SHADOW_MARKER = '.dsh-skill-rules.json'
const SHADOW_HEADER = '# Disabled by the Skills & rules panel'
const MAX_BODY_BYTES = 2 * 1024 * 1024
const MAX_RULE_BYTES = 1024 * 1024
const MAX_PREVIEW_CHARS = 512 * 1024
const GLOBAL_CANDIDATES = ['AGENTS.md']
const PROJECT_CANDIDATES = ['AGENTS.md', 'CLAUDE.md', 'AGENTS.local.md', 'CLAUDE.local.md']

const SOURCE_GROUP = {
  'project-dsh': 'project',
  'project-agents': 'project',
  custom: 'custom',
  'user-dsh': 'user',
  'user-agents': 'user',
  bundled: 'bundled',
  runtime: 'runtime',
}

const SOURCE_RANK = {
  'project-dsh': 100,
  'project-agents': 200,
  custom: 300,
  'user-dsh': 400,
  'user-agents': 500,
  bundled: 600,
}

function dshHome() {
  return process.env.DSH_HOME || path.join(os.homedir(), '.dsh')
}

function agentsHome() {
  return process.env.DSH_AGENTS_HOME || path.join(os.homedir(), '.agents')
}

function userSkillsRoot() {
  return path.join(dshHome(), 'skills')
}

function pathKey(file) {
  const resolved = path.resolve(file)
  return process.platform === 'win32' ? resolved.toLowerCase() : resolved
}

function samePath(a, b) {
  return pathKey(a) === pathKey(b)
}

function isInsideArchive(file) {
  return /\.asar([\\/]|$)/i.test(file)
}

function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms))
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0
    const chunks = []
    req.on('data', (chunk) => {
      size += chunk.length
      if (size > MAX_BODY_BYTES) {
        reject(new Error('request body too large'))
        req.destroy()
        return
      }
      chunks.push(chunk)
    })
    req.on('end', () => {
      try {
        const body = Buffer.concat(chunks).toString('utf8')
        resolve(body ? JSON.parse(body) : {})
      } catch (error) {
        reject(error)
      }
    })
    req.on('error', reject)
  })
}

function send(res, status, payload) {
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
  })
  res.end(JSON.stringify(payload))
}

// ---------------------------------------------------------------------------
// Skill catalog
// ---------------------------------------------------------------------------

function lookupOptions(ctx, cwd, sessionId) {
  const options = {}
  if (typeof cwd === 'string' && cwd.trim() !== '') options.cwd = path.resolve(cwd)
  const agents = ctx.get('agents')
  if (sessionId && agents && typeof agents.get === 'function') {
    const agent = agents.get(sessionId)
    if (agent !== undefined) options.scope = agent
  }
  return options
}

function shadowDirFor(skillName) {
  return path.join(userSkillsRoot(), skillName)
}

function shadowSkillPath(skillName) {
  return path.join(shadowDirFor(skillName), 'SKILL.md')
}

function shadowMarkerPath(skillName) {
  return path.join(shadowDirFor(skillName), SHADOW_MARKER)
}

async function readShadowMarker(skillName) {
  try {
    const raw = await fs.readFile(shadowMarkerPath(skillName), 'utf8')
    const parsed = JSON.parse(raw)
    return parsed && parsed.managed === true ? parsed : undefined
  } catch {
    return undefined
  }
}

async function canWrite(file) {
  try {
    await fs.access(file, fsConstants.W_OK)
    return true
  } catch {
    return false
  }
}

async function describeSkill(ctx, skill, options) {
  const marker = await readShadowMarker(skill.name)
  const shadowPath = shadowSkillPath(skill.name)
  const managedShadow = marker !== undefined && skill.path !== undefined && samePath(skill.path, shadowPath)
  const originalPath = managedShadow && typeof marker.originalPath === 'string' ? marker.originalPath : skill.path
  const originalSource = managedShadow && typeof marker.originalSource === 'string'
    ? marker.originalSource
    : skill.source
  const group = SOURCE_GROUP[originalSource] || 'other'
  const invocation = skill.invocation || { modelInvocable: true, userInvocable: true }
  const enabled = !managedShadow && invocation.modelInvocable && invocation.userInvocable
  const partial = !managedShadow && invocation.modelInvocable !== invocation.userInvocable
  const runtime = skill.path === undefined
  const archive = !runtime && isInsideArchive(skill.path)
  const writable = !runtime && !archive && await canWrite(skill.path)
  const rank = SOURCE_RANK[originalSource]
  const shadowPriorityWorks = rank !== undefined && rank > 400
  const userRoot = userSkillsRoot()
  const shadowRootWritable = existsSync(userRoot)
    ? await canWrite(userRoot)
    : await canWrite(path.dirname(userRoot))

  let mode = 'file'
  if (managedShadow) mode = 'shadow'
  else if (runtime) mode = 'runtime'
  else if (archive) mode = 'archive'

  let toggleable = false
  let reason
  if (managedShadow) {
    toggleable = true
  } else if (runtime) {
    reason = 'runtime'
  } else if (mode === 'file' && writable) {
    toggleable = true
  } else if (archive || (mode === 'file' && !writable)) {
    if (shadowPriorityWorks && shadowRootWritable) {
      toggleable = true
    } else {
      reason = archive ? 'archive-readonly' : 'file-readonly'
    }
  }

  return {
    name: skill.name,
    description: skill.description,
    whenToUse: skill.whenToUse,
    path: originalPath,
    source: originalSource,
    group,
    provider: skill.provider,
    enabled,
    partial,
    modelInvocable: invocation.modelInvocable,
    userInvocable: invocation.userInvocable,
    mode,
    toggleable,
    reason,
    managedShadow,
    shadowPath: toggleable && (archive || managedShadow) ? shadowPath : undefined,
    rank,
  }
}

async function listSkills(ctx, cwd, sessionId) {
  const skills = ctx.get('skills')
  if (!skills || typeof skills.snapshot !== 'function') {
    return { available: false, skills: [], complete: false }
  }
  const options = lookupOptions(ctx, cwd, sessionId)
  let snapshot
  try {
    snapshot = await skills.snapshot(options)
  } catch (error) {
    return {
      available: false,
      error: error && error.message ? error.message : 'skill discovery failed',
      skills: [],
      complete: false,
    }
  }
  const rows = []
  for (const skill of snapshot.skills) {
    try {
      rows.push(await describeSkill(ctx, skill, options))
    } catch (error) {
      rows.push({
        name: skill.name,
        description: skill.description,
        path: skill.path,
        source: skill.source,
        group: SOURCE_GROUP[skill.source] || 'other',
        provider: skill.provider,
        enabled: Boolean(skill.invocation?.modelInvocable && skill.invocation?.userInvocable),
        partial: false,
        mode: 'unknown',
        toggleable: false,
        reason: 'inspect-failed',
      })
    }
  }
  return {
    available: true,
    scoped: options.scope !== undefined,
    complete: snapshot.complete,
    skills: rows,
  }
}

async function findSkillRow(ctx, cwd, sessionId, skillName) {
  const listed = await listSkills(ctx, cwd, sessionId)
  const row = listed.skills.find(skill => skill.name === skillName)
  if (row === undefined) throw new Error(`skill not found: ${skillName}`)
  return row
}

async function waitForSkillState(ctx, cwd, sessionId, skillName, expectedEnabled) {
  for (let attempt = 0; attempt < 16; attempt += 1) {
    await delay(120)
    try {
      const row = await findSkillRow(ctx, cwd, sessionId, skillName)
      if (row.enabled === expectedEnabled) return true
    } catch {
      // The catalog can be briefly empty while a shadow is replaced.
    }
  }
  return false
}

// ---------------------------------------------------------------------------
// Frontmatter flag editing
// ---------------------------------------------------------------------------

function detectEol(text) {
  return text.includes('\r\n') ? '\r\n' : '\n'
}

function editInvocationFlags(text, enabled) {
  const bom = text.startsWith('\uFEFF') ? '\uFEFF' : ''
  const body = bom === '' ? text : text.slice(1)
  const eol = detectEol(body)
  const hadTrailing = /\r?\n$/.test(body)
  const lines = body.replace(/\r?\n$/, '').split(/\r?\n/)
  if (lines.length === 0 || lines[0].trim() !== '---') {
    throw new Error('SKILL.md 缺少 YAML frontmatter，无法切换。')
  }
  let close = -1
  for (let index = 1; index < lines.length; index += 1) {
    const trimmed = lines[index].trim()
    if (trimmed === '---' || trimmed === '...') {
      close = index
      break
    }
  }
  if (close === -1) throw new Error('SKILL.md 的 YAML frontmatter 没有结束标记，无法切换。')

  const kept = lines.slice(0, close).filter((line) => {
    if (/^disable-model-invocation\s*:/.test(line)) return false
    if (/^user-invocable\s*:/.test(line)) return false
    return true
  })
  // Enabled is the absence of both keys: their defaults are model and user
  // invocable. Disabled writes both explicitly so the intent is visible.
  const flags = enabled ? [] : ['disable-model-invocation: true', 'user-invocable: false']
  const next = [...kept, ...flags, ...lines.slice(close)]
  return bom + next.join(eol) + (hadTrailing ? eol : '')
}

async function writeFileAtomic(file, content) {
  const directory = path.dirname(file)
  await fs.mkdir(directory, { recursive: true })
  const temporary = path.join(
    directory,
    `.${path.basename(file)}.skill-rules-${process.pid}-${Date.now()}.tmp`,
  )
  await fs.writeFile(temporary, content, 'utf8')
  try {
    await fs.rename(temporary, file)
  } catch (error) {
    await fs.rm(temporary, { force: true }).catch(() => {})
    throw error
  }
}

async function setFrontmatterFlags(file, enabled) {
  const current = await fs.readFile(file, 'utf8')
  const next = editInvocationFlags(current, enabled)
  if (next === current) return false
  await writeFileAtomic(file, next)
  return true
}

// ---------------------------------------------------------------------------
// Shadow placeholders for read-only / archived skills
// ---------------------------------------------------------------------------

function yamlString(value) {
  // JSON string syntax is a valid YAML double-quoted scalar.
  return JSON.stringify(String(value).replace(/\r?\n/g, ' '))
}

async function writeShadow(row, description) {
  const directory = shadowDirFor(row.name)
  if (existsSync(directory)) {
    const marker = await readShadowMarker(row.name)
    if (marker === undefined) {
      throw new Error(`用户技能目录已存在且不是本面板创建的：${directory}`)
    }
  }
  await fs.mkdir(directory, { recursive: true })
  const body = [
    '---',
    `name: ${row.name}`,
    `description: ${yamlString(description || 'Disabled by the Skills & rules panel.')}`,
    'disable-model-invocation: true',
    'user-invocable: false',
    '---',
    '',
    SHADOW_HEADER,
    '',
    `This placeholder hides the original \`${row.name}\` skill. Remove it from the panel to restore the original.`,
    '',
  ].join('\n')
  const marker = {
    managed: true,
    name: row.name,
    originalSource: row.source,
    originalPath: row.path,
    originalDescription: description || row.description,
    createdAt: new Date().toISOString(),
  }
  // Marker first: a half-written shadow must never be mistaken for a real
  // user skill. Without SKILL.md the provider does not list it yet.
  await writeFileAtomic(shadowMarkerPath(row.name), JSON.stringify(marker, null, 2))
  await writeFileAtomic(shadowSkillPath(row.name), body)
}

async function removeShadow(row) {
  const directory = shadowDirFor(row.name)
  const marker = await readShadowMarker(row.name)
  if (marker === undefined) return false
  await fs.rm(directory, { recursive: true, force: true })
  return true
}

async function setSkillEnabled(ctx, cwd, sessionId, skillName, enabled) {
  const row = await findSkillRow(ctx, cwd, sessionId, skillName)
  if (!row.toggleable) {
    const reasons = {
      runtime: '该技能由插件在运行时注册，没有可切换的文件。',
      'archive-readonly': '该技能位于只读的应用归档中，且无法用用户目录占位覆盖。',
      'file-readonly': '技能文件不可写，且无法用用户目录占位覆盖。',
      'inspect-failed': '读取技能状态失败，无法切换。',
    }
    throw new Error(reasons[row.reason] || '该技能无法在此切换。')
  }

  if (row.managedShadow) {
    if (enabled) {
      await removeShadow(row)
    } else {
      await writeShadow(row, row.description)
    }
    const verified = await waitForSkillState(ctx, cwd, sessionId, skillName, enabled)
    return { applied: true, verified, mode: 'shadow' }
  }

  if (enabled) {
    if (row.mode === 'archive') {
      throw new Error('该技能位于只读的应用归档中，无法直接启用。')
    }
    await setFrontmatterFlags(row.path, true)
    const verified = await waitForSkillState(ctx, cwd, sessionId, skillName, true)
    return { applied: true, verified, mode: 'file' }
  }

  if (row.mode === 'archive') {
    await writeShadow(row, row.description)
    const verified = await waitForSkillState(ctx, cwd, sessionId, skillName, false)
    return { applied: true, verified, mode: 'shadow' }
  }

  try {
    await setFrontmatterFlags(row.path, false)
    const verified = await waitForSkillState(ctx, cwd, sessionId, skillName, false)
    return { applied: true, verified, mode: 'file' }
  } catch (error) {
    // A read-only project/custom file cannot be edited; a user-root shadow
    // only wins for sources ranked below user-dsh.
    const rank = SOURCE_RANK[row.source]
    if (rank !== undefined && rank > 400) {
      await writeShadow(row, row.description)
      const verified = await waitForSkillState(ctx, cwd, sessionId, skillName, false)
      return { applied: true, verified, mode: 'shadow' }
    }
    throw error
  }
}

async function readSkillContent(ctx, cwd, sessionId, skillName) {
  const row = await findSkillRow(ctx, cwd, sessionId, skillName)
  let file = row.path
  let content
  let sourcePath = file

  if (row.managedShadow) {
    const marker = await readShadowMarker(skillName)
    if (marker && typeof marker.originalPath === 'string') {
      try {
        content = await fs.readFile(marker.originalPath, 'utf8')
        sourcePath = marker.originalPath
      } catch {
        // Fall through to the placeholder text.
      }
    }
  }

  if (content === undefined && file !== undefined) {
    try {
      content = await fs.readFile(file, 'utf8')
    } catch {
      content = undefined
    }
  }

  if (content === undefined) {
    const skills = ctx.get('skills')
    if (!skills || typeof skills.get !== 'function') throw new Error('当前环境没有技能注册表。')
    const definition = await skills.get(skillName, lookupOptions(ctx, cwd, sessionId))
    if (definition === undefined) throw new Error(`无法加载技能内容：${skillName}`)
    content = definition.content
    sourcePath = definition.path
  }

  const truncated = content.length > MAX_PREVIEW_CHARS
  return {
    name: skillName,
    path: sourcePath,
    content: truncated ? content.slice(0, MAX_PREVIEW_CHARS) : content,
    truncated,
  }
}

// ---------------------------------------------------------------------------
// AGENTS.md instruction chain
// ---------------------------------------------------------------------------

function findProjectRoot(cwd) {
  let current = path.resolve(cwd)
  while (true) {
    if (existsSync(path.join(current, '.git'))) return current
    const parent = path.dirname(current)
    if (parent === current) return path.resolve(cwd)
    current = parent
  }
}

function projectDirectories(root, cwd) {
  const target = path.resolve(cwd)
  const relative = path.relative(root, target)
  if (relative === '' || relative.startsWith('..') || path.isAbsolute(relative)) return [root]
  const parts = relative.split(path.sep).filter(Boolean)
  const directories = [root]
  let current = root
  for (const part of parts) {
    current = path.join(current, part)
    directories.push(current)
  }
  return directories
}

async function readRuleFile(file, scope, label, order) {
  try {
    const stat = await fs.stat(file)
    if (!stat.isFile()) return undefined
    const bytes = stat.size
    if (bytes > MAX_RULE_BYTES) {
      return {
        scope, label, path: file, order, exists: true, bytes,
        content: '', tooLarge: true, editable: false, modifiedAt: stat.mtimeMs,
      }
    }
    const content = await fs.readFile(file, 'utf8')
    return {
      scope, label, path: file, order, exists: true, bytes,
      content, tooLarge: false, editable: true, modifiedAt: stat.mtimeMs,
    }
  } catch {
    return undefined
  }
}

async function ruleDescriptors(cwd) {
  const root = findProjectRoot(cwd)
  const home = dshHome()
  const shared = agentsHome()
  const entries = []
  const targets = []

  const globalPaths = [
    { path: path.join(home, 'AGENTS.md'), label: 'Harness home' },
    { path: path.join(shared, 'AGENTS.md'), label: 'Shared agents home' },
  ]
  let order = 0
  for (const candidate of globalPaths) {
    order += 1
    const entry = await readRuleFile(candidate.path, 'global', candidate.label, order)
    if (entry) entries.push(entry)
  }

  const dirs = projectDirectories(root, cwd)
  for (const directory of dirs) {
    for (const name of PROJECT_CANDIDATES) {
      order += 1
      const entry = await readRuleFile(path.join(directory, name), 'project', name, order)
      if (entry) {
        entry.directory = directory
        entry.relative = path.relative(root, path.join(directory, name)) || name
        entries.push(entry)
      }
    }
  }

  const created = new Set(entries.map(entry => pathKey(entry.path)))
  const primaryProject = path.join(root, 'AGENTS.md')
  const primaryCwd = path.join(path.resolve(cwd), 'AGENTS.md')
  const createCandidates = [
    { scope: 'global', path: path.join(home, 'AGENTS.md'), label: 'Harness home' },
    { scope: 'project-root', path: primaryProject, label: 'Project root' },
  ]
  if (!samePath(primaryProject, primaryCwd)) {
    createCandidates.push({ scope: 'project-cwd', path: primaryCwd, label: 'Current directory' })
  }
  for (const candidate of createCandidates) {
    targets.push({
      ...candidate,
      exists: created.has(pathKey(candidate.path)),
    })
  }

  return { entries, targets, root, home, shared }
}

async function listRules(cwd) {
  const info = await ruleDescriptors(cwd)
  return {
    cwd: path.resolve(cwd),
    projectRoot: info.root,
    dshHome: info.home,
    agentsHome: info.shared,
    global: info.entries.filter(entry => entry.scope === 'global'),
    project: info.entries.filter(entry => entry.scope === 'project'),
    createTargets: info.targets,
  }
}

async function listGlobalRulesOnly() {
  const home = dshHome()
  const shared = agentsHome()
  const global = []
  let order = 0
  for (const candidate of [
    { path: path.join(home, 'AGENTS.md'), label: 'Harness home' },
    { path: path.join(shared, 'AGENTS.md'), label: 'Shared agents home' },
  ]) {
    order += 1
    const entry = await readRuleFile(candidate.path, 'global', candidate.label, order)
    if (entry) global.push(entry)
  }
  return {
    cwd: null,
    projectRoot: null,
    dshHome: home,
    agentsHome: shared,
    global,
    project: [],
    createTargets: [
      { scope: 'global', path: path.join(home, 'AGENTS.md'), label: 'Harness home', exists: global.some(entry => samePath(entry.path, path.join(home, 'AGENTS.md'))) },
    ],
  }
}

async function saveRule(cwd, file, content) {
  if (typeof file !== 'string' || file.trim() === '') throw new Error('缺少文件路径。')
  if (typeof content !== 'string') throw new Error('缺少文件内容。')
  if (Buffer.byteLength(content, 'utf8') > MAX_RULE_BYTES) {
    throw new Error('内容超过 1 MiB，请在外部编辑器中修改。')
  }
  const allowed = new Set()
  if (cwd === undefined) {
    // Without a workspace only the user-global files are addressable.
    const info = await listGlobalRulesOnly()
    for (const entry of info.global) allowed.add(pathKey(entry.path))
    for (const target of info.createTargets) allowed.add(pathKey(target.path))
  } else {
    const info = await ruleDescriptors(cwd)
    for (const entry of info.entries) allowed.add(pathKey(entry.path))
    for (const target of info.targets) allowed.add(pathKey(target.path))
  }
  const resolved = path.resolve(file)
  if (!allowed.has(pathKey(resolved))) {
    throw new Error('该路径不在当前工作区的 AGENTS.md 指令链中。')
  }
  await writeFileAtomic(resolved, content)
  const stat = await fs.stat(resolved)
  return { path: resolved, bytes: stat.size, modifiedAt: stat.mtimeMs }
}

// ---------------------------------------------------------------------------
// Plugin entry
// ---------------------------------------------------------------------------

export function apply(ctx) {
  ctx.effect(() => ctx.webServer.register({
    kind: 'prefix',
    path: API_PATH,
    handler: async (req, res) => {
      if (req.method !== 'POST') {
        send(res, 405, { ok: false, error: 'method not allowed' })
        return
      }
      try {
        const payload = await readJsonBody(req)
        const method = payload.method
        const args = payload.args || {}
        const cwd = typeof args.cwd === 'string' && args.cwd.trim() !== ''
          ? args.cwd
          : undefined
        const sessionId = typeof args.sessionId === 'string' ? args.sessionId : undefined

        if (method === 'overview') {
          const [skills, rules] = await Promise.all([
            listSkills(ctx, cwd, sessionId),
            cwd === undefined ? listGlobalRulesOnly() : listRules(cwd),
          ])
          send(res, 200, { ok: true, result: { skills, rules } })
          return
        }
        if (method === 'skillContent') {
          const name = typeof args.name === 'string' ? args.name : ''
          const result = await readSkillContent(ctx, cwd, sessionId, name)
          send(res, 200, { ok: true, result })
          return
        }
        if (method === 'setSkillEnabled') {
          const name = typeof args.name === 'string' ? args.name : ''
          if (typeof args.enabled !== 'boolean') throw new Error('缺少 enabled 参数。')
          const result = await setSkillEnabled(ctx, cwd, sessionId, name, args.enabled)
          send(res, 200, { ok: true, result })
          return
        }
        if (method === 'saveRule') {
          const file = typeof args.path === 'string' ? args.path : ''
          const result = await saveRule(cwd, file, args.content)
          send(res, 200, { ok: true, result })
          return
        }
        send(res, 200, { ok: false, error: `unknown method: ${String(method)}` })
      } catch (error) {
        send(res, 200, {
          ok: false,
          error: error && error.message ? error.message : 'request failed',
        })
      }
    },
  }), 'skill-rules: HTTP API')
}
