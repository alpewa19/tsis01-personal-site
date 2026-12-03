// Builds dist/ from content/*.json and the templates in src/.
// Usage: node build.mjs [--release]
//   --release  fail if any content value is still "TODO"

import { readFileSync, writeFileSync, mkdirSync, rmSync, cpSync, existsSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { LANGS, PAGES, TODO } from './src/render.mjs';
import { layout, rootPage, notFoundPage } from './src/layout.mjs';
import { pages } from './src/pages.mjs';

const ROOT = dirname(fileURLToPath(import.meta.url));
const DIST = join(ROOT, 'dist');
const release = process.argv.includes('--release');

function fail(message) {
  console.error(`build failed: ${message}`);
  process.exit(1);
}

// Flatten {a: {b: "x"}, list: ["y"]} to {"a.b": "x", "list.0": "y"}.
function flatten(node, prefix = '', out = {}) {
  if (node !== null && typeof node === 'object') {
    for (const [key, value] of Object.entries(node)) {
      flatten(value, prefix ? `${prefix}.${key}` : key, out);
    }
  } else {
    out[prefix] = node;
  }
  return out;
}

function loadContent() {
  const all = {};
  for (const lang of LANGS) {
    const file = join(ROOT, 'content', `${lang}.json`);
    try {
      all[lang] = JSON.parse(readFileSync(file, 'utf8'));
    } catch (err) {
      fail(`cannot read ${file}: ${err.message}`);
    }
    if (all[lang]?.lang?.code !== lang) fail(`content/${lang}.json: "lang.code" must be "${lang}"`);
  }
  return all;
}

function checkKeys(all) {
  const flat = Object.fromEntries(LANGS.map((l) => [l, flatten(all[l])]));
  const union = new Set(LANGS.flatMap((l) => Object.keys(flat[l])));
  const problems = [];
  for (const key of [...union].sort()) {
    for (const lang of LANGS) {
      const value = flat[lang][key];
      if (value === undefined) problems.push(`missing key "${key}" in content/${lang}.json`);
      else if (typeof value !== 'string') problems.push(`key "${key}" in content/${lang}.json must be a string`);
    }
  }
  if (problems.length) fail(`content keys differ between languages:\n  ${problems.join('\n  ')}`);
  return flat;
}

// R18: values that are not translated (links, photo) must be identical in all languages.
// R19: every link that comes from content must be https:// (no javascript:, data: or http:).
//      Profile links (site.*Url) are required; an empty project repo or demo means "no button".
const SAME_EVERYWHERE = /(^|\.)(githubUrl|linkedinUrl|repo|demo|photo|name)$/;
const URL_KEY = /(Url|\.repo|\.demo)$/;
const REQUIRED_URL_KEY = /Url$/;
function checkInvariants(flat) {
  const problems = [];
  for (const key of Object.keys(flat.en)) {
    if (SAME_EVERYWHERE.test(key) && !/^(courses|lang|site\.name)/.test(key)) {
      const values = new Set(LANGS.map((l) => flat[l][key]));
      if (values.size !== 1) problems.push(`"${key}" differs between languages: ${[...values].join(' | ')}`);
    }
    if (URL_KEY.test(key)) {
      for (const l of LANGS) {
        const v = flat[l][key];
        if ((v || REQUIRED_URL_KEY.test(key)) && !v.startsWith('https://')) problems.push(`"${key}" in ${l} is not an https:// link: ${v}`);
      }
    }
  }
  if (problems.length) fail(`content invariants broken:\n  ${problems.join('\n  ')}`);
}

function checkTodos(flat) {
  const todos = [];
  for (const lang of LANGS) {
    for (const [key, value] of Object.entries(flat[lang])) {
      if (value === TODO) todos.push(`${lang}: ${key}`);
    }
  }
  if (todos.length && release) {
    fail(`${todos.length} content value(s) are still "TODO":\n  ${todos.join('\n  ')}`);
  }
  return todos.length;
}

function write(relPath, html) {
  const file = join(DIST, relPath);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, html, 'utf8');
}

function copyDir(from, to) {
  if (!existsSync(from) || readdirSync(from).length === 0) return;
  cpSync(from, to, { recursive: true });
}

const all = loadContent();
const flat = checkKeys(all);
checkInvariants(flat);
const todoCount = checkTodos(flat);

rmSync(DIST, { recursive: true, force: true });
mkdirSync(DIST, { recursive: true });

let count = 0;
for (const lang of LANGS) {
  for (const page of PAGES) {
    let html;
    try {
      html = layout({ content: all[lang], all, page, body: pages[page](all[lang]) });
    } catch (err) {
      fail(`${lang}/${page}.html: ${err.message}`);
    }
    write(join(lang, `${page}.html`), html);
    count++;
  }
}
write('index.html', rootPage(all));
write('404.html', notFoundPage(all));

copyDir(join(ROOT, 'src', 'css'), join(DIST, 'css'));
copyDir(join(ROOT, 'src', 'js'), join(DIST, 'js'));
copyDir(join(ROOT, 'src', 'img'), join(DIST, 'img'));
copyDir(join(ROOT, 'public'), DIST);

console.log(`built ${count} pages (${LANGS.length} languages x ${PAGES.length} pages) + index.html + 404.html into dist/`);
if (todoCount) console.log(`note: ${todoCount} content value(s) are "TODO" (allowed in development builds, rejected with --release)`);
