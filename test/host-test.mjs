import { EventEmitter } from 'node:events'
import { promises as fs } from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { apply } from '../index.js'

const temp = await fs.mkdtemp(path.join(os.tmpdir(), 'skill-rules-test-'))
const dsh = path.join(temp, 'dsh')
const userSkills = path.join(dsh, 'skills')
const project = path.join(temp, 'project')
const nested = path.join(project, 'sub')
await fs.mkdir(userSkills, { recursive: true })
await fs.mkdir(nested, { recursive: true })
await fs.mkdir(path.join(project, '.git'), { recursive: true })
process.env.DSH_HOME = dsh
process.env.DSH_AGENTS_HOME = path.join(temp, 'agents')

const fileSkillPath = path.join(userSkills, 'file-skill', 'SKILL.md')
await fs.mkdir(path.dirname(fileSkillPath), { recursive: true })
await fs.writeFile(fileSkillPath, [
  '---',
  'name: file-skill',
  'description: A file skill',
  '---',
  '',
  '# file skill',
  '',
].join('\n'), 'utf8')

const archiveSkillPath = 'C:\\\\fake\\\\app.asar\\\\skills\\\\archive-skill\\\\SKILL.md'

function readFlags(text) {
  const model = text.match(/^disable-model-invocation\s*:\s*(true|false)\s*$/m)
  const user = text.match(/^user-invocable\s*:\s*(true|false)\s*$/m)
  return {
    modelInvocable: !(model && model[1] === 'true'),
    userInvocable: !(user && user[1] === 'false'),
  }
}

function shadowName(name) {
  return path.join(userSkills, name, '.dsh-skill-rules.json')
}

async function shadowExists(name) {
  try { await fs.access(shadowName(name)); return true } catch { return false }
}

const mockSkills = {
  async snapshot() {
    const skills = []
    const shadowed = await shadowExists('archive-skill')
    if (shadowed) {
      skills.push({
        name: 'archive-skill',
        description: 'Archive skill',
        path: path.join(userSkills, 'archive-skill', 'SKILL.md'),
        source: 'user-dsh',
        provider: 'filesystem',
        invocation: { modelInvocable: false, userInvocable: false },
      })
    } else {
      skills.push({
        name: 'archive-skill',
        description: 'Archive skill',
        path: archiveSkillPath,
        source: 'bundled',
        provider: 'filesystem',
        invocation: { modelInvocable: true, userInvocable: true },
      })
    }
    const fileText = await fs.readFile(fileSkillPath, 'utf8')
    skills.push({
      name: 'file-skill',
      description: 'A file skill',
      path: fileSkillPath,
      source: 'user-dsh',
      provider: 'filesystem',
      invocation: readFlags(fileText),
    })
    skills.sort((a, b) => a.name.localeCompare(b.name))
    return { skills, complete: true }
  },
  async get(name) {
    if (name === 'file-skill') {
      return { name, description: 'A file skill', content: await fs.readFile(fileSkillPath, 'utf8'), path: fileSkillPath }
    }
    return { name: 'archive-skill', description: 'Archive skill', content: '# archive skill\n', path: archiveSkillPath }
  },
}

let route
const ctx = {
  webServer: {
    register(value) {
      route = value
      return () => {}
    },
  },
  effect(fn) {
    return fn()
  },
  get(name) {
    if (name === 'skills') return mockSkills
    return undefined
  },
}

apply(ctx)

function invoke(method, args) {
  return new Promise((resolve, reject) => {
    const req = new EventEmitter()
    req.method = 'POST'
    let status = 0
    const res = {
      writeHead(value) { status = value },
      end(body) {
        try { resolve({ status, body: JSON.parse(body) }) } catch (error) { reject(error) }
      },
    }
    route.handler(req, res)
    req.emit('data', Buffer.from(JSON.stringify({ method, args })))
    req.emit('end')
  })
}

function assert(condition, message) {
  if (!condition) throw new Error('ASSERT: ' + message)
}

try {
  let response = await invoke('overview', { cwd: nested })
  assert(response.body.ok, 'overview ok: ' + JSON.stringify(response.body))
  const skills = response.body.result.skills.skills
  assert(skills.length === 2, 'two skills')
  const archive = skills.find(skill => skill.name === 'archive-skill')
  assert(archive && archive.mode === 'archive' && archive.toggleable === true, 'archive skill toggleable via shadow')
  const file = skills.find(skill => skill.name === 'file-skill')
  assert(file && file.enabled === true, 'file skill enabled')

  response = await invoke('setSkillEnabled', { cwd: nested, name: 'archive-skill', enabled: false })
  assert(response.body.ok, 'disable archive: ' + JSON.stringify(response.body))
  assert(response.body.result.mode === 'shadow', 'shadow mode')
  assert(await shadowExists('archive-skill'), 'shadow marker created')
  response = await invoke('overview', { cwd: nested })
  const hidden = response.body.result.skills.skills.find(skill => skill.name === 'archive-skill')
  assert(hidden && hidden.enabled === false && hidden.managedShadow === true, 'archive hidden by shadow')

  response = await invoke('setSkillEnabled', { cwd: nested, name: 'archive-skill', enabled: true })
  assert(response.body.ok, 'enable archive: ' + JSON.stringify(response.body))
  assert(!(await shadowExists('archive-skill')), 'shadow removed')
  response = await invoke('overview', { cwd: nested })
  const restored = response.body.result.skills.skills.find(skill => skill.name === 'archive-skill')
  assert(restored && restored.enabled === true && restored.mode === 'archive', 'archive restored')

  response = await invoke('setSkillEnabled', { cwd: nested, name: 'file-skill', enabled: false })
  assert(response.body.ok, 'disable file: ' + JSON.stringify(response.body))
  let text = await fs.readFile(fileSkillPath, 'utf8')
  assert(/disable-model-invocation:\s*true/.test(text), 'file model disabled')
  assert(/user-invocable:\s*false/.test(text), 'file user disabled')
  response = await invoke('setSkillEnabled', { cwd: nested, name: 'file-skill', enabled: true })
  assert(response.body.ok, 'enable file')
  text = await fs.readFile(fileSkillPath, 'utf8')
  assert(!/disable-model-invocation/.test(text), 'file model key cleared')
  assert(!/user-invocable/.test(text), 'file user key cleared')

  await fs.writeFile(path.join(dsh, 'AGENTS.md'), '# global\n', 'utf8')
  await fs.writeFile(path.join(project, 'AGENTS.md'), '# root\n', 'utf8')
  await fs.writeFile(path.join(nested, 'CLAUDE.md'), '# nested\n', 'utf8')
  response = await invoke('overview', { cwd: nested })
  const rules = response.body.result.rules
  assert(rules.cwd === nested, 'rules cwd')
  assert(rules.projectRoot === project, 'project root from .git')
  assert(rules.global.length === 1 && rules.global[0].path === path.join(dsh, 'AGENTS.md'), 'global rule')
  assert(rules.project.length === 2, 'two project rules, got ' + rules.project.length)
  assert(rules.project[0].relative === 'AGENTS.md', 'root first')
  assert(rules.project[1].relative === 'sub\\CLAUDE.md' || rules.project[1].relative === 'sub/CLAUDE.md', 'nested second')

  response = await invoke('saveRule', { cwd: nested, path: path.join(nested, 'CLAUDE.md'), content: '# changed\n' })
  assert(response.body.ok, 'save nested rule: ' + JSON.stringify(response.body))
  assert((await fs.readFile(path.join(nested, 'CLAUDE.md'), 'utf8')) === '# changed\n', 'nested saved')

  response = await invoke('saveRule', { cwd: nested, path: path.join(dsh, '..', 'outside.md'), content: 'x' })
  assert(response.body.ok === false, 'outside path rejected')

  response = await invoke('saveRule', { path: path.join(dsh, 'AGENTS.md'), content: '# global changed\n' })
  assert(response.body.ok, 'no-cwd global rule save: ' + JSON.stringify(response.body))
  assert((await fs.readFile(path.join(dsh, 'AGENTS.md'), 'utf8')) === '# global changed\n', 'global saved without cwd')

  response = await invoke('overview', {})
  assert(response.body.ok && response.body.result.rules.cwd === null, 'no-cwd overview global only')
  assert(response.body.result.skills.skills.length === 2, 'no-cwd skills still listed')

  console.log('PASS: host skill and rules API')
  console.log('temp:', temp)
} finally {
  await fs.rm(temp, { recursive: true, force: true }).catch(() => {})
}
