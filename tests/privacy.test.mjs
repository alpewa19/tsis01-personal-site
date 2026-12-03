// AC-11 / NFR-04 / NFR-05: nothing private and no secrets in the built site or the tracked source.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'

const ROOT = path.resolve(import.meta.dirname, '..')

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)])
}

// Patterns are generic on purpose so this file itself never contains the private values.
const PATTERNS = [
  ['KBTU-style student ID (two digits, letter B, six digits)', /\b\d{2}B\d{6}\b/],
  ['phone number (+7 / 8 followed by 10 digits)', /(\+7|\b8)[\s(-]*\d{3}[\s)-]*\d{3}[\s-]*\d{2}[\s-]*\d{2}\b/],
  ['private key block', /-----BEGIN [A-Z ]*PRIVATE KEY-----/],
  ['GitHub token', /\bgh[pousr]_[A-Za-z0-9]{30,}\b/],
  ['password assignment', /\b(password|passwd|ftp_pass)\s*[:=]\s*['"][^'"]{4,}/i],
  ['gmail address', /[A-Za-z0-9._%+-]+@gmail\.com/i],
]

const tracked = execFileSync('git', ['ls-files'], { cwd: ROOT, encoding: 'utf8' })
  .split('\n').filter(Boolean)
  .filter((f) => !f.startsWith('tests/privacy.test.mjs'))
  // the planning log and plan quote the brief, which names the teacher's submission address
  .filter((f) => !/^docs\/(00-plan|ai-log\/)/.test(f))
  .map((f) => path.join(ROOT, f))
  .filter((f) => fs.existsSync(f) && /\.(md|json|mjs|js|css|html|txt|puml|htaccess)$|\.htaccess$/.test(f))

const built = fs.existsSync(path.join(ROOT, 'dist')) ? walk(path.join(ROOT, 'dist')).filter((f) => /\.(html|css|js|htaccess)$|\.htaccess$/.test(f)) : []

for (const [name, re] of PATTERNS) {
  test(`no ${name} in tracked source or dist/`, () => {
    const hits = [...tracked, ...built].filter((f) => re.test(fs.readFileSync(f, 'utf8')))
    assert.deepEqual(hits.map((f) => path.relative(ROOT, f)), [])
  })
}

test('dist/ makes no requests to other hosts (NFR-05, NFR-06)', () => {
  assert.ok(built.length > 0, 'run npm run build first')
  const offenders = []
  for (const f of built.filter((f) => f.endsWith('.html') || f.endsWith('.css'))) {
    const s = fs.readFileSync(f, 'utf8')
    for (const m of s.matchAll(/(?:src|href)\s*=\s*"(https?:\/\/[^"]+)"|url\(\s*['"]?(https?:\/\/[^)'"]+)/g)) {
      const url = m[1] || m[2]
      const isNavigationLink = /<a\b[^>]*$/.test(s.slice(Math.max(0, m.index - 300), m.index))
      if (!isNavigationLink) offenders.push(`${path.relative(ROOT, f)}: ${url}`)
    }
  }
  assert.deepEqual(offenders, [])
})
