# Exchange 2: implementation (first version)

- Tool: Claude Code, general-purpose sub-agent, model Claude Opus 5.5
- Prompt: `docs/ai-log/02-first-prompt.md` (exact text sent)
- Context engineering: the prompt points to AGENTS.md, requirements, inventory and design; gives an explicit fact list; marks unknown facts as TODO; states hosting constraints.
- The code it produced is commit `v0-ai-first` (unchanged).

## Response (full, unedited)

The first version of the site is built: 21 pages (7 pages × 3 languages) plus the root page and the 404 page, all in `dist/`. Build and tests pass; the release build fails as intended while `"TODO"` values remain. Nothing is committed and no packages were installed.

**Command outputs**
```
$ node build.mjs
built 21 pages (3 languages x 7 pages) + index.html + 404.html into dist/
note: 48 content value(s) are "TODO" (allowed in development builds, rejected with --release)

$ node build.mjs --release   -> exit 1
build failed: 48 content value(s) are still "TODO":
  kk: home.programme
  kk: home.photo ...

$ node --test tests/
ℹ tests 13   ℹ pass 13   ℹ fail 0
```
6 of the 13 tests are mine. The other 7 come from a `tests/privacy.test.mjs` that I did not write; it appeared during my run, and I left it unchanged.

**Files created** (all under `/Users/ruslanalpenov/kbtu/kbtu/output/tsis01_personal_site/site/`)
- `content/kk.json`, `content/ru.json`, `content/en.json`: all visible text, with the same keys in each file. Course lists and project cards are arrays.
- `src/render.mjs`: shared helpers I added. It holds the language and page lists, HTML escaping, and a key lookup that throws if a key is missing. It also highlights `TODO` values with `<mark class="todo">` so they stand out in development builds.
- `src/layout.mjs`: page shell, root language picker and the three-language 404 page.
- `src/pages.mjs`: the seven page bodies, with no visible text in the templates.
- `src/css/site.css`: mobile-first layout with breakpoints at 768 and 1280 px, a visible focus outline, and an entrance animation that turns off under `prefers-reduced-motion`.
- `src/js/site.js`: the mobile menu button (with `aria-expanded`, and Escape closes it) and form validation that opens a `mailto:` link.
- `src/js/root.js`: picks kk, ru or en for the root page.
- `public/.htaccess`, `public/favicon.svg` (inline SVG I drew).
- `build.mjs`, `package.json`, `tests/build.test.mjs`.

**What I checked in a browser** (served from 127.0.0.1)
- No horizontal scroll on any of the 21 pages at 375, 768 or 1280 px.
- The mobile menu opens and closes and sets `aria-expanded`.
- Form errors show in Kazakh, and focus moves to the first wrong field.
- The root page redirected to `en/`.
- No console errors.

I did not run axe-core or a contrast tool. The contrast ratios are my own calculations, written as comments in the CSS.

**Things I was unsure about, for you to decide**
1. **Astana and KBTU:** KBTU is in Almaty, so I did not write "student at KBTU, Astana" as the wireframe does. Astana appears only as a separate "City" line on the home page.
2. **Extra TODOs:** I could not confirm your role on any of the five projects, or the tech stack of `smart-campus-practice-12` and `color_palette_explorer`. Those fields are `"TODO"`, which is why there are 48 in total.
3. **Content Security Policy:** scripts and styles are allowed only from the site itself (`'self'`), so root-page detection and the "JS on" flag run from external files rather than inline code. The rule `form-action 'self' mailto:` also lets the form work without JavaScript, where it opens the visitor's own mail app instead of sending anything to a server.
4. **Literals in templates:** the only text written directly in templates is "404" and the " · " title separator.
5. **Kazakh wording:** someone should proofread the Kazakh, as the requirements expect. I used "куки" instead of "cookie" and "аз кодты" for "low-code" so no English words are left on the Kazakh pages. Course names are translated rather than kept as official English titles.
6. **Header on desktop:** at 1280 px the long Kazakh menu labels didn't fit on one line with the name, so wide screens use two rows (name and language switcher, then the menu). This differs from the one-row desktop wireframe.
7. **Other files:** I didn't change `README.md` or `AGENTS.md`. Neither mentions `src/render.mjs` or the `build:release` script yet.
8. **Obsidian vault:** I didn't copy anything there, because the task limited me to this directory.

## My evaluation

Useful: a complete first version that already met most structural requirements (21 pages, switcher, CSP, no external requests). The agent refused to invent my project roles and caught a mistake in my own wireframe (KBTU is in Almaty, not Astana). Problems: my roles and two stacks were left as TODO, and the tests it wrote were too weak to notice that the site was not finished (found later in review). Changed: filled facts from my public repositories, made the photo optional. Verified with `npm test`, the release build and my own look in the browser.
