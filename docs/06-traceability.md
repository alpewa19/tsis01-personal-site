# 06. Traceability: acceptance criteria → tests → results

Automated results come from `evidence/logs/browser-local.json` (local `dist/`), `evidence/logs/browser-live.json` (live HTTPS site) and `npm test` (static checks). Manual results come from `docs/09-manual-test.md`.

| AC | Requirement | Test(s) | Type | Evidence |
|---|---|---|---|---|
| AC-01 | Name, programme, university above the fold at 1280 and 375 px | TC-05 (above-the-fold part) | browser, local + live | browser-*.json, `evidence/screenshots/*/en-index-*.png` |
| AC-02 | Switcher opens the same page in Kazakh with `lang="kk"` and a Kazakh title | TC-02, TC-03, static "21 pages with the right lang" | browser + static | browser-*.json |
| AC-03 | No Russian/English text left on Kazakh pages | TC-04 (Latin-word scan + TODO), manual read-through | browser + manual | browser-*.json, manual test |
| AC-04 | Project cards state what/stack/role; links return 200 | TC-07 (internal and external links), manual check of LinkedIn | browser | browser-*.json |
| AC-05 | Contact page shows GitHub and LinkedIn links in the page language | TC-08 | browser | browser-*.json, `kk-contact.png` |
| AC-06 | No form, no e-mail, no `mailto:`; privacy statement visible | TC-08, static privacy tests | browser + static | browser-*.json, `npm test` |
| AC-07 | No horizontal scroll at 375 px; menu opens with a button | TC-05, TC-06 | browser | browser-*.json, `ru-menu-open-375.png` |
| AC-08 | Skip link first; visible focus everywhere | TC-10 (skip link, focus ring contrast on the accent background) | browser | browser-*.json, `en-skip-link-focus.png`, `en-lang-focus.png` |
| AC-09 | axe-core: no serious or critical violations | TC-09 (23 pages) | browser | browser-*.json |
| AC-10 | Unknown URL → 404 page with links to three home pages | TC-12 (local mock server and live Apache) | browser | browser-*.json, `404.png` |
| AC-11 | No ID, phone, address, grades or secrets in site or repo (incl. history) | static privacy tests (patterns over tracked files, `dist/` and `git log -p --all`) | static | `npm test` |
| AC-12 | `http://` redirects to `https://` | TC-15 (live only) | browser, live | browser-live.json |

## Other requirements

| Requirement | Test(s) |
|---|---|
| FR-01..FR-07 pages exist and are linked | TC-01, static "21 pages" |
| FR-08 three languages | TC-02, TC-03, TC-04 |
| FR-09 contact form | **dropped 3 Dec** (owner decision); replaced by AC-05/AC-06 |
| FR-10 404 page | TC-12 |
| FR-11 root language choice | TC-13 (ru-RU → /ru/, kk-KZ → /kk/, de-DE → /en/) |
| NFR-03 reduced motion | TC-14 |
| NFR-05 security headers, no third-party requests | static "no external resources", TC-15 headers (live) |
| NFR-06 page weight ≤ 300 KB | static R16 test |
| NFR-07 text only in content, release gate | static release-gate test (`RELEASE=1 npm test`), build invariants |
| B15/B17 added features: theme toggle kept across pages, progress bar, back-to-top, scroll reveal, axe in the dark theme | TC-16 |
| Works without JS (own code) | TC-11 (local only; on the live host the anti-bot check needs JS, see design R5) |

## Defects found by testing

| ID | Found by | Defect | Fix | Verified by |
|---|---|---|---|---|
| D-01 | TC-09 first run | axe reported colour-contrast on every page: it audited during the entrance animation, when text was half transparent | Test waits for `document.getAnimations()` to finish | TC-09 green on 23 pages |
| D-02 | Review R3 | Focus ring on the current-language link 1.39:1 | White ring on accent (8.07:1) | TC-10; mutation log |
| D-03 | Review R19 | Build accepted a `javascript:` link from content | Build rejects non-https links | review-verify.log |
| D-04 | Review R18 | One language could carry a different repo URL | Build checks link equality across languages | review-verify.log |
| D-05 | Review R4 | Privacy statement claimed "no cookies" although the host's anti-bot check sets one | Statement reworded in kk/ru/en | live cookie check (TC-15) |
| D-06 | TC-07 (exchange 5) | tillab.app answered 503: Vercel deployment paused | Owner decision: the Tillab card is kept without a link (repository private, live site paused) | TC-07 |
