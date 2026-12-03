### AI-use record

| # | Phase | Tool and model | Prompt (short) | What I used | Problems found | What I changed | How I verified |
|---|---|---|---|---|---|---|---|
| 1 | Planning | Claude Code, Claude Opus 5.5 | Analyse the TSIS brief and make a step-by-step plan | Requirements list, hosting limits, architecture D1–D4, day plan | The brief's example subdomain uses the student ID, which conflicts with its own privacy rule | Chose a subdomain without the ID | Compared the plan with the brief's eight tasks |
| 2 | Implementation | Claude Code sub-agent, Claude Opus 5.5 | Build the first version from the specification files (exact prompt in the evidence) | Whole first version (tag `v0-ai-first`) | Wireframe said "KBTU, Astana"; agent flagged it | Kept "Astana" only as my city | Build and 13 tests; my own browser check |
| 3 | Testing / quality | Read-only Explore sub-agent | Review the kk and ru translations against en | 17 of 21 suggestions | Reviewer not a native speaker; "IT" left on kk pages | Applied 17, kept 4 as they were | TC-04 Latin-word scan; my own read-through |
| 4 | Review | Read-only Explore sub-agent | Review requirements, security, accessibility, maintainability | 22 findings, see the table below | Green tests hid an unreleasable site (R1, R2, R10, R14); focus ring 1.39:1 | 20 fixes, 2 corrected fixes, 1 rejected part | Each finding checked by a command or a mutation (`evidence/logs/review-*.log`) |
| 5 | Refactoring | Claude Code sub-agent | Adapt templates, JS and tests to the new content shape (no e-mail, activities list) | Template, CSS, JS and test changes | Found that tillab.app was down (Vercel deployment paused) | Added the LinkedIn 999 exception only for that host | `npm test`, release gate and browser tests |
| 6 | Debugging / deployment | Claude Code, Claude Opus 5.5 | Deploy to InfinityFree and test the live site | Live test run, deployment log | Account creation failed once with a DNS error during an InfinityFree outage | Retried; documented | Status page; live tests (TC-01..TC-15) |

Full prompts and complete responses: `03_AI_Evidence.pdf`.
