# 07. Agentic review: verification and decisions

- **Reviewer:** Claude Code read-only Explore sub-agent (no write tools), model Claude Opus 5.5.
- **Prompt and full output:** `docs/ai-log/06-review-prompt.md`, `docs/ai-log/07-review-output.md`.
- **Context given:** AGENTS.md, requirements, design, all code and tests, hosting facts. The criteria were requirements, security and privacy, accessibility, maintainability.
- **Result:** 22 findings (2 high, 10 medium, 10 low).

Every finding was checked before acting on it. The checks are logged in:
- `evidence/logs/review-verify.log`: commands and probes;
- `evidence/logs/review-mutations.log`: each new test was made to fail on purpose, then the code was restored.

## Decisions

| ID | Finding (short) | Check | Verdict | Decision | Change / evidence |
|---|---|---|---|---|---|
| R1 | Release build fails, 8 facts per language are TODO | `node build.mjs --release` → "24 content value(s) are still TODO" | Confirmed | **Accepted** | Added a release-gate test `npm run check:release`. Facts must come from the owner; the gate stays red until they do. |
| R2 | E-mail test blocks the contact address the form needs | Read `tests/build.test.mjs`: any address fails the test, so FR-07 and green tests exclude each other | Confirmed | **Corrected** | The idea is right, but the fix differs from the suggestion. Both tests now allow only the exact `contact.email` from content and still fail on any other address. The site address will be a separate one, not the owner's main address. |
| R3 | Focus ring on the current-language link is almost invisible | Computed contrast of `#b8380a` on `#0c5a53`: **1.39:1** (needs 3:1) | Confirmed | **Accepted** | White ring on the accent background (8.07:1). TC-10 now tabs to that link and computes the ratio; the mutation (rule removed) makes TC-10 fail. |
| R4 | Privacy statement says "no cookies" but the host sets an anti-bot cookie | Code read now; live cookie to be confirmed after deploy | Confirmed (code), live pending | **Accepted** | Statement reworded in kk/ru/en: the site sets no cookies of its own; the host's anti-bot check sets one and keeps server logs. |
| R5 | "Works without JS" is false on the live host | InfinityFree serves a JS check first (hosting docs; live check pending) | Confirmed (design) | **Accepted** | Documented as a hosting limitation in `docs/03-design.md`. TC-11 is labelled as a local check. |
| R6 | HTTPS redirect, headers and 404 never checked live | `ls evidence/logs`: only a local run | Confirmed | **Accepted** | Live run of the same suite with `BASE_URL`, plus a header and redirect check in the browser, after deployment. |
| R7 | No HSTS header | `.htaccess` has no Strict-Transport-Security | Confirmed | **Accepted, deferred** | Added only after HTTPS works on the subdomain, as the reviewer advised. |
| R8 | External project links never checked for 200 | TC-07 detail listed them without a status | Confirmed | **Accepted** | TC-07 now fetches every external link from Node and requires 200. |
| R9 | TC-11 no-JS test could pass without checking | Probe: `Runtime.evaluate` still works with page scripts disabled, so the fallback branch was dead code | Partly confirmed (the test did check, but the dead branch hid that) | **Accepted** | Fallback removed; the test also asserts the `js` class is absent. Mutation `display:none` on the menu → TC-11 fails. |
| R10 | TC-04 title says "no TODO" but never checks it; AC-03 untested | `grep -c TODO dist/kk/plans.html` → 2 | Confirmed | **Accepted** | TC-04 fails on TODO and on any Latin word on kk pages that is not a product or repository name. It found "IT" (translation K4), fixed to "АТ". |
| R11 | Static tests race on `dist/`; privacy test passes on an empty `dist/` | `rm -rf dist; node --test tests/privacy.test.mjs` → 6 pass | Confirmed | **Accepted** | `npm test` builds once, then runs tests one by one; every privacy check fails if `dist/` is empty. |
| R12 | AC-01 "above the fold" not tested | `grep AC-01 tests*` → nothing | Confirmed | **Accepted** | TC-05 checks name, university and programme are inside the first viewport at 375/768/1280 in all languages. |
| R13 | Root redirect test accepts any language | Mutation "always English" was predicted to pass | Confirmed | **Accepted** | TC-13 checks ru-RU→/ru/, kk-KZ→/kk/, de-DE→/en/. Mutation result in the log. |
| R14 | Form success check weak, recipient unchecked, English only | TC-08 detail showed `recipient: TODO` | Confirmed | **Accepted** | TC-08 checks recipient and the exact success text in all three languages. It stays red until the owner sets the address. |
| R15 | Courses have no descriptions (FR-03) | Opened `/en/courses.html` | Confirmed | **Accepted** | One-line description per course in kk/ru/en, written from the owner's course records; owner to confirm wording. |
| R16 | Page weight not tested | `grep 300 tests*` → nothing | Confirmed | **Accepted** | Static test: each page plus CSS and JS ≤ 300 KB. Lighthouse report after deploy. |
| R17 | Privacy scan ignores git history, addresses, grades | `git log -p --all` was not scanned | Confirmed | **Accepted in part** | History is now scanned with the same patterns. A private deny-list kept outside the repo was not added: generic patterns plus owner review are enough for a 21-page site. |
| R18 | Links and e-mail copied into three files, no equality check | Changed one repo URL in ru.json → `npm test` still passed | Confirmed | **Corrected** | Not moved to `common.json` as suggested (that would split the content model for 5 keys). Instead the build fails if a link, e-mail or photo value differs between languages. Same mutation now stops the build. |
| R19 | `javascript:` URL in content would be published | Set a demo to `javascript:alert(1)` → build passed, link in HTML | Confirmed | **Accepted** | Build fails unless every content link starts with `https://`. |
| R20 | Recipient percent-encoded in `mailto:` | `grep encodeURIComponent(d.to)` | Confirmed | **Accepted** | The fixed address is no longer encoded; subject and body still are. |
| R21 | `hreflang` links are relative | `grep hreflang dist/en/index.html` | Confirmed | **Accepted, deferred** | Needs the final subdomain; done at deployment with a `SITE_URL` build setting. |
| R22 | Maintainability: Chrome path, test constants, stale docs | `ls docs/wireframes` → empty; 760 vs 768 px | Confirmed | **Accepted in part, one part rejected** | Docs fixed (wireframes stay as ASCII in the design doc, 768 px, AGENTS.md map). Chrome path from `CHROME_PATH` with a clear error. **Rejected:** "import LANGS/PAGES in tests from `src/render.mjs`". The tests keep their own expected list on purpose: if a page were dropped from the source list, a test importing that list would silently stop checking it. |

## Summary

| Verdict | Count | IDs |
|---|---|---|
| Accepted (as suggested) | 18 | R1, R3, R4, R5, R6, R7, R8, R9, R10, R11, R12, R13, R14, R15, R16, R19, R20, R21 (R6, R7 and R21 finish at deployment) |
| Corrected (idea right, fix changed) | 2 | R2, R18 |
| Accepted in part | 2 | R17, R22 |
| Rejected | 1 part | R22: importing the page list into tests |

The reviewer was right about the most important thing: a green test suite was hiding that the site was not releasable (R1, R2, R10, R14). After the fixes, the suite is red exactly where facts are missing.
