# Exchange 4: agentic code review

- Tool: Claude Code, read-only Explore sub-agent (no write tools), model Claude Opus 5.5
- Prompt: `docs/ai-log/06-review-prompt.md` (exact text sent)
- Verification of every finding and the decisions: `docs/07-review.md`

## Response (full, unedited)

I found 22 problems: 2 high, 10 medium and 10 low. I read every file you listed. I did not run `npm test` or `npm run test:browser`, because both delete and rebuild `dist/` and this review was read-only. Paths are relative to `/Users/ruslanalpenov/kbtu/kbtu/output/tsis01_personal_site/site`.

## Findings

**R1. The release build fails, so several Must requirements aren't delivered**
- **Criterion:** (1) requirements coverage
- **Where:** `content/en.json` lines 61, 83, 85, 115, 117, 173, 175 and 180. `kk.json` and `ru.json` have the same lines.
- **What is wrong:** Each language file still has 8 `"TODO"` values: `home.programme`, `education.programme`, `education.school`, `hobbies.hobbies`, `hobbies.achievements`, `plans.study`, `plans.career` and `contact.email`.
- **Why it matters:**
  - FR-02 (programme, school), FR-04, FR-06 and FR-07 (contact method) aren't implemented.
  - AC-01 needs the programme above the fold, and it's missing.
  - AC-03 fails, because Kazakh pages show the Latin text "TODO".
  - All 27 tests pass because they run against the development build. The only release check (`tests/build.test.mjs:80-92`) asserts that the release build *fails* while TODOs remain, so it passes in this state too.
- **Suggested fix:** Fill in the facts from `docs/02-content-inventory.md`. Add a test, or a CI step before upload, that runs `node build.mjs --release` and requires exit code 0.
- **Severity:** high
- **How to verify:** `npm run build:release` exits with "8 content value(s)…" ×3 languages. `grep -c '"TODO"' content/*.json`.

**R2. The privacy test blocks the contact e-mail that FR-07 and FR-09 need**
- **Criterion:** (1) requirements coverage and (2) privacy
- **Where:** `tests/build.test.mjs:75`, and `src/pages.mjs:176-177`
- **What is wrong:**
  - The test fails on *any* e-mail address in `dist/`.
  - The contact form writes `contact.email` into both `action="mailto:…"` and `data-to`.
  - Once the real address is added, NFR-04/AC-11 fails. While the test passes, the form sends to `mailto:TODO`. The evidence log shows `recipient: TODO`.
- **Why it matters:** You can't have FR-07/FR-09 and a green test suite at the same time. The current "pass" proves the contact method is missing.
- **Suggested fix:**
  - Use a dedicated alias, not your main address (AGENTS.md rule 2).
  - In the test, allow only the exact `contact.email` value read from `content/en.json` and fail on any other address.
  - Keep the `@gmail.com` ban in `tests/privacy.test.mjs` only if the alias isn't a Gmail address.
- **Severity:** high
- **How to verify:** Put any test address into `contact.email` in all three files, then run `npm test`. The NFR-04/AC-11 test fails.

**R3. The keyboard focus ring is nearly invisible on the current-language link**
- **Criterion:** (3) accessibility
- **Where:** `src/css/site.css:54-58` together with `:177-178`
- **What is wrong:**
  - The focus outline is `#b8380a`, and `.lang-switch a:focus-visible` moves it inside the link with `outline-offset: -3px`.
  - On the current-language link, the background is the accent colour `#0c5a53`.
  - Orange on dark teal is about 1.4:1. WCAG 1.4.11 needs at least 3:1 for focus indicators.
- **Why it matters:**
  - It breaks AC-08 ("every interactive element… visible focus outline") on all 21 pages.
  - TC-10 (`tests-browser/site.browser.test.mjs:230-247`) only checks the skip link and doesn't detect this.
  - axe doesn't check focus indicators.
- **Suggested fix:**
  - Use a light outline colour for focused links on the accent background, e.g. `.lang-switch a[aria-current="true"]:focus-visible { outline-color: #fff; }`, or keep a positive offset.
  - Extend TC-10 to Tab through every focusable element, check `outlineStyle` and `outlineColor`, and compute the contrast against the background.
- **Severity:** medium
- **How to verify:** Open `/en/index.html` and press Tab until "Eng" is focused, then look at it or zoom in.

**R4. The privacy statement says more than the hosting allows**
- **Criterion:** (2) privacy
- **Where:** `content/en.json:198` (`contact.privacy`) and `:201` (`footer.privacyLink`). The kk and ru files say the same.
- **What is wrong:**
  - The text says the site "does not use cookies… stores nothing about visitors".
  - InfinityFree's JavaScript anti-bot check sets a cookie (usually `__test`) on visitors.
  - The host also keeps access logs with visitor IP addresses.
- **Why it matters:** A privacy statement that is false on the live host is a privacy and credibility problem (FR-07).
- **Suggested fix:** Reword along these lines: "This site sets no cookies of its own. The hosting provider sets a technical anti-bot cookie and keeps standard server logs." Update all three languages.
- **Severity:** medium
- **How to verify:** Open the live site in a private window, then DevTools → Application → Cookies.

**R5. "Works without JavaScript" isn't true on the live host**
- **Criterion:** (1) requirements coverage
- **Where:** `docs/03-design.md:90` and decision D1; `src/js/site.js:1-2`; TC-11 (`tests-browser/site.browser.test.mjs:249-267`)
- **What is wrong:** InfinityFree's anti-bot check needs JavaScript before it serves any page. Visitors without JS never reach the no-JS menu or the plain `mailto:` form fallback. The same applies to crawlers and link-preview bots.
- **Why it matters:** D1's "works without JS" claim and TC-11's evidence hold only on the local Node server.
- **Suggested fix:** Document this as a hosting limitation in D1, the risks section and the report. Don't claim no-JS support for the live site.
- **Severity:** medium
- **How to verify:** `curl -s https://<your-subdomain>/en/index.html | head`. You should get the anti-bot page (it loads `aes.js`), not the site.

**R6. HTTPS redirect, security headers and the 404 page are never checked on the live site**
- **Criterion:** (1) requirements coverage and (2) security
- **Where:** `public/.htaccess:6-10` and `:17-23`; `tests/build.test.mjs:52-60`
- **What is wrong:**
  - No test makes an `http://` request (AC-12).
  - No test reads response headers (NFR-05 says "live header check").
  - The static test only greps `.htaccess` for the strings `ErrorDocument` and `Content-Security-Policy`.
  - The headers sit inside `<IfModule mod_headers.c>`, so if InfinityFree lacks that module they disappear without any error.
  - `evidence/logs/` contains only `browser-local.json`. There is no live run.
  - TC-12 shows a 404 from the mock Node server (`site.browser.test.mjs:26-39`), not from Apache.
- **Why it matters:** AC-10, AC-12 and NFR-05 are unproven for the real host.
- **Suggested fix:**
  - Run `BASE_URL=https://… npm run test:browser` and commit `browser-live.json`.
  - Add a live test that checks `http://` returns 301 to `https://` and that the CSP and X-Content-Type-Options headers are present. Run it from inside the browser, because of the anti-bot cookie.
- **Severity:** medium
- **How to verify:** `ls evidence/logs`. In a browser, open `http://<site>/en/` and look at DevTools → Network → response headers.

**R7. No HSTS header**
- **Criterion:** (2) security
- **Where:** `public/.htaccess:17-23`
- **What is wrong:** The HTTPS redirect is there, but there's no `Strict-Transport-Security` header. A first visit over plain HTTP can still be intercepted.
- **Suggested fix:** `Header always set Strict-Transport-Security "max-age=31536000"`. Add it only after confirming HTTPS works on the subdomain.
- **Severity:** low
- **How to verify:** Look for the header in DevTools → Network on the live site.

**R8. Project links are never checked for HTTP 200 (AC-04)**
- **Criterion:** (1) requirements coverage
- **Where:** `tests-browser/site.browser.test.mjs:167-178`
- **What is wrong:** TC-07 lists the external repo and demo links, but only internal links get a status check.
- **Why it matters:** AC-04 says each link "returns HTTP 200". FR-05 ("safe to publish") has no check at all.
- **Suggested fix:** In TC-07, call Node's `fetch(u, { method: 'HEAD', redirect: 'follow' })` for each external URL, outside the page, because CORS blocks an in-page fetch. Assert 200.
- **Severity:** medium
- **How to verify:** Read the `"detail"` of TC-07 in `evidence/logs/browser-local.json`. It shows the external links listed but not checked.

**R9. The no-JS test (TC-11) can pass without checking anything**
- **Criterion:** (1) requirements coverage
- **Where:** `tests-browser/site.browser.test.mjs:255-258`
- **What is wrong:** If `b.eval` fails while scripts are disabled, the fallback only checks that `DOM.getDocument` returns a root. That is always true. The log records no detail, so you can't tell which branch ran.
- **Suggested fix:** Read the menu's state and main's text through the DevTools DOM calls instead of `eval`, for example `DOM.querySelector` plus `DOM.getBoxModel` on `#site-nav`, and `DOM.getOuterHTML` on `main`. Record which method was used. Fail if neither works.
- **Severity:** medium
- **How to verify:** Temporarily add `display:none` to `.site-nav` in `site.css` and run TC-11. If it still passes, the test proves nothing.

**R10. The Kazakh-page test (TC-04) doesn't check what its title promises**
- **Criterion:** (1) requirements coverage
- **Where:** `tests-browser/site.browser.test.mjs:118-129`
- **What is wrong:**
  - The title says "contain no TODO in release builds", but the test never looks for TODO.
  - AC-03 (no Russian or English text left on kk pages) isn't tested. The test only counts at least 7 distinct Kazakh letters across all pages.
  - It passes today even though kk pages show `TODO`.
- **Suggested fix:**
  - Fail if `body.innerText` contains `TODO`.
  - Compare every leaf value in `kk.json` with `ru.json` and `en.json`, and fail on identical strings outside an allowlist (project names, "GitHub", URLs).
- **Severity:** medium
- **How to verify:** `grep -c TODO dist/kk/plans.html` after `npm run build`.

**R11. The two static test files race on `dist/`**
- **Criterion:** (4) maintainability (flaky tests)
- **Where:** `tests/build.test.mjs:22-24` and `:85-91`; `tests/privacy.test.mjs:33`
- **What is wrong:**
  - `node --test tests/` runs both files in parallel processes.
  - `build.test` deletes and rebuilds `dist/`, while `privacy.test` walks `dist/` as soon as it loads. That can hit a half-deleted folder or scan a stale build.
  - If `dist/` is missing, `built = []` and the six pattern tests pass with nothing scanned. Only the last test catches it.
- **Suggested fix:** Build once before testing: `"test": "node build.mjs && node --test --test-concurrency=1 tests/"`. Remove the rebuilds from inside the tests, or have `privacy.test` build into its own temp folder.
- **Severity:** medium
- **How to verify:** `rm -rf dist && node --test tests/privacy.test.mjs`. The six pattern tests pass on an empty set.

**R12. "Above the fold" (AC-01) isn't tested**
- **Criterion:** (1) requirements coverage
- **Where:** no test covers it; `src/pages.mjs:36-54` is the relevant markup.
- **What is wrong:** Nothing checks that the name, programme and university are inside the first viewport at 1280 and 375 px.
- **Suggested fix:** In TC-05, for each width, check that the `getBoundingClientRect().bottom` of `#hero-title` and of the programme and university `dd` elements is less than or equal to `innerHeight`.
- **Severity:** medium
- **How to verify:** `grep -n "AC-01" tests*/*.mjs` returns nothing.

**R13. The root-redirect test (TC-13) doesn't prove the browser-language choice**
- **Criterion:** (1) requirements coverage
- **Where:** `tests-browser/site.browser.test.mjs:285`
- **What is wrong:** The assertion accepts any of `/kk|ru|en/`. A redirect that always went to English would pass. The English fallback for unsupported languages is never tested.
- **Suggested fix:**
  - Assert `/ru/` for `ru-RU`.
  - Add a case for an unsupported language such as `de-DE`, expecting `/en/`.
  - Set `navigator.languages` reliably, e.g. with the `--lang` flag or `Emulation.setUserAgentOverride` with `acceptLanguage`, then check `navigator.languages`.
- **Severity:** low
- **How to verify:** Temporarily change `choice = code` to `choice = 'en'` in `src/js/root.js`. TC-13 still passes.

**R14. The contact-form test's success checks are weak**
- **Criterion:** (1) requirements coverage
- **Where:** `tests-browser/site.browser.test.mjs:196-204`
- **What is wrong:**
  - The recipient in the `mailto:` link is never checked. It is `TODO` today.
  - The "nothing stored" check uses `/nothing|stored|saved|mail/i`. "mail" matches almost any sentence.
  - The success path runs only in English.
- **Suggested fix:**
  - Assert that the link starts with `mailto:` followed by the configured address.
  - Assert the status text equals `contact.success` from the content file, in all three languages.
- **Severity:** low
- **How to verify:** Read the TC-08 detail in `evidence/logs/browser-local.json`.

**R15. Courses have no descriptions (FR-03)**
- **Criterion:** (1) requirements coverage
- **Where:** `content/*.json` `courses.*` (around lines 87-111 in `en.json`); `src/pages.mjs:84-103`
- **What is wrong:** FR-03 says "with accurate descriptions". The page lists only course titles, and the 3rd-year courses are "current", not completed.
- **Suggested fix:** Either add a short description per course, with real facts only, or reword FR-03 and record the change.
- **Severity:** medium
- **How to verify:** Open `/en/courses.html`.

**R16. Page weight and Lighthouse (NFR-06) aren't tested**
- **Criterion:** (1) requirements coverage
- **Where:** `tests/build.test.mjs:62-70`. The test is labelled "NFR-06" but only checks for external hosts.
- **Suggested fix:** Add a static test that sums each page plus `site.css` and `site.js` and asserts ≤ 300 KB. Save a Lighthouse report to `evidence/`.
- **Severity:** low
- **How to verify:** `grep -rn "300" tests*`

**R17. The privacy scan misses git history, addresses and grades**
- **Criterion:** (2) privacy and (1) requirements coverage
- **Where:** `tests/privacy.test.mjs:25-31`
- **What is wrong:**
  - NFR-04 and AC-11 cover the public repository including git history. The test scans only files tracked now.
  - It doesn't check for a home address or grades.
  - It also skips `docs/00-plan.md` and `docs/ai-log/` entirely, not just the e-mail pattern for them.
- **Suggested fix:**
  - Scan `git log -p --all` with the same patterns.
  - Add a deny-list of personal tokens kept outside the repo (an untracked file or an environment variable) and check for those.
  - For the skipped files, exclude only the e-mail pattern, not every check.
- **Severity:** low
- **How to verify:** `git log -p --all | grep -nE '\b[0-9]{2}B[0-9]{6}\b'`, plus a manual check for address and grade terms.

**R18. Links and the e-mail are copied into all three language files, and nothing checks they match**
- **Criterion:** (4) maintainability
- **Where:** `build.mjs:47-60`; `content/*.json` (`site.githubUrl`, `projects.items[].repo/demo`, `contact.email`, `home.photo`)
- **What is wrong:** These aren't translated text, but `checkKeys` only checks that the keys exist. A typo in one language would publish a broken or wrong link on that language only.
- **Suggested fix:** Move these values to `content/common.json`, or make `checkKeys` fail when they differ between languages.
- **Severity:** low
- **How to verify:** Change one `repo` URL in `ru.json` and run `npm test`. It still passes.

**R19. Link addresses from content aren't checked before they go into `href`**
- **Criterion:** (2) security, defence in depth
- **Where:** `src/pages.mjs:125` and `:136`; `src/layout.mjs:83`
- **What is wrong:** Addresses are escaped, but their scheme isn't checked. A `javascript:` URL in a content file would be published as a working link.
- **Suggested fix:** In `build.mjs`, fail unless every URL value starts with `https://`.
- **Severity:** low
- **How to verify:** Set one `demo` to `javascript:alert(1)` and run `npm run build`. It succeeds.

**R20. The recipient address is percent-encoded in the `mailto:` link**
- **Criterion:** (1) requirements coverage, FR-09/AC-06
- **Where:** `src/js/site.js:101`
- **What is wrong:** `encodeURIComponent(d.to)` turns `@` into `%40`. Most mail apps accept this, but some don't. A 2000-character message can also go past the ~2000-character limit some mail apps put on `mailto:` links.
- **Suggested fix:** Use `'mailto:' + d.to`, since the address is your own fixed value. Consider lowering the message `maxlength`.
- **Severity:** low
- **How to verify:** After setting the real address, submit the form in Chrome on Windows (Outlook) and on macOS (Mail). Check the To field.

**R21. hreflang links use relative addresses**
- **Criterion:** (1) requirements coverage, NFR-08
- **Where:** `src/layout.mjs:46` and `:57`; `rootPage` lines 99-101
- **What is wrong:** Search engines expect full addresses in `hreflang` links. The root page also has no `x-default` link.
- **Suggested fix:** Add a `site.baseUrl` setting and output full addresses.
- **Severity:** low
- **How to verify:** `grep hreflang dist/en/index.html`

**R22. Small maintainability problems in the tests, tooling and docs**
- **Criterion:** (4) maintainability
- **What is wrong:**
  - `tools/browser.mjs:7` hard-codes the macOS Chrome path. The browser tests can't run on Linux CI or Windows.
  - If Chrome is missing, `targets` is undefined and the run crashes with a TypeError.
  - The tests redefine `LANGS`/`PAGES` instead of importing them from `src/render.mjs`.
  - Docs have drifted from the code:
    - `docs/03-design.md:26` points to `docs/wireframes/`, which is empty.
    - `AGENTS.md:24` and `README.md:11` mention traceability and review docs that don't exist.
    - `AGENTS.md` says browser tests live in `tests/`; they are in `tests-browser/`.
    - `docs/03-design.md:90` gives a 760 px breakpoint; the CSS uses 768 px.
- **Suggested fix:**
  - Read the Chrome path from a `CHROME_PATH` environment variable with a per-platform default, and fail with a clear message if it isn't found.
  - Import the constants from `src/render.mjs`.
  - Fix or remove the stale doc references.
- **Severity:** low
- **How to verify:** `ls docs/wireframes`; `grep -n 760 docs/03-design.md`; `grep -n "768" src/css/site.css`

## What I could not verify
- **Test runs:** I did not run `npm test` or `npm run test:browser`, because both rewrite `dist/`. The "passing" status and the TC-11 branch question come from the code and `evidence/logs/browser-local.json`.
- **Live hosting:** whether InfinityFree has `mod_headers`, allows `Options -Indexes`, honours `ErrorDocument 404`, and redirects `http://` to `https://`; the exact anti-bot cookie name; and whether the anti-bot page bypasses your CSP.
- **Tooling behaviour:** whether DevTools `Runtime.evaluate` still works when page scripts are disabled (it decides which TC-11 branch runs).
- **External links:** the HTTP status of the external repo and demo links, and whether those repos are safe to publish.
- **Performance and visuals:** Lighthouse scores, page weight, and what the screenshots actually show.
- **History and translation:** git history content (R17), and Kazakh translation quality beyond spotting leftover Latin text.
- **Contrast:** the CSS comments' contrast ratios are assumed correct. I computed only the focus-ring case in R3, by hand.

## My evaluation

This exchange helped me most. The reviewer showed that green tests were hiding a site that could not be released (R1, R2, R10, R14). I checked every finding with a command or a mutation before acting on it (`evidence/logs/review-verify.log`, `review-mutations.log`). Result: 18 accepted, 2 accepted with a different fix (R2, R18), 2 accepted in part (R17, R22), and one part rejected, because tests must not import the page list from the code they test. Its warning about the host's anti-bot cookie (R4) turned out to be true on the live site.
