# Ruslan Alpenov: personal website

Trilingual (Қазақша, Русский, English) personal site built for KBTU Software Engineering, TSIS #01 "Personal website through vibe coding".

- Live site: https://alpenov.freedev.app/
- Hosting: InfinityFree, free subdomain, HTTPS
- Stack: static HTML/CSS/JS generated from JSON by a small Node.js build script. No frameworks, no external requests.

## Structure

See `AGENTS.md` for the repository map and rules, and `docs/` for requirements, content inventory, design, UML (PlantUML sources), test traceability, agentic review and the AI log.

## Build and test

Requires Node.js 22+ (no npm packages at runtime).

```bash
npm run build          # writes dist/
npm test               # static checks
npm run test:browser   # headless Chrome checks (Google Chrome must be installed)
```

Upload the contents of `dist/` (including `.htaccess`) into `htdocs` on InfinityFree.

## Licence

Code: MIT (see `LICENSE`). Text and photo: © Ruslan Alpenov, not for reuse.
