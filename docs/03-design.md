# 03. Design

## 1. Sitemap

```mermaid
flowchart TD
  root["/ (index.html)<br>language redirect + picker"] --> kk["/kk/"]
  root --> ru["/ru/"]
  root --> en["/en/"]
  subgraph each language
    home["index.html<br>Home"] --> edu["education.html"]
    home --> courses["courses.html"]
    home --> hobbies["hobbies.html"]
    home --> projects["projects.html"]
    home --> plans["plans.html"]
    home --> contact["contact.html<br>links + privacy"]
  end
  en --> home
  e404["/404.html<br>three languages"]
```

Every page links to every other page through the header menu, and to the same page in the other two languages through the switcher.

## 2. Wireframes

Low-fidelity, ASCII, kept in this file so they stay editable next to the design text. Screenshots of the built pages at the same widths are in `evidence/screenshots/`.

**Desktop (1280 px)**

```
+--------------------------------------------------------------------------+
| [skip link, hidden until focus]                                          |
| RA  Ruslan Alpenov     Home Education Courses Hobbies Projects Plans     |
|                        Contact                        [ ҚАЗ | РУС | ENG ] |
+--------------------------------------------------------------------------+
|                                                                          |
|  Hi, I'm Ruslan.                                   +-----------------+   |
|  3rd-year student at KBTU, Astana.                 |  photo or       |   |
|  One-paragraph intro.                              |  monogram RA    |   |
|  [ See projects ]  [ Contact ]                     +-----------------+   |
|                                                                          |
|  +---------------+  +---------------+  +---------------+                 |
|  | Education  -> |  | Projects   -> |  | Plans      -> |                 |
|  +---------------+  +---------------+  +---------------+                 |
|                                                                          |
+--------------------------------------------------------------------------+
| footer: privacy note · GitHub · source code · © 2026                     |
+--------------------------------------------------------------------------+
```

**Mobile (375 px)**

```
+-----------------------------+
| RA Ruslan Alpenov  [☰ Menu] |
| [ ҚАЗ | РУС | ENG ]         |
+-----------------------------+
| (menu opens as a full-width |
|  list under the header)     |
|                             |
| Hi, I'm Ruslan.             |
| 3rd-year student at KBTU.   |
| [ See projects ]            |
| [ Contact ]                 |
|                             |
| +-------------------------+ |
| | Education            -> | |
| +-------------------------+ |
| | Projects             -> | |
| +-------------------------+ |
+-----------------------------+
| footer                      |
+-----------------------------+
```

**Contact page:** label above each field (Name, Email, Message), error text directly under the field, Send button, then the privacy statement.

## 3. Architecture

```
content/kk.json  content/ru.json  content/en.json   all visible text, one file per language
src/layout.mjs                                      page shell (head, header, switcher, footer)
src/pages.mjs                                       body of each page, reads only content keys
src/css/site.css   src/js/site.js                   styling and small progressive enhancement
build.mjs                                           content × pages → dist/<lang>/<page>.html
public/.htaccess   public/404.html (generated)      hosting config
dist/                                               the only folder uploaded to htdocs
```

- **Navigation:** header menu with `aria-current="page"` on the current item; on screens below 768 px the menu collapses behind a button with `aria-expanded`. Without JavaScript the menu is simply shown open.
- **Language switching:** each page has three static URLs (`/kk/x.html`, `/ru/x.html`, `/en/x.html`). The switcher is three plain links to the same page in the other languages, plus `<link rel="alternate" hreflang>` in `<head>`. The root `index.html` picks a language from `navigator.languages` and also shows three links for visitors without JavaScript.
- **Hosting limitation (review R5):** InfinityFree puts a JavaScript anti-bot check in front of every page. On the live site a visitor without JavaScript stops at that check, so "works without JS" (D1, TC-11) is true for the site's own code and for local hosting only.
- **Storage:** no database. Content is versioned JSON in git. The visitor's last language is not stored (no cookies); the URL is the state.
- **Contact:** links to GitHub and LinkedIn only. The owner decided not to publish an e-mail address (FR-09 dropped on 3 Dec), so there is no form and no server code.

Diagrams (editable PlantUML):
- `docs/uml/sequence-language-switch.puml`: sequence diagram, visitor switches language.
- `docs/uml/components.puml`: component diagram, build and hosting.

## 4. Design decisions and trade-offs

| ID | Decision | Alternatives | Why | Cost |
|---|---|---|---|---|
| D1 | One static HTML file per page per language, built from JSON | (a) one page set, text swapped by JS; (b) PHP that picks the language | Correct `lang`, `<title>` and meta per language; works without JS; every language has a shareable URL; no server code to secure | 21 HTML files instead of 7; a build step is needed before upload |
| D2 | No login | PHP + MySQL sessions on InfinityFree | The brief makes login optional and gives no credit for cosmetic login; real auth means password storage and session handling to defend; nothing on the site is private | No private area; private photos simply are not published |
| D3 | Contact via GitHub and LinkedIn links (changed 3 Dec; first version: validated form + `mailto:`) | Formspree or similar; PHP `mail()`; `mailto:` form | `mail()` is disabled on the free plan; a form service would send visitor data to a third party; a `mailto:` form needs a published address, which the owner decided against | Visitors need a GitHub or LinkedIn account to write; no form to test |
| D4 | Own CSS, system fonts, inline SVG icons | Bootstrap / Tailwind, Google Fonts, icon packs | Small site; no licence chain; design is clearly original (the brief fails both students on similar sites); no third-party requests | More hand-written CSS |
| D5 | Build with Node.js locally, upload only `dist/` | Write 21 files by hand | Text in one place (NFR-07); missing translations fail the build | Node is needed on the author's machine (not on the server) |

## 4a. Visual update (4 Dec, owner request)

- Palette changed from teal to a monochrome white → grey → black gradient; all text pairs keep ≥ 4.5:1 (values noted in `site.css`).
- Dark theme: follows the system setting, can be switched with a button; the choice is kept in `localStorage` (only the word `light` or `dark`, nothing personal). Without JavaScript the light theme is shown.
- Motion: heading shine, spotlight that follows the pointer over cards, cards fading in on scroll, a reading progress bar and a back-to-top button. All are off under `prefers-reduced-motion`, and content is fully visible without JavaScript.
- The effects were chosen after looking at the React Bits catalogue (github.com/DavidHDev/react-bits, MIT). No code was copied: React Bits components are React, this site is plain HTML/CSS/JS, and each effect was written from scratch in `site.css` and `site.js`.

## 5. Reused components and licences

None. No frameworks, fonts or icon packs. Test-only tools (headless Chrome via DevTools protocol, `axe-core` run in the test browser) are dev dependencies and are not uploaded. Their licences are listed in `README.md`.
