// Smoke tests over the built site. Run: node --test tests/
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DIST = join(ROOT, 'dist');
const LANGS = ['kk', 'ru', 'en'];
const PAGES = ['index', 'education', 'courses', 'hobbies', 'projects', 'plans', 'contact'];

function htmlFiles(dir) {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) return htmlFiles(p);
    return name.endsWith('.html') ? [p] : [];
  });
}

before(() => {
  execFileSync(process.execPath, ['build.mjs'], { cwd: ROOT, stdio: 'pipe' });
});

test('FR-08 / NFR-08: 21 pages exist with the right lang attribute and a title', () => {
  let found = 0;
  for (const lang of LANGS) {
    for (const page of PAGES) {
      const file = join(DIST, lang, `${page}.html`);
      assert.ok(existsSync(file), `missing ${lang}/${page}.html`);
      const html = readFileSync(file, 'utf8');
      assert.match(html, new RegExp(`<html lang="${lang}">`), `${lang}/${page}.html has wrong lang`);
      assert.match(html, /<meta charset="utf-8">/);
      assert.match(html, /<title>[^<]+<\/title>/);
      for (const other of LANGS) {
        assert.ok(html.includes(`href="../${other}/${page}.html"`), `${lang}/${page}.html: no switcher link to ${other}`);
      }
      found++;
    }
  }
  assert.equal(found, 21);
});

test('NFR-02: current page is marked with aria-current in the menu', () => {
  for (const page of PAGES) {
    const html = readFileSync(join(DIST, 'en', `${page}.html`), 'utf8');
    assert.ok(html.includes(`<a href="${page}.html" aria-current="page">`), `${page}: aria-current missing`);
  }
});

test('FR-10 / FR-11: root index, 404 page and .htaccess are generated', () => {
  const root = readFileSync(join(DIST, 'index.html'), 'utf8');
  for (const lang of LANGS) assert.ok(root.includes(`href="${lang}/index.html"`), `root: no link to ${lang}`);
  const notFound = readFileSync(join(DIST, '404.html'), 'utf8');
  for (const lang of LANGS) assert.ok(notFound.includes(`href="/${lang}/index.html"`), `404: no link to ${lang}`);
  const htaccess = readFileSync(join(DIST, '.htaccess'), 'utf8');
  assert.match(htaccess, /ErrorDocument 404 \/404\.html/);
  assert.match(htaccess, /Content-Security-Policy/);
});

test('NFR-05 / NFR-06: no external scripts, styles or images', () => {
  for (const file of htmlFiles(DIST)) {
    const html = readFileSync(file, 'utf8');
    const refs = [...html.matchAll(/<(?:script|img|link)\b[^>]*(?:src|href)="([^"]+)"/g)].map((m) => m[1]);
    for (const ref of refs) {
      assert.ok(!/^(https?:)?\/\//.test(ref), `${file}: external resource ${ref}`);
    }
  }
});

test('NFR-04 / AC-11: no e-mail address except the configured contact address, no phone numbers', () => {
  // R2: the contact form needs one address (FR-07, FR-09); any other address is a leak.
  const allowed = JSON.parse(readFileSync(join(ROOT, 'content', 'en.json'), 'utf8')).contact.email;
  for (const file of htmlFiles(DIST)) {
    const text = readFileSync(file, 'utf8');
    const emails = [...text.matchAll(/[\w.+-]+@[\w-]+\.[\w.]+/g)].map((m) => m[0]).filter((e) => e !== allowed);
    assert.deepEqual(emails, [], `${file}: unexpected e-mail address`);
    assert.doesNotMatch(text, /\+?7[\s-]?\(?\d{3}\)?[\s-]?\d{3}[\s-]?\d{2}[\s-]?\d{2}/, `${file}: looks like a phone number`);
  }
});

test('NFR-07: release build refuses "TODO" values while any are left', () => {
  const contents = LANGS.map((l) => readFileSync(join(ROOT, 'content', `${l}.json`), 'utf8'));
  const hasTodo = contents.some((c) => c.includes('"TODO"'));
  let failed = false;
  try {
    execFileSync(process.execPath, ['build.mjs', '--release'], { cwd: ROOT, stdio: 'pipe' });
  } catch {
    failed = true;
  }
  assert.equal(failed, hasTodo);
  // Restore a normal development build for the other checks and for local preview.
  execFileSync(process.execPath, ['build.mjs'], { cwd: ROOT, stdio: 'pipe' });
});

test('NFR-06 (R16): every page with its CSS and JS weighs at most 300 KB', () => {
  const assets = ['css/site.css', 'js/site.js'].reduce((n, f) => n + statSync(join(DIST, f)).size, 0);
  for (const file of htmlFiles(DIST)) {
    const total = statSync(file).size + assets;
    assert.ok(total <= 300 * 1024, `${file}: ${total} bytes`);
  }
});

// R1: the gate before upload. Run with RELEASE=1 (npm run check:release); it fails while any "TODO" is left.
test('NFR-07 (R1): release build succeeds', { skip: !process.env.RELEASE && 'set RELEASE=1 to run the release gate' }, () => {
  execFileSync(process.execPath, ['build.mjs', '--release'], { cwd: ROOT, stdio: 'pipe' });
});
