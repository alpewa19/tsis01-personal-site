// Small helpers shared by layout.mjs and pages.mjs.
// They contain no visible text: every string comes from content/*.json.

export const LANGS = ['kk', 'ru', 'en'];
export const PAGES = ['index', 'education', 'courses', 'hobbies', 'projects', 'plans', 'contact'];
export const TODO = 'TODO';

const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

export function esc(value) {
  return String(value).replace(/[&<>"']/g, (ch) => ESCAPES[ch]);
}

// Look up a dotted key ("home.greeting", "courses.year3") and fail loudly if it is missing.
export function get(content, key) {
  let node = content;
  for (const part of key.split('.')) {
    if (node === null || typeof node !== 'object' || !(part in node)) {
      throw new Error(`Missing content key "${key}" for language "${content?.lang?.code ?? '?'}"`);
    }
    node = node[part];
  }
  return node;
}

// Text for element content. A "TODO" placeholder is marked so it stands out in development builds.
export function text(value) {
  if (value === TODO) return `<mark class="todo">${TODO}</mark>`;
  return esc(value);
}

// Text for attributes (title, alt, aria-label, data-*): escaped, never wrapped.
export function attr(value) {
  return esc(value);
}

// Bound helpers for one language.
export function binder(content) {
  return {
    t: (key) => text(get(content, key)),
    a: (key) => attr(get(content, key)),
    raw: (key) => get(content, key),
  };
}
