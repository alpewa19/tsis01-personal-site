# Instructions for AI agents working in this repository

Personal website of Ruslan Alpenov (KBTU, Software Engineering TSIS #01). Static site, three languages (kk, ru, en), hosted on InfinityFree.

## Hard rules

1. **No invented facts.** Every visible sentence comes from `content/*.json`. Never add an achievement, skill, date, school, grade or project that is not already in the content files or in `docs/02-content-inventory.md`. If a fact is missing, leave the key with the value `"TODO"`; the release build fails on it.
2. **No private data.** Never write a student ID, phone number, home address, grades, documents or the owner's main e-mail into any file. `npm test` greps for these.
3. **Text only in `content/`.** Templates in `src/` may not contain visible text. Every key must exist in all three language files.
4. **No third-party requests.** No CDN, web fonts, analytics or trackers. Inline SVG only.
5. **Plain tone.** No marketing words ("passionate", "innovative", "cutting-edge").
6. **Accessibility.** Semantic HTML, labels for every field, visible focus, alt text, contrast ≥ 4.5:1, `prefers-reduced-motion`.

## Map

| Path | What |
|---|---|
| `content/{kk,ru,en}.json` | All text |
| `src/layout.mjs`, `src/pages.mjs` | Page shell and page bodies (HTML strings, no text) |
| `src/css/site.css`, `src/js/site.js` | Styles, mobile menu, contact form |
| `build.mjs` | Builds `dist/` |
| `public/` | Copied as-is into `dist/` (`.htaccess`, favicon) |
| `tests/` | static `node --test` suites (build, privacy) |
| `tests-browser/` | headless-Chrome tests TC-01..TC-14 (set `BASE_URL` to test the live site) |
| `tools/` | headless-Chrome driver, PDF printer |
| `src/render.mjs` | language and page lists, escaping, content lookup |
| `docs/` | Requirements, inventory, design, UML, traceability (06), review decisions (07), AI log |

## Commands

```bash
npm run build      # content + templates -> dist/
npm test           # static tests over dist/
npm run test:browser   # headless Chrome tests (needs Google Chrome)
npm run check:release  # release gate: fails while any content value is "TODO"
```

## Requirement IDs

FR-01..FR-11, NFR-01..NFR-08, US-01..US-08, AC-01..AC-12 are defined in `docs/01-requirements.md`. Reference them in commit messages and tests.
