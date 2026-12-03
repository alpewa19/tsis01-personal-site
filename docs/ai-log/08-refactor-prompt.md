You are refactoring an existing static personal website after a change in requirements. Work only inside /Users/ruslanalpenov/kbtu/kbtu/output/tsis01_personal_site/site . Read AGENTS.md first and follow its hard rules (no invented facts, text only in content/*.json, no third-party requests).

The content files content/{kk,ru,en}.json were already updated by the owner and are the source of truth. Do not change any text value in them. The build currently fails or renders wrongly because the templates still expect the old content shape.

## What changed (owner decision, 3 Dec)

1. **No e-mail on the site.** The owner does not want any e-mail address published. FR-09 (contact form with mailto) is dropped. The contact page now shows two links, GitHub (`site.githubUrl`, `contact.githubText`) and LinkedIn (`site.linkedinUrl`, `contact.linkedinText`), plus the intro and the privacy statement. All `contact.*` form keys were removed from the content files.
2. **Hobbies page.** `hobbies.hobbies` is now an array of strings (render as a list). `hobbies.achievements` was replaced by `hobbies.activities`: an array of objects `{ title, place, period, text }`. `place` and `period` may be empty strings; do not render empty parts or leftover separators.
3. **Projects.** A project may have an empty `repo` (private repository). Render the Repository button only when `repo` is not empty, and the Demo button only when `demo` is not empty. The first project now only has a demo link.
4. **Education.** `education.year` now reads e.g. "3rd year (since 2024)"; no template change expected.

## Tasks

- Update `src/pages.mjs` (hobbies, projects, contact) and `src/css/site.css` (styles for the activities list and the contact links; remove styles that are no longer used by any template).
- Remove the contact-form code from `src/js/site.js` (keep the mobile menu and the `js` class). Remove the `form-action` part of the CSP in `public/.htaccess` only if nothing needs it any more (keep the CSP otherwise strict).
- Update `build.mjs` invariants if needed: `site.linkedinUrl` must be identical in all languages and start with https:// like the other link keys.
- Update tests:
  - `tests/build.test.mjs` and `tests/privacy.test.mjs`: no e-mail address may appear anywhere in `dist/` any more (no allowed exception), and no `mailto:` link.
  - `tests-browser/site.browser.test.mjs`: replace TC-08 (contact form) with a test of the new contact page in all three languages: GitHub and LinkedIn links present with the configured URLs, no `<form>`, no `mailto:`, privacy statement visible. Keep the TC-08 id. In TC-04 extend the allowlist of Latin product/organisation names with exactly the names that now appear in content/kk.json (check them, do not guess), and nothing else.
- Update `docs/01-requirements.md`: mark FR-09 as dropped (owner decision, no published e-mail), rewrite US-04 and its acceptance criteria AC-05/AC-06 for the link-based contact, and add a row in the backlog for the change. Do not delete history; strike-through or a "Changed" note is fine.

## Done means

`npm test` passes, `RELEASE=1 npm test` (the release gate) passes, and `npm run test:browser` passes. Run all three and report the outputs. Do not commit. Do not install packages. Report every file you changed and anything you were unsure about.
