#!/usr/bin/env node
/**
 * Publish this directory to GitHub through the REST API.
 *
 * Handy when github.com (web pages and git transport) is slow or unreachable:
 * api.github.com is usually still fast. Creates the repository when missing,
 * then writes the whole tree as one commit on `main`.
 *
 * Usage:
 *   PowerShell   $env:GITHUB_TOKEN="ghp_xxx"; node scripts/publish-github.mjs
 *   cmd          set GITHUB_TOKEN=ghp_xxx && node scripts/publish-github.mjs
 *   bash         GITHUB_TOKEN=ghp_xxx node scripts/publish-github.mjs
 *
 * The token may instead live in %USERPROFILE%\.dsh-github-token (one line).
 * A token is a password: never commit it, never paste it into an issue or chat.
 *
 * Optional overrides: GITHUB_OWNER, GITHUB_REPO, GITHUB_BRANCH, GITHUB_PRIVATE,
 * GITHUB_COMMIT_NAME, GITHUB_COMMIT_EMAIL.
 *
 * Commits are authored as `<id>+<login>@users.noreply.github.com`, so the
 * account's real email address never appears in the public history.
 */
import { readFile, readdir } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const API = 'https://api.github.com'

let token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN
let tokenSource = 'environment'
if (!token) {
  const tokenFile = process.env.GITHUB_TOKEN_FILE || path.join(os.homedir(), '.dsh-github-token')
  try {
    token = (await readFile(tokenFile, 'utf8')).trim()
    tokenSource = '~/.dsh-github-token'
  } catch {}
}

const SKIP_DIRS = new Set(['.git', 'node_modules', 'tmp', 'coverage', 'dist', '.vscode', '.idea'])
const SKIP_FILES = new Set(['.DS_Store', 'Thumbs.db'])

if (!token) {
  console.error('Missing GitHub token.')
  console.error('Set GITHUB_TOKEN, or save a classic token (repo scope) to ~/.dsh-github-token')
  console.error('Create one at https://github.com/settings/tokens/new')
  process.exit(1)
}
console.log('Token source:', tokenSource)

const pkg = JSON.parse(await readFile(path.join(root, 'package.json'), 'utf8'))

function fromRepositoryUrl() {
  const match = /github\.com[/:]([^/]+)\/([^/.]+)/.exec(String(pkg.repository?.url || ''))
  return match ? { owner: match[1], repo: match[2] } : null
}

const parsed = fromRepositoryUrl()
const owner = process.env.GITHUB_OWNER || parsed?.owner || 'Shaws414'
const repo = process.env.GITHUB_REPO || parsed?.repo || pkg.name
const branch = process.env.GITHUB_BRANCH || 'main'
const isPrivate = /^(1|true|yes)$/i.test(process.env.GITHUB_PRIVATE || '')

async function gh(pathname, options = {}) {
  const response = await fetch(API + pathname, {
    ...options,
    headers: {
      accept: 'application/vnd.github+json',
      authorization: 'Bearer ' + token,
      'x-github-api-version': '2022-11-28',
      'content-type': 'application/json',
      'user-agent': repo + '-publisher',
      ...(options.headers || {}),
    },
  })
  const text = await response.text()
  let data = null
  if (text) {
    try {
      data = JSON.parse(text)
    } catch {
      data = text
    }
  }
  if (!response.ok) {
    const message = data && data.message ? data.message : String(response.status)
    const error = new Error(`${response.status} ${message} (${pathname})`)
    error.status = response.status
    throw error
  }
  return data
}

async function walk(dir, prefix = '') {
  const entries = await readdir(dir, { withFileTypes: true })
  const files = []
  for (const entry of entries) {
    const name = entry.name
    if (entry.isDirectory()) {
      if (SKIP_DIRS.has(name)) continue
      files.push(...await walk(path.join(dir, name), prefix ? prefix + '/' + name : name))
      continue
    }
    if (!entry.isFile()) continue
    if (SKIP_FILES.has(name) || name.endsWith('.tgz') || name.endsWith('.log')) continue
    files.push(prefix ? prefix + '/' + name : name)
  }
  return files
}

console.log('Repository:', `${owner}/${repo}`, '| branch:', branch)
const me = await gh('/user')
console.log('Authenticated as:', me.login)

const authorName = process.env.GITHUB_COMMIT_NAME || me.name || me.login
const authorEmail = process.env.GITHUB_COMMIT_EMAIL || `${me.id}+${me.login}@users.noreply.github.com`
const author = { name: authorName, email: authorEmail }
console.log('Commit author:', authorName, '<' + authorEmail + '>')

let repoInfo = null
try {
  repoInfo = await gh(`/repos/${owner}/${repo}`)
  console.log('Repository exists:', repoInfo.html_url)
} catch (error) {
  if (error.status !== 404) throw error
}

if (!repoInfo) {
  const body = JSON.stringify({
    name: repo,
    description: pkg.description,
    private: isPrivate,
    has_issues: true,
    has_wiki: false,
    auto_init: false,
  })
  repoInfo = me.login.toLowerCase() === owner.toLowerCase()
    ? await gh('/user/repos', { method: 'POST', body })
    : await gh(`/orgs/${owner}/repos`, { method: 'POST', body })
  console.log('Created repository:', repoInfo.html_url)
}

const files = await walk(root)
console.log('Uploading', files.length, 'files…')

async function readRef() {
  try {
    const ref = await gh(`/repos/${owner}/${repo}/git/ref/heads/${branch}`)
    return ref.object.sha
  } catch (error) {
    if (error.status === 404 || error.status === 409) return null
    throw error
  }
}

// The Git Data API rejects blob creation on a repository with no commits
// (409 "Git Repository is empty"), so seed an initial commit through the
// contents API; the commit below then replaces the whole tree.
let parentSha = await readRef()
if (!parentSha) {
  console.log('Empty repository: creating the initial commit…')
  await gh(`/repos/${owner}/${repo}/contents/.gitkeep`, {
    method: 'PUT',
    body: JSON.stringify({ message: 'chore: initialize repository', content: Buffer.from('init').toString('base64'), author, committer: author }),
  })
  parentSha = await readRef()
  if (!parentSha) throw new Error('failed to initialize the repository')
}

const tree = []
for (const file of files) {
  const content = await readFile(path.join(root, file))
  const blob = await gh(`/repos/${owner}/${repo}/git/blobs`, {
    method: 'POST',
    body: JSON.stringify({ content: content.toString('base64'), encoding: 'base64' }),
  })
  tree.push({ path: file, mode: '100644', type: 'blob', sha: blob.sha })
  console.log('  +', file, '(' + content.length + ' bytes)')
}

const createdTree = await gh(`/repos/${owner}/${repo}/git/trees`, {
  method: 'POST',
  body: JSON.stringify({ tree }),
})

const commit = await gh(`/repos/${owner}/${repo}/git/commits`, {
  method: 'POST',
  body: JSON.stringify({
    message: 'chore: publish ' + pkg.name + ' ' + pkg.version,
    tree: createdTree.sha,
    parents: [parentSha],
    author,
    committer: author,
  }),
})

await gh(`/repos/${owner}/${repo}/git/refs/heads/${branch}`, {
  method: 'PATCH',
  body: JSON.stringify({ sha: commit.sha, force: false }),
})

// Homepage and topics are cosmetic; never fail the publish because of them.
try {
  await gh(`/repos/${owner}/${repo}`, {
    method: 'PATCH',
    body: JSON.stringify({ homepage: 'https://github.com/' + owner + '/' + repo + '#readme' }),
  })
} catch (error) {
  console.warn('homepage update skipped:', error.message)
}
try {
  const topics = (pkg.keywords || []).filter((word) => /^[a-z0-9][a-z0-9-]{0,49}$/.test(word)).slice(0, 8)
  await gh(`/repos/${owner}/${repo}/topics`, {
    method: 'PUT',
    body: JSON.stringify({ names: topics }),
  })
} catch (error) {
  console.warn('topics update skipped:', error.message)
}

console.log('\nPublished:', repoInfo.html_url)
console.log('Commit:', commit.sha)
console.log('Files:', files.length)
