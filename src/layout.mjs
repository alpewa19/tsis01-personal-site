// Page shell: <head>, header (brand, menu, language switcher), <main>, footer.
// No visible text here; everything is read from the content objects.

import { LANGS, PAGES, binder, attr } from './render.mjs';

function brandMark(c) {
  const { t } = binder(c);
  return `<svg class="brand__mark" viewBox="0 0 40 40" width="40" height="40" aria-hidden="true" focusable="false">
        <defs><linearGradient id="g-brand" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3a3a3a"/><stop offset="1" stop-color="#000"/></linearGradient></defs>
        <rect x="1.5" y="1.5" width="37" height="37" rx="9" class="mark-bg" fill="url(#g-brand)"/>
        <path d="M8 30 L20 9 L32 30" class="mark-line"/>
      </svg>
      <span class="brand__name">${t('site.name')}</span>`;
}

function nav(c, page) {
  const { a, t } = binder(c);
  const items = PAGES.map((p) => {
    const current = p === page ? ' aria-current="page"' : '';
    return `<li><a href="${p}.html"${current}>${t(`nav.${p}`)}</a></li>`;
  }).join('\n          ');
  return `<nav class="site-nav" id="site-nav" aria-label="${a('site.navLabel')}">
        <ul>
          ${items}
        </ul>
      </nav>`;
}

function switcher(c, all, page) {
  const { a } = binder(c);
  const links = LANGS.map((lang) => {
    const other = binder(all[lang]);
    const current = lang === c.lang.code;
    const currentAttr = current ? ' aria-current="true"' : '';
    return `<li><a href="../${lang}/${page}.html" lang="${lang}" hreflang="${lang}" title="${other.a('lang.name')}"${currentAttr}><span aria-hidden="true">${other.t('lang.short')}</span><span class="visually-hidden">${other.t('lang.name')}</span></a></li>`;
  }).join('');
  return `<nav class="lang-switch" aria-label="${a('site.switcherLabel')}">
        <ul>${links}</ul>
      </nav>`;
}

export function layout({ content, all, page, body }) {
  const c = content;
  const { a, t } = binder(c);
  const lang = c.lang.code;
  const alternates = LANGS.map(
    (l) => `<link rel="alternate" hreflang="${l}" href="../${l}/${page}.html">`
  ).join('\n  ');

  return `<!doctype html>
<html lang="${lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${a(`pages.${page}.title`)} · ${a('site.name')}</title>
  <meta name="description" content="${a(`pages.${page}.description`)}">
  ${alternates}
  <link rel="alternate" hreflang="x-default" href="../index.html">
  <link rel="icon" href="../favicon.svg" type="image/svg+xml">
  <link rel="stylesheet" href="../css/site.css">
  <script src="../js/site.js"></script>
</head>
<body class="page-${page}">
  <a class="skip-link" href="#main">${t('site.skipLink')}</a>
  <div class="scroll-progress" aria-hidden="true"><span></span></div>
  <header class="site-header">
    <div class="site-header__inner">
      <a class="brand" href="index.html">
      ${brandMark(c)}
      </a>
      <button class="menu-toggle" type="button" aria-expanded="false" aria-controls="site-nav" hidden>
        <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><path d="M4 7h16M4 12h16M4 17h16"/></svg>
        <span>${t('site.menuButton')}</span>
      </button>
      ${nav(c, page)}
      ${switcher(c, all, page)}
      <button class="theme-toggle" type="button" aria-pressed="false" data-label-dark="${a('site.themeDark')}" data-label-light="${a('site.themeLight')}" hidden>
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/></svg>
        <span class="visually-hidden">${t('site.themeDark')}</span>
      </button>
    </div>
  </header>
  <main id="main" tabindex="-1">
${body}
  </main>
  <footer class="site-footer">
    <div class="site-footer__inner">
      <p><a href="contact.html#privacy">${t('footer.privacyLink')}</a></p>
      <p><a href="${a('site.githubUrl')}" rel="me">${t('site.githubLabel')}</a></p>
      <p>${t('footer.copyright')}</p>
    </div>
  </footer>
  <a class="to-top" href="#main" hidden><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><path d="M12 19V5M5 12l7-7 7 7"/></svg><span class="visually-hidden">${t('site.backToTop')}</span></a>
</body>
</html>
`;
}

// Root page: picks a language with JS, shows three plain links for everyone.
export function rootPage(all) {
  const en = binder(all.en);
  const blocks = LANGS.map((lang) => {
    const b = binder(all[lang]);
    return `<li lang="${lang}"><a class="lang-card" href="${lang}/index.html" hreflang="${lang}"><span class="lang-card__label">${b.t('root.choose')}</span><span class="lang-card__name">${b.t('lang.name')}</span></a></li>`;
  }).join('\n      ');
  const alternates = LANGS.map(
    (l) => `<link rel="alternate" hreflang="${l}" href="${l}/index.html">`
  ).join('\n  ');
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${en.a('site.name')}</title>
  <meta name="description" content="${en.a('pages.index.description')}">
  ${alternates}
  <link rel="icon" href="favicon.svg" type="image/svg+xml">
  <link rel="stylesheet" href="css/site.css">
  <script src="js/root.js"></script>
</head>
<body class="page-root">
  <main id="main" class="picker">
    <h1 class="picker__name"><span lang="kk">${binder(all.kk).t('site.name')}</span> <span class="picker__sep" aria-hidden="true">/</span> <span lang="en">${en.t('site.name')}</span></h1>
    <ul class="picker__list">
      ${blocks}
    </ul>
  </main>
</body>
</html>
`;
}

// 404 page: served for any missing URL, so every path is absolute.
export function notFoundPage(all) {
  const en = binder(all.en);
  const blocks = LANGS.map((lang) => {
    const b = binder(all[lang]);
    return `<section lang="${lang}" class="nf__block">
      <h2>${b.t('notFound.title')}</h2>
      <p>${b.t('notFound.text')}</p>
      <p><a href="/${lang}/index.html" hreflang="${lang}">${b.t('notFound.homeLink')}</a></p>
    </section>`;
  }).join('\n    ');
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex">
  <title>404 · ${en.a('notFound.title')} · ${en.a('site.name')}</title>
  <meta name="description" content="${attr(all.en.notFound.text)}">
  <link rel="icon" href="/favicon.svg" type="image/svg+xml">
  <link rel="stylesheet" href="/css/site.css">
</head>
<body class="page-404">
  <main id="main" class="nf">
    <h1 class="nf__code">404</h1>
    ${blocks}
  </main>
</body>
</html>
`;
}
