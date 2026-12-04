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
  await b.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: 'light' }] })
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

test('TC-04 Kazakh pages use Kazakh letters, show no TODO and no untranslated strings (NFR-08, AC-03)', async () => {
  const letters = new Set()
  const problems = []
  for (const page of PAGES) {
    await b.open(url('kk', page), 80)
    const body = await b.eval(`document.body.innerText`)
    for (const ch of body) if ('әғқңөұүһіӘҒҚҢӨҰҮҺІ'.includes(ch)) letters.add(ch.toLowerCase())
    if (/\bTODO\b/.test(body)) problems.push(`kk/${page}: shows TODO`)
  }
  // R10: Latin words left on Kazakh pages are untranslated, unless they are names of products, tools or repositories.
  // 3 Dec: the owner's CV facts added these names (products, tools, organisations, the "til.lab" and "Next.js"/"Node.js" parts, the B2 language level).
  const NAMES = new Set(['AAA', 'ADS_Labs', 'C++', 'CS50P', 'CSS', 'Campus', 'GitHub', 'HSL', 'HTML', 'InfinityFree', 'JavaScript', 'Node-RED', 'NumPy', 'Python', 'Smart', 'UML', 'club-gear-desk-a6', 'color_palette_explorer', 'cs50p-prediction-checker', 'kk', 'pytest', 'smart-campus-practice-12',
    'Academy', 'B2', 'Docker', 'EPAM', 'Fizmat', 'Intellect', 'LinkedIn', 'Next', 'Node', 'Orda', 'Proryv', 'React', 'Supabase', 'Tech', 'Tillab', 'TypeScript', 'js', 'lab', 'til'])
  const values = []
  const walk = (o) => (typeof o === 'object' ? Object.values(o).forEach(walk) : values.push(String(o)))
  walk(JSON.parse(fs.readFileSync(path.join(ROOT, 'content', 'kk.json'), 'utf8')))
  for (const v of values.filter((v) => !v.startsWith('http') && v !== 'TODO')) {
    for (const w of v.match(/[A-Za-z][A-Za-z0-9+_-]*[A-Za-z0-9+_]|[A-Za-z]{1,2}/g) ?? []) if (!NAMES.has(w)) problems.push(`kk text has Latin word "${w}" in: ${v.slice(0, 50)}`)
  }
  if (letters.size < 7) problems.push(`only ${letters.size} Kazakh letters`)
  record('TC-04', 'Kazakh letters and translation completeness', problems.length === 0, `letters seen: ${[...letters].join(' ')}; ${problems.join('; ')}`)
  assert.deepEqual(problems, [])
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
    // R12 / AC-01: name, programme and university are visible without scrolling.
    for (const lang of LANGS) {
      await b.open(url(lang, 'index'), 60)
      await b.eval(`(scrollTo(0, document.body.scrollHeight), new Promise(r => setTimeout(r, 700))).then(() => Promise.all(document.getAnimations().filter(a => a.effect?.getTiming().iterations !== Infinity).map(a => a.finished)))`)
      const below = await b.eval(`[...document.querySelectorAll('h1, .facts dd, dl dd')].slice(0, 3).filter(e => e.getBoundingClientRect().bottom > innerHeight).map(e => e.textContent.trim().slice(0, 30))`)
      if (below.length) problems.push(`${lang}/index@${w}: below the fold: ${below.join(', ')}`)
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
  const broken = [], unverified = []
  for (const u of internal) { const s = await statusOf(u); if (s !== 200) broken.push(`${u} -> ${s}`) }
  // R8 / AC-04: external project links must answer 200 (checked from Node, CORS blocks it in the page).
  for (const u of external) {
    const s = await fetch(u, { redirect: 'follow', headers: { 'user-agent': 'site-link-check' } }).then((r) => r.status).catch((e) => e.message)
    // LinkedIn answers every automated request with its own status 999, so the profile link cannot be checked
    // from a script; it is listed as unverified (check it by hand) instead of being counted as broken.
    if (s === 999 && new URL(u).hostname === 'www.linkedin.com') unverified.push(`${u} -> 999`)
    else if (s !== 200) broken.push(`${u} -> ${s}`)
  }
  record('TC-07', 'link check', broken.length === 0, `${internal.size} internal and ${external.size} external checked${unverified.length ? '; unverified (bot-blocked): ' + unverified.join(', ') : ''}${broken.length ? '; broken: ' + broken.join(', ') : ''}`)
  assert.deepEqual(broken, [])
})

test('TC-08 contact page: GitHub and LinkedIn links, no form, no e-mail, privacy statement visible (FR-07, US-04, AC-05, AC-06)', async () => {
  // Changed 3 Dec: FR-09 (mailto form) dropped by the owner; the contact method is two profile links.
  const problems = []
  for (const lang of LANGS) {
    const c = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', `${lang}.json`), 'utf8'))
    await b.open(url(lang, 'contact'), 150)
    await b.eval(`(scrollTo(0, document.body.scrollHeight), new Promise(r => setTimeout(r, 700))).then(() => Promise.all(document.getAnimations().filter(a => a.effect?.getTiming().iterations !== Infinity).map(a => a.finished)))`)
    const m = await b.eval(`(() => {
      const main = document.querySelector('main')
      const links = [...main.querySelectorAll('a[href]')].map(a => ({ href: a.getAttribute('href'), text: a.textContent.trim(), visible: a.offsetWidth > 0 && a.offsetHeight > 0 }))
      const privacy = document.getElementById('privacy')
      return {
        links,
        forms: document.querySelectorAll('form').length,
        mailto: document.documentElement.outerHTML.toLowerCase().includes('mailto:'),
        email: /[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+\.[A-Za-z]{2,}/.test(document.documentElement.outerHTML),
        privacyText: privacy ? privacy.innerText : '',
        privacyVisible: !!privacy && privacy.offsetHeight > 0 && getComputedStyle(privacy).visibility !== 'hidden' && getComputedStyle(privacy).opacity === '1',
      }
    })()`)
    for (const [href, label] of [[c.site.githubUrl, c.contact.githubText], [c.site.linkedinUrl, c.contact.linkedinText]]) {
      const link = m.links.find((l) => l.href === href)
      if (!href.startsWith('https://')) problems.push(`${lang}: configured URL is not https: ${href}`)
      if (!link) problems.push(`${lang}: no link to ${href}`)
      else if (link.text !== label || !link.visible) problems.push(`${lang}: link ${href} text "${link.text}" visible ${link.visible}`)
    }
    if (m.forms !== 0) problems.push(`${lang}: ${m.forms} <form> element(s)`)
    if (m.mailto) problems.push(`${lang}: mailto: found`)
    if (m.email) problems.push(`${lang}: e-mail address found`)
    if (!m.privacyVisible || !m.privacyText.includes(c.contact.privacy)) problems.push(`${lang}: privacy statement not visible`)
    if (lang === 'kk') await b.shot(path.join(SHOTS, 'kk-contact.png'), false)
  }
  record('TC-08', 'contact page', problems.length === 0, problems.join('; ') || 'GitHub and LinkedIn links, no form, no mailto, privacy visible in kk/ru/en')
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
    await b.eval(`(scrollTo(0, document.body.scrollHeight), new Promise(r => setTimeout(r, 700))).then(() => Promise.all(document.getAnimations().filter(a => a.effect?.getTiming().iterations !== Infinity).map(a => a.finished)))`)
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
  // R3: the focus ring on the current-language link (accent background) must reach 3:1 (WCAG 1.4.11).
  await b.open(url('en', 'index'), 100)
  for (let i = 0; i < 40; i++) {
    await b.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 })
    await b.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 })
    if (await b.eval(`document.activeElement.matches('.lang-switch a[aria-current]')`)) break
  }
  const ring = await b.eval(`(() => { const s = getComputedStyle(document.activeElement); const L = (c) => { const v = c.match(/\\d+(\\.\\d+)?/g).slice(0, 3).map(Number).map((x) => x / 255).map((x) => x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2] }; const bgs = [s.backgroundColor, ...(s.backgroundImage.match(/rgba?\\([^)]+\\)/g) || [])].filter((c) => !/rgba\\([^)]*,\\s*0\\)$/.test(c)); const ratios = bgs.map((c) => { const [a, z] = [L(s.outlineColor), L(c)].sort((x, y) => x - y); return (z + 0.05) / (a + 0.05) }); return { focused: document.activeElement.matches('.lang-switch a[aria-current]'), outline: s.outlineColor, bg: bgs.join(' / '), ratio: +Math.min(...ratios).toFixed(2) } })()`)
  if (!ring.focused || ring.ratio < 3) problems.push(`current-language focus ring: ${JSON.stringify(ring)}`)
  await b.shot(path.join(SHOTS, 'en-lang-focus.png'), false)
  record('TC-10', 'keyboard and skip link', problems.length === 0, problems.join('; '))
  assert.deepEqual(problems, [])
})

test('TC-11 without JavaScript the menu is visible and every page still has its content (FR-08, D1)', async () => {
  await b.send('Emulation.setScriptExecutionDisabled', { value: true })
  await b.viewport(375, 812, true)
  const problems = []
  for (const lang of LANGS) {
    await b.open(url(lang, 'education'), 100)
    // R9: DevTools Runtime.evaluate still works when page scripts are disabled (verified), so no fallback branch.
    const m = await b.eval(`[document.documentElement.classList.contains('js'), document.getElementById('site-nav').offsetHeight, document.querySelector('main').innerText.trim().length]`)
    if (m[0] || !m[1] || m[2] < 20) problems.push(`${lang}: js-class ${m[0]}, nav height ${m[1]}, main text ${m[2]}`)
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

test('TC-13 root URL picks the browser language, English for anything else (FR-11)', async () => {
  // R13: check the choice itself, not just "some language".
  const cases = [['ru-RU', '/ru/'], ['kk-KZ', '/kk/'], ['de-DE', '/en/']]
  const problems = []
  for (const [locale, expect] of cases) {
    await b.send('Emulation.setUserAgentOverride', { userAgent: 'Mozilla/5.0 (Macintosh) Chrome/140 Safari/537.36', acceptLanguage: locale })
    await b.open(`${base}/`, 500)
    const [landed, langs] = await b.eval(`[location.pathname, navigator.languages.join(',')]`)
    if (!landed.startsWith(expect)) problems.push(`${locale} (navigator.languages ${langs}) -> ${landed}`)
  }
  await b.send('Emulation.setUserAgentOverride', { userAgent: 'Mozilla/5.0 (Macintosh) Chrome/140 Safari/537.36', acceptLanguage: 'en-US' })
  record('TC-13', 'root redirect', problems.length === 0, problems.join('; ') || cases.map((c) => c.join(' -> ')).join(', '))
  assert.deepEqual(problems, [])
})

test('TC-14 reduced motion turns animations off (NFR-03)', async () => {
  await b.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] })
  await b.open(url('en', 'index'), 100)
  const anim = await b.eval(`[...document.querySelectorAll('*')].map(e => getComputedStyle(e)).filter(s => s.animationName !== 'none' && parseFloat(s.animationDuration) > 0.01).length`)
  await b.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: 'light' }] })
  record('TC-14', 'reduced motion', anim === 0, `animated elements: ${anim}`)
  assert.equal(anim, 0)
})

test('TC-15 live only: http redirects to https, security headers, host cookie (AC-12, NFR-05, R4, R6)', { skip: !LIVE && 'live site only (set BASE_URL)' }, async () => {
  const problems = []
  const host = new URL(base).host
  await b.open(`http://${host}/en/index.html`, 1500)
  await b.waitFor(`document.readyState === 'complete' && location.pathname === '/en/index.html'`, 20000).catch(() => {})
  const proto = await b.eval(`location.protocol`)
  if (proto !== 'https:') problems.push(`http was not redirected: ${proto}`)
  const h = await b.eval(`fetch(location.href, { cache: 'no-store' }).then(r => Object.fromEntries(['content-security-policy', 'x-content-type-options', 'referrer-policy', 'x-frame-options', 'permissions-policy', 'strict-transport-security'].map(k => [k, r.headers.get(k)])))`)
  for (const k of ['content-security-policy', 'x-content-type-options', 'referrer-policy', 'x-frame-options']) if (!h[k]) problems.push(`missing header ${k}`)
  const cookies = await b.send('Network.getCookies', { urls: [`https://${host}/`] })
  const names = cookies.cookies.map((c) => c.name)
  record('TC-15', 'live HTTPS, headers, cookies', problems.length === 0, `protocol ${proto}; headers ${JSON.stringify(h)}; cookies set by host: ${names.join(', ') || 'none'}; ${problems.join('; ')}`)
  assert.deepEqual(problems, [])
})

test('TC-16 theme toggle, progress bar, back-to-top, scroll reveal; axe in the dark theme (added features)', async () => {
  const problems = []
  await b.viewport(1280, 800, false)
  await b.open(url('ru', 'projects'), 300)
  const before = await b.eval(`document.documentElement.dataset.theme`)
  await b.eval(`document.querySelector('.theme-toggle').click()`)
  const after = await b.eval(`[document.documentElement.dataset.theme, document.querySelector('.theme-toggle').getAttribute('aria-pressed'), getComputedStyle(document.body).color]`)
  if (after[0] === before) problems.push('theme did not change')
  await b.open(url('kk', 'projects'), 300)
  const kept = await b.eval(`document.documentElement.dataset.theme`)
  if (kept !== after[0]) problems.push(`theme not kept across pages: ${kept}`)
  const hiddenBefore = await b.eval(`document.querySelectorAll('[data-reveal]:not(.is-visible)').length`)
  await b.eval(`scrollTo(0, document.body.scrollHeight)`)
  await b.sleep(900)
  const ui = await b.eval(`({ notShown: document.querySelectorAll('[data-reveal]:not(.is-visible)').length, top: document.querySelector('.to-top').classList.contains('is-shown'), progress: getComputedStyle(document.querySelector('.scroll-progress span')).getPropertyValue('--progress').trim() })`)
  if (!(hiddenBefore > 0 && ui.notShown === 0)) problems.push(`reveal: ${hiddenBefore} -> ${ui.notShown}`)
  if (!ui.top) problems.push('back-to-top not shown after scrolling')
  if (!(parseFloat(ui.progress) > 0.9)) problems.push(`progress ${ui.progress}`)
  await b.shot(path.join(SHOTS, 'kk-projects-dark.png'), false)
  const axe = fs.readFileSync(path.join(ROOT, 'node_modules', 'axe-core', 'axe.min.js'), 'utf8')
  for (const t of [url('en', 'index'), url('kk', 'hobbies'), url('ru', 'contact')]) {
    await b.open(t, 300)
    await b.eval(`(scrollTo(0, document.body.scrollHeight), new Promise(r => setTimeout(r, 800)))`)
    if (!(await b.eval(`typeof axe`)).includes('object')) await b.eval(axe)
    const v = await b.eval(`axe.run(document, { resultTypes: ['violations'] }).then(r => r.violations.filter(v => ['serious','critical'].includes(v.impact)).map(v => v.id + ' x' + v.nodes.length))`)
    if (v.length) problems.push(`dark ${t.replace(base, '')}: ${v.join(', ')}`)
  }
  await b.eval(`document.querySelector('.theme-toggle').click()`)
  record('TC-16', 'added features', problems.length === 0, JSON.stringify({ before, after: after[0], kept, hiddenBefore, ...ui }) + ' ' + problems.join('; '))
  assert.deepEqual(problems, [])
})
