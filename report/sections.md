## 4. Implementation through vibe coding

**Platform.** Claude Code (Anthropic) with Claude Opus 5.5. I gave the specification to a separate Claude Code sub-agent in one prompt and committed its output unchanged as tag `v0-ai-first`, so the path from the first prompt to the release can be followed in git.

**Context engineering in the first prompt** (full text: `docs/ai-log/02-first-prompt.md`, exchange 2 in the AI evidence):
- it told the agent to read `AGENTS.md`, the requirements, the content inventory and the design before writing code;
- it listed the facts that may be used and marked everything unknown as the literal value `TODO`, with a release build that refuses to finish while any `TODO` is left;
- it stated the hosting limits (no Node.js on the server, PHP `mail()` disabled) and the privacy limits (no ID, phone or e-mail in any file);
- it fixed the file layout (content JSON, page shell, page bodies, CSS, JS, build script, `.htaccess`) and asked for a smoke test.

**What the first version got right.** 21 pages built from JSON, a working language switcher, a strict Content-Security-Policy, no external requests, and a mobile menu that works without JavaScript. The agent refused to invent my role in the projects and pointed out a real mistake in my own wireframe: KBTU is in Almaty, not in Astana.

**What I changed after the first version.**

| Change | Why | Commit |
|---|---|---|
| Project stacks and roles filled from my public repositories | the agent had left them `TODO` | `f6ba066` |
| Photo made optional (empty value shows the monogram) | I chose not to publish a photo | `899291e` |
| 17 wording fixes in Kazakh and Russian | translation review (exchange 3) | `bdcb6d8` |
| 20 code and test changes, see Section 7 | agentic review (exchange 4) | `32ea416` |
| Real facts from my CV and portfolio; no e-mail, no photo | owner content | `9c55862` |
| Contact form removed, activities list, optional repo/demo buttons | requirement change: I decided not to publish an e-mail address (exchange 5) | `74ea96f` |

**Clean-up checks.** No dead code (an unused `list()` helper and unused form styles were removed), no placeholder text (the release gate fails on `TODO`), no invented facts (every sentence is traced to `docs/02-content-inventory.md`), no secrets (privacy tests scan files, `dist/` and git history), no runtime packages (`axe-core` is a test-only dev dependency).

**Repository.** `README.md` (build, test, upload), `AGENTS.md` (rules for AI agents and a repository map), `docs/` (requirements, inventory, design, UML sources, traceability, review, deployment, AI log), `tests/` and `tests-browser/`, `LICENSE` (MIT for code; text and photo not licensed for reuse).

## 5. Multilingual implementation

- **Mechanism (decision D1).** One static page per page and language: `/kk/x.html`, `/ru/x.html`, `/en/x.html`. Each page has the correct `<html lang>`, a translated `<title>` and meta description, `hreflang` alternates and UTF-8. The switcher on every page links to the same page in the other two languages, so the visitor keeps their place.
- **Everything is translated**: content, menu, buttons, the skip link, the mobile-menu button, alt text and aria labels, the privacy statement, the footer and the 404 page. The build stops if any key is missing in any language.
- **Kazakh letters** (ә, ғ, қ, ң, ө, ұ, ү, һ, і) are checked on every Kazakh page (TC-04 saw 8 of the 9 distinct letters, because "һ" does not occur in the text). TC-04 also fails if a Latin word that is not a product or organisation name is left on a Kazakh page. It caught "IT", which was changed to "АТ".
- **Translation quality.** A read-only AI reviewer checked kk and ru against en (exchange 3) and gave 21 suggestions with confidence levels; 17 were applied. The reviewer itself said it is not a native speaker, so the Kazakh text also needs my own read-through, which is recorded in Section 6 as a manual check.
- **Root page.** `/` picks kk, ru or en from the browser languages, falls back to English, and also lists all three links for visitors without JavaScript.
