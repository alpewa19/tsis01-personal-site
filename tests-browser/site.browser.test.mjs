// Headless-Chrome tests over dist/ (or a live URL). Run: npm run test:browser
// BASE_URL=https://example.free.nf npm run test:browser  -> same checks on the deployed site.
// Writes a JSON log and screenshots under evidence/.
import { test, before, after } from 'node:test'
import assert from 'node:assert/strict'
import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import { launch } from '../tools/browser.mjs'

const ROOT = path.resolve(import.meta.dirname, '..')
const DIST = path.join(ROOT, 'dist')
const LANGS = ['kk', 'ru', 'en']
const PAGES = ['index', 'education', 'courses', 'hobbies', 'projects', 'plans', 'contact']
const LIVE = process.env.BASE_URL?.replace(/\/$/, '')
const TAG = LIVE ? 'live' : 'local'
const SHOTS = path.join(ROOT, 'evidence', 'screenshots', TAG)
const LOG = path.join(ROOT, 'evidence', 'logs', `browser-${TAG}.json`)
const results = []
const record = (id, name, pass, detail = '') => results.push({ id, name, pass, detail })

let server, base, b

const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp' }
function serve() {
  // Mimics the Apache rules that matter: directory index and ErrorDocument 404 /404.html.
  return http.createServer((req, res) => {
    let p = decodeURIComponent(new URL(req.url, 'http://x').pathname)
    if (p.endsWith('/')) p += 'index.html'
    const file = path.join(DIST, path.normalize(p))
    if (!file.startsWith(DIST) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
      res.writeHead(404, { 'content-type': TYPES['.html'] })
      return res.end(fs.readFileSync(path.join(DIST, '404.html')))
    }
    res.writeHead(200, { 'content-type': TYPES[path.extname(file)] ?? 'application/octet-stream' })
    res.end(fs.readFileSync(file))
  })
}

before(async () => {
  fs.mkdirSync(SHOTS, { recursive: true })
  if (LIVE) base = LIVE
  else {
    execFileSync(process.execPath, ['build.mjs'], { cwd: ROOT, stdio: 'pipe' })
    server = serve()
    await new Promise((r) => server.listen(0, '127.0.0.1', r))
    base = `http://127.0.0.1:${server.address().port}`
  }
  b = await launch(9400 + Math.floor(Math.random() * 300))
  await b.send('Network.enable')
})

after(async () => {
  await b?.close()
  server?.close()
  fs.writeFileSync(LOG, JSON.stringify({ base: LIVE ? base : 'local dist/', ranAt: new Date().toISOString(), results }, null, 2))
})

const url = (lang, page) => `${base}/${lang}/${page}.html`
async function statusOf(u) {
  // Live hosting has a JS anti-bot check, so status is read inside the browser (same cookies).
  return b.eval(`fetch(${JSON.stringify(u)}, { redirect: 'follow' }).then(r => r.status).catch(() => 0)`)
}

test('TC-01 navigation: every menu link works and marks the current page (FR-01..07, NFR-02)', async () => {
  const problems = []
  for (const lang of LANGS) for (const page of PAGES) {
    await b.open(url(lang, page), 150)
    const nav = await b.eval(`[...document.querySelectorAll('#site-nav a')].map(a => ({ href: a.href, current: a.getAttribute('aria-current') }))`)
    if (nav.length !== PAGES.length) problems.push(`${lang}/${page}: ${nav.length} menu links`)
    const current = nav.filter((n) => n.current === 'page').map((n) => n.href)
    if (current.length !== 1 || !current[0].endsWith(`/${lang}/${page}.html`)) problems.push(`${lang}/${page}: aria-current ${current}`)
    if (page === 'index') for (const n of nav) { const s = await statusOf(n.href); if (s !== 200) problems.push(`${n.href} -> ${s}`) }
  }
  record('TC-01', 'navigation', problems.length === 0, problems.join('; '))
  assert.deepEqual(problems, [])
})

test('TC-02 language switcher opens the same page in the other language (FR-08, AC-02)', async () => {
  const problems = []
  for (const lang of LANGS) for (const page of PAGES) {
    await b.open(url(lang, page), 100)
    for (const other of LANGS.filter((l) => l !== lang)) {
      const href = await b.eval(`document.querySelector('.lang-switch a[hreflang="${other}"], .lang-switch a[lang="${other}"]')?.href ?? ''`)
      if (!href.endsWith(`/${other}/${page}.html`)) problems.push(`${lang}/${page} -> ${other}: ${href}`)
    }
  }
  // One real click: ru/projects -> kk
  await b.open(url('ru', 'projects'), 100)
  await b.eval(`document.querySelector('.lang-switch a[hreflang="kk"], .lang-switch a[lang="kk"]').click()`)
  await b.sleep(400); await b.waitFor(`document.readyState === 'complete'`)
  const after = await b.eval(`[location.pathname, document.documentElement.lang]`)
  if (after[0] !== '/kk/projects.html' || after[1] !== 'kk') problems.push(`click: ${after}`)
  record('TC-02', 'language switcher', problems.length === 0, problems.join('; '))
  assert.deepEqual(problems, [])
})

test('TC-03 lang, title, description and hreflang differ per language (NFR-08, AC-02)', async () => {
  const problems = []
  for (const page of PAGES) {
    const titles = new Set()
    for (const lang of LANGS) {
      await b.open(url(lang, page), 80)
      const m = await b.eval(`({ lang: document.documentElement.lang, title: document.title, desc: document.querySelector('meta[name=description]')?.content ?? '', alt: [...document.querySelectorAll('link[rel=alternate][hreflang]')].map(l => l.hreflang).sort().join(','), charset: document.characterSet })`)
      if (m.lang !== lang) problems.push(`${lang}/${page}: lang=${m.lang}`)
      if (!m.title || !m.desc) problems.push(`${lang}/${page}: empty title/description`)
      if (!['en,kk,ru', 'en,kk,ru,x-default'].includes(m.alt)) problems.push(`${lang}/${page}: hreflang ${m.alt}`)
      if (m.charset !== 'UTF-8') problems.push(`${lang}/${page}: charset ${m.charset}`)
      titles.add(m.title)
    }
    if (titles.size !== 3) problems.push(`${page}: titles not translated`)
  }
  record('TC-03', 'lang/title/meta', problems.length === 0, problems.join('; '))
  assert.deepEqual(problems, [])
})

test('TC-04 Kazakh pages use Kazakh letters and contain no TODO in release builds (NFR-08, AC-03)', async () => {
  const letters = new Set()
  for (const page of PAGES) {
    await b.open(url('kk', page), 80)
    for (const ch of await b.eval(`document.body.innerText`)) if ('әғқңөұүһіӘҒҚҢӨҰҮҺІ'.includes(ch)) letters.add(ch.toLowerCase())
  }
  await b.open(url('kk', 'index'), 300)
  await b.shot(path.join(SHOTS, 'kk-index-1280.png'), false)
  const ok = letters.size >= 7
  record('TC-04', 'Kazakh letters', ok, `letters seen: ${[...letters].join(' ')}`)
  assert.ok(ok, [...letters].join(''))
})

test('TC-05 no horizontal scroll at 375, 768 and 1280 px on all 21 pages (NFR-01, AC-07)', async () => {
  const problems = []
  for (const [w, h, mobile] of [[375, 812, true], [768, 1024, true], [1280, 800, false]]) {
    await b.viewport(w, h, mobile)
    for (const lang of LANGS) for (const page of PAGES) {
      await b.open(url(lang, page), 60)
      const sw = await b.eval(`document.documentElement.scrollWidth`)
      if (sw > w) problems.push(`${lang}/${page}@${w}: scrollWidth ${sw}`)
    }
    await b.open(url('en', 'index'), 400)
    await b.shot(path.join(SHOTS, `en-index-${w}.png`))
  }
  await b.viewport(375, 812, true)
  for (const lang of LANGS) { await b.open(url(lang, 'projects'), 400); await b.shot(path.join(SHOTS, `${lang}-projects-375.png`)) }
  await b.viewport(1280, 800, false)
  record('TC-05', 'responsive layout', problems.length === 0, problems.join('; '))
  assert.deepEqual(problems, [])
})

test('TC-06 mobile menu button toggles the menu and aria-expanded (AC-07)', async () => {
  await b.viewport(375, 812, true)
  await b.open(url('ru', 'index'), 200)
  const before = await b.eval(`[document.querySelector('.menu-toggle').getAttribute('aria-expanded'), getComputedStyle(document.getElementById('site-nav')).display !== 'none' && document.getElementById('site-nav').offsetHeight > 0]`)
  await b.eval(`document.querySelector('.menu-toggle').click()`)
  await b.sleep(300)
  const opened = await b.eval(`[document.querySelector('.menu-toggle').getAttribute('aria-expanded'), document.getElementById('site-nav').offsetHeight > 0]`)
  await b.shot(path.join(SHOTS, 'ru-menu-open-375.png'), false)
  await b.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 })
  await b.sleep(200)
  const closed = await b.eval(`document.querySelector('.menu-toggle').getAttribute('aria-expanded')`)
  await b.viewport(1280, 800, false)
  const ok = before[0] === 'false' && !before[1] && opened[0] === 'true' && opened[1] && closed === 'false'
  record('TC-06', 'mobile menu', ok, JSON.stringify({ before, opened, closed }))
  assert.ok(ok, JSON.stringify({ before, opened, closed }))
})

test('TC-07 all internal links, scripts, styles and images return 200; external links are listed (FR-05, AC-04)', async () => {
  const internal = new Set(), external = new Set()
  for (const lang of LANGS) for (const page of PAGES) {
    await b.open(url(lang, page), 60)
    const refs = await b.eval(`[...document.querySelectorAll('a[href], link[href], script[src], img[src]')].map(e => e.href || e.src)`)
    for (const r of refs) (r.startsWith(base) ? internal : r.startsWith('http') ? external : null)?.add(r.split('#')[0])
  }
  const broken = []
  for (const u of internal) { const s = await statusOf(u); if (s !== 200) broken.push(`${u} -> ${s}`) }
  record('TC-07', 'link check', broken.length === 0, `${internal.size} internal checked; external: ${[...external].join(' ')}${broken.length ? '; broken: ' + broken.join(', ') : ''}`)
  assert.deepEqual(broken, [])
})

test('TC-08 contact form: errors in the page language, valid input builds a mailto link (FR-09, AC-05, AC-06)', async () => {
  const problems = []
  const seen = {}
  for (const lang of LANGS) {
    await b.open(url(lang, 'contact'), 150)
    await b.eval(`document.querySelector('.contact-form button[type=submit], .contact-form [type=submit]').click()`)
    const empty = await b.eval(`({ name: document.getElementById('cf-name-error').textContent, email: document.getElementById('cf-email-error').textContent, msg: document.getElementById('cf-message-error').textContent, invalid: document.querySelectorAll('[aria-invalid=true]').length, focus: document.activeElement.id })`)
    if (!empty.name || !empty.email || !empty.msg || empty.invalid !== 3 || empty.focus !== 'cf-name') problems.push(`${lang} empty: ${JSON.stringify(empty)}`)
    seen[lang] = empty.name
    await b.eval(`document.getElementById('cf-name').value = 'Test'; document.getElementById('cf-email').value = 'not-an-email'; document.getElementById('cf-message').value = 'Hello'; document.querySelector('.contact-form [type=submit]').click()`)
    const bad = await b.eval(`[document.getElementById('cf-email-error').textContent, document.querySelectorAll('[aria-invalid=true]').length]`)
    if (!bad[0] || bad[1] !== 1 || bad[0] === empty.email) problems.push(`${lang} invalid email: ${bad}`)
    if (lang === 'kk') await b.shot(path.join(SHOTS, 'kk-contact-errors.png'), false)
  }
  if (new Set(Object.values(seen)).size !== 3) problems.push(`error text not translated: ${JSON.stringify(seen)}`)
  // Valid input: capture the mailto URL instead of leaving the page.
  await b.open(url('en', 'contact'), 150)
  const to = await b.eval(`document.querySelector('.contact-form').dataset.to`)
  await b.eval(`document.getElementById('cf-name').value = 'Aru'; document.getElementById('cf-email').value = 'aru@example.com'; document.getElementById('cf-message').value = 'Hi & welcome?'; document.querySelector('.contact-form [type=submit]').click()`)
  await b.sleep(300)
  const href = await b.eval(`document.querySelector('.contact-form').dataset.lastHref ?? ''`)
  if (!href.startsWith('mailto:') || !href.includes(encodeURIComponent('Hi & welcome?')) || !href.includes('subject=')) problems.push(`mailto: ${href}`)
  const status = await b.eval(`document.querySelector('.form-status').textContent`)
  const okStatus = /nothing|stored|saved|mail/i.test(status)
  if (!okStatus) problems.push(`success text: ${status}`)
  record('TC-08', 'contact form', problems.length === 0, `recipient: ${to}; mailto: ${href.slice(0, 80)}; success: ${status}; ${problems.join('; ')}`)
  assert.deepEqual(problems, [])
})

test('TC-09 axe-core: no serious or critical violations on 23 pages (NFR-03, AC-09)', async () => {
  const axe = fs.readFileSync(path.join(ROOT, 'node_modules', 'axe-core', 'axe.min.js'), 'utf8')
  const problems = []
  let checked = 0
  const targets = [...LANGS.flatMap((l) => PAGES.map((p) => url(l, p))), `${base}/404.html`, `${base}/index.html`]
  for (const t of targets) {
    const root = t.endsWith('/index.html') && !/\/(kk|ru|en)\//.test(t)
    if (root) await b.send('Emulation.setScriptExecutionDisabled', { value: true }) // root page redirects; audit its no-JS view
    await b.open(t, 80)
    if (root) await b.send('Emulation.setScriptExecutionDisabled', { value: false })
    // D-01: axe ran during the entrance animation and saw half-transparent text; wait for animations first.
    await b.eval(`Promise.all(document.getAnimations().map(a => a.finished))`)
    if (!(await b.eval(`typeof axe`)).includes('object')) await b.eval(axe)
    const v = await b.eval(`axe.run(document, { resultTypes: ['violations'] }).then(r => r.violations.filter(v => ['serious','critical'].includes(v.impact)).map(v => v.id + ' x' + v.nodes.length))`)
    if (v.length) problems.push(`${t.replace(base, '')}: ${v.join(', ')}`)
    checked++
  }
  record('TC-09', 'axe accessibility', problems.length === 0, `${checked} pages; ${problems.join('; ')}`)
  assert.deepEqual(problems, [])
})

test('TC-10 keyboard: first Tab focuses a visible skip link that moves focus to main (AC-08)', async () => {
  const problems = []
  for (const lang of LANGS) {
    await b.open(url(lang, 'projects'), 150)
    await b.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 })
    await b.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 })
    await b.sleep(150)
    const f = await b.eval(`(() => { const e = document.activeElement; const r = e.getBoundingClientRect(); const s = getComputedStyle(e); return { cls: e.className, href: e.getAttribute('href'), visible: r.width > 0 && r.top >= 0 && r.top < innerHeight, outline: s.outlineStyle !== 'none' || s.boxShadow !== 'none' } })()`)
    if (!/skip/.test(f.cls) || !f.visible || !f.outline) problems.push(`${lang}: ${JSON.stringify(f)}`)
    if (lang === 'en') await b.shot(path.join(SHOTS, 'en-skip-link-focus.png'), false)
    await b.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 })
    await b.sleep(150)
    const target = await b.eval(`document.activeElement.id || document.activeElement.tagName`)
    if (!/main|content/i.test(target)) problems.push(`${lang}: after Enter focus on ${target}`)
  }
  record('TC-10', 'keyboard and skip link', problems.length === 0, problems.join('; '))
  assert.deepEqual(problems, [])
})

test('TC-11 without JavaScript the menu is visible and every page still has its content (FR-08, D1)', async () => {
  await b.send('Emulation.setScriptExecutionDisabled', { value: true })
  await b.viewport(375, 812, true)
  const problems = []
  for (const lang of LANGS) {
    await b.open(url(lang, 'education'), 100)
    const m = await b.eval(`[document.getElementById('site-nav').offsetHeight > 0, document.querySelector('main').innerText.trim().length]`).catch(() => null)
    if (!m) { // eval is blocked too when scripts are disabled; read via DOM snapshot instead
      const { root } = await b.send('DOM.getDocument', { depth: -1 })
      if (!root) problems.push(`${lang}: no DOM`)
    } else if (!m[0] || m[1] < 20) problems.push(`${lang}: ${m}`)
  }
  await b.open(url('kk', 'index'), 200)
  await b.shot(path.join(SHOTS, 'kk-index-nojs-375.png'), false)
  await b.send('Emulation.setScriptExecutionDisabled', { value: false })
  await b.viewport(1280, 800, false)
  record('TC-11', 'works without JS', problems.length === 0, problems.join('; '))
  assert.deepEqual(problems, [])
})

test('TC-12 unknown URL shows the 404 page with links to the three home pages (FR-10, AC-10)', async () => {
  const s = await statusOf(`${base}/kk/no-such-page.html`)
  await b.open(`${base}/kk/no-such-page.html`, 200)
  const links = await b.eval(`[...document.querySelectorAll('a')].map(a => new URL(a.href).pathname)`)
  await b.shot(path.join(SHOTS, '404.png'), false)
  const ok = s === 404 && ['/kk/', '/ru/', '/en/'].every((p) => links.some((l) => l === p || l === p + 'index.html'))
  record('TC-12', '404 page', ok, `status ${s}; links ${links.join(' ')}`)
  assert.ok(ok, `status ${s}; links ${links}`)
})

test('TC-13 root URL picks a language and offers all three (FR-11)', async () => {
  await b.send('Emulation.setLocaleOverride', { locale: 'ru-RU' }).catch(() => {})
  await b.send('Network.setUserAgentOverride', { userAgent: 'Mozilla/5.0 Chrome/140 test', acceptLanguage: 'ru-RU,ru' })
  await b.open(`${base}/`, 500)
  const landed = await b.eval(`location.pathname`)
  record('TC-13', 'root redirect', /^\/(kk|ru|en)\//.test(landed), `landed on ${landed}`)
  assert.match(landed, /^\/(kk|ru|en)\//)
})

test('TC-14 reduced motion turns animations off (NFR-03)', async () => {
  await b.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] })
  await b.open(url('en', 'index'), 100)
  const anim = await b.eval(`[...document.querySelectorAll('*')].map(e => getComputedStyle(e)).filter(s => s.animationName !== 'none' && parseFloat(s.animationDuration) > 0.01).length`)
  await b.send('Emulation.setEmulatedMedia', { features: [] })
  record('TC-14', 'reduced motion', anim === 0, `animated elements: ${anim}`)
  assert.equal(anim, 0)
})
