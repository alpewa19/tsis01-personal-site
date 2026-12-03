You are generating the FIRST working version of a personal website inside an existing git repository. Work only inside this directory:

/Users/ruslanalpenov/kbtu/kbtu/output/tsis01_personal_site/site

Before writing code, read these files in the repository. They are the specification and you must follow them:
- AGENTS.md (hard rules and repository map)
- docs/01-requirements.md (FR-01..FR-11, NFR-01..NFR-08, US-01..US-08, AC-01..AC-12)
- docs/02-content-inventory.md (which facts may be published)
- docs/03-design.md (sitemap, wireframes, architecture, decisions D1-D5)

## What to build

A static, trilingual (Kazakh `kk`, Russian `ru`, English `en`) personal website for Ruslan Alpenov, built by a Node.js script with no npm dependencies:

- `content/kk.json`, `content/ru.json`, `content/en.json`: ALL visible text, same keys in all three files. Include page titles, meta descriptions, menu labels, switcher labels, buttons, form labels, form validation messages, footer, privacy statement, 404 text, skip-link text, the mobile menu button label and alt texts.
- `src/layout.mjs`: exports a function that returns the full HTML document for one page (head with charset, viewport, title, meta description, hreflang alternates, CSS link; header with brand, nav with aria-current, language switcher linking to the SAME page in the other languages, mobile menu button; main; footer).
- `src/pages.mjs`: exports the body of each page: index (home), education, courses, hobbies, projects, plans, contact. Bodies read text only from the content object; no visible text literals in templates.
- `src/css/site.css`: original design, system font stack, no frameworks, mobile-first, breakpoints for 375/768/1280, visible focus outline, contrast at least 4.5:1, subtle animation that is disabled under `prefers-reduced-motion`.
- `src/js/site.js`: progressive enhancement only: (1) mobile menu toggle with aria-expanded (without JS the menu is visible), (2) contact form validation with messages in the page language (messages come from data attributes rendered from the content JSON), then open `mailto:` with encoded subject/body; nothing is sent to a server.
- `build.mjs`: reads the three JSON files, fails with a clear error if any key is missing in any language, renders 7 pages x 3 languages to `dist/<lang>/<page>.html`, writes `dist/index.html` (root: picks kk/ru/en from navigator.languages, default en, and also shows three plain links for no-JS visitors), writes `dist/404.html` (three languages on one page, links to the three home pages), copies CSS/JS, and copies everything in `public/` (create `public/.htaccess` with: force HTTPS redirect, `ErrorDocument 404 /404.html`, `X-Content-Type-Options nosniff`, `Referrer-Policy strict-origin-when-cross-origin`, a strict `Content-Security-Policy` allowing only 'self', `X-Frame-Options DENY`, `Permissions-Policy` disabling camera/microphone/geolocation, and charset utf-8). With `--release`, the build must fail if any content value is exactly "TODO".
- `package.json` with scripts `build` (node build.mjs) and `test` (node --test tests/). Add at least one smoke test in `tests/` that builds and checks that 21 pages exist with the right `lang` attribute.

## Facts you may use (and nothing else)

- Name: Ruslan Alpenov (Kazakh: Руслан Алпенов; Russian: Руслан Алпенов).
- 3rd-year student at KBTU (Kazakh-British Technical University), Astana is the city on his public GitHub profile.
- GitHub: https://github.com/alpewa19 (profile tagline: "Ruslan, Java Dev").
- 3rd-year courses (current year): Software Engineering; Cybersecurity Essentials; Networks and Security; Basics of Information Systems; Business Information Systems; Cross-Cultural Communication (English).
- 2nd-year courses: Algorithms and Data Structures; Cryptography; IT Infrastructure; Kazakh language.
- Self-study: Python through Harvard CS50P and a machine-learning study roadmap.
- Projects (all public):
  1. club-gear-desk-a6, https://github.com/alpewa19/club-gear-desk-a6 : equipment reservation feature for a fictional student club, built twice (plain JavaScript and Node-RED low-code) against one contract, with agentic AI code review and security testing. Live demo https://alpewa19.github.io/club-gear-desk-a6/code-based/
  2. smart-campus-practice-12, https://github.com/alpewa19/smart-campus-practice-12 : Smart Campus room availability checker, code-based vs low-code comparison.
  3. cs50p-prediction-checker, https://github.com/alpewa19/cs50p-prediction-checker : Python final project for CS50P that checks prediction results, with pytest tests.
  4. ADS_Labs, https://github.com/alpewa19/ADS_Labs : C++ labs for Algorithms and Data Structures.
  5. color_palette_explorer, https://github.com/alpewa19/color_palette_explorer : web tool for building colour palettes with HSL sliders, live at https://colorpaletteexplorer.netlify.app/
- Programme/specialisation, previous school, hobbies, achievements, plans, photo and contact e-mail are NOT known yet. Use the exact value "TODO" for every such value in all three languages. Do not guess them. The pages must still render (a TODO value is shown as-is in development builds).

## Constraints

- Hosting is InfinityFree (Apache, PHP available, NO Node.js on the server, PHP mail() disabled). Output in `dist/` must be plain static files.
- No external requests of any kind (no CDN, fonts, analytics, images from other hosts). Icons, if any, are inline SVG you draw yourself.
- Do not write any student ID, phone number, address or e-mail address into any file.
- Use straight, plain wording. No marketing adjectives.
- Kazakh must use proper Kazakh letters (ә, ғ, қ, ң, ө, ұ, ү, һ, і). Language switcher labels: "Қаз", "Рус", "Eng".
- Do not commit; leave the working tree for the human to review. Do not install packages.

When finished, run `node build.mjs` and `node --test tests/`, and report: the files you created, the command outputs, and anything you were unsure about.
