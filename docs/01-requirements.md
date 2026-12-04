# 01. Requirements and Agile plan

Written before any site code was generated (tag `baseline`).

## 1. Context

| Item | Decision |
|---|---|
| Product | Personal website of Ruslan Alpenov, 3rd-year student at KBTU (Kazakh-British Technical University) |
| Audience | (A1) teachers who grade the course, (A2) classmates, (A3) internship recruiters and team leads, (A4) Kazakh-, Russian- and English-speaking visitors |
| User goals | Find out who Ruslan is and what he studies (A1–A3); see real work with links (A1, A3); contact him without hunting for an address (A3); read everything in their own language (A4) |
| Owner goals | One public page to send instead of a CV link; practice the full engineering cycle; publish nothing private |
| Scope (in) | Home, Education, Courses/portfolio, Hobbies and achievements, Projects, Plans, Contact with privacy statement; kk/ru/en; desktop and mobile; HTTPS on InfinityFree |
| Scope (out) | Login and private areas, blog, CMS, comments, analytics, cookies, server-side email |
| Constraints | Free InfinityFree account and free subdomain only, nothing bought; static hosting (InfinityFree has PHP/MySQL but no Node.js); PHP `mail()` disabled on the free plan; deadline 6 Dec 2026; individual work; original design (no templates) |
| Risks | Invented facts in AI text; weak Kazakh translation; personal data oversharing; hosting outage or slow SSL; anti-bot JS check on InfinityFree breaks plain HTTP checks; similarity to other students' sites |
| Exclusions | Student ID, home address, phone, grades, documents, other people's photos or data |

## 2. Functional requirements

| ID | Requirement | Priority |
|---|---|---|
| FR-01 | The site has a home page with a short introduction and a visible language switcher | Must |
| FR-02 | The site has an Education page: KBTU, programme, previous school | Must |
| FR-03 | The site has a Courses page listing completed courses or selected coursework with accurate descriptions | Must |
| FR-04 | The site has a Hobbies and achievements page | Must |
| FR-05 | The site has a Projects page; every link points to a public repository or demo that is safe to publish | Must |
| FR-06 | The site has a Plans page with academic and career plans | Must |
| FR-07 | The site has a Contact page with a contact method, professional links and a privacy statement. **Changed 3 Dec (owner decision):** the contact methods are the GitHub and LinkedIn profile links; no e-mail address is published | Must |
| FR-08 | Every page is available in Kazakh, Russian and English; the switcher keeps the visitor on the same page | Must |
| FR-09 | ~~The contact form validates name, email and message in the current language before handing the message to the visitor's mail app; no data is sent to a server~~ **Dropped 3 Dec (owner decision):** the owner does not publish any e-mail address, so there is no form and no `mailto:` link | ~~Should~~ Dropped |
| FR-10 | An unknown URL shows a 404 page with links back, in all three languages | Should |
| FR-11 | The root URL `/` sends the visitor to a language version (browser language if kk/ru/en, otherwise English) and still offers all three | Should |

## 3. Non-functional requirements

| ID | Category | Requirement | How it is checked |
|---|---|---|---|
| NFR-01 | Responsiveness | No horizontal scroll and readable text at 375, 768 and 1280 px | headless Chrome at three widths |
| NFR-02 | Usability | Any section is reachable in one click from any page; current page is marked in the menu | navigation test, manual test |
| NFR-03 | Accessibility | Semantic landmarks, skip link, visible focus, alt text, contrast ≥ 4.5:1, works with keyboard, respects `prefers-reduced-motion` | axe-core, keyboard test, contrast script |
| NFR-04 | Privacy | No student ID, address, phone, grades or documents anywhere in the site or the public repository. Since 3 Dec also no e-mail address and no `mailto:` link in the built site | grep test over `dist/` and git history |
| NFR-05 | Security | HTTPS only (http redirects), security headers, no secrets in the repo, no third-party scripts | live header check, secret scan |
| NFR-06 | Performance | Page weight ≤ 300 KB without the photo; no external fonts or CDNs; Lighthouse performance ≥ 90 on desktop | build size check, Lighthouse |
| NFR-07 | Maintainability | Text lives only in `content/*.json`; templates contain no visible text; one command builds `dist/` | build test fails if a template string is missing in any language |
| NFR-08 | Internationalisation | Correct `lang`, UTF-8, translated `<title>` and meta description, `hreflang` links; Kazakh letters ә ғ қ ң ө ұ ү һ і render on the live site | i18n test, live screenshot |

## 4. User stories and acceptance criteria

**US-01** As a teacher, I want to open the site and immediately see who the student is, so that I can check the personal-site task quickly.
- AC-01 Given I open the root URL, when the page loads, then I see the name, programme and university above the fold at 1280 and 375 px.

**US-02** As a Kazakh-speaking visitor, I want to read the site in Kazakh, so that I do not have to switch to another language.
- AC-02 Given I am on any page in Russian or English, when I choose «Қазақша» in the switcher, then the same page opens in Kazakh with `lang="kk"` and a Kazakh title.
- AC-03 Given I am on any Kazakh page, when I look at menus, buttons, form messages and the footer, then no Russian or English text is left (names and product names excepted).

**US-03** As a recruiter, I want to see real projects with links, so that I can judge Ruslan's skills.
- AC-04 Given I open Projects, when I read a project card, then it states what was built, the stack and my role, and its link opens a public repository or demo that returns HTTP 200.

**US-04** As a recruiter, I want to reach Ruslan through his professional profiles without seeing his private data, so that I can offer an internship.
- AC-05 Given I open the Contact page in any language, when it loads, then I see a link to his GitHub profile and a link to his LinkedIn profile, labelled in the current language, and each opens the configured `https://` profile URL.
- AC-06 Given I open the Contact page in any language, then it contains no form, no e-mail address and no `mailto:` link, and the privacy statement is visible.

> **Changed 3 Dec (owner decision, FR-09 dropped).** Previous version, kept for history:
> US-04 "As a recruiter, I want to contact Ruslan without seeing his private data, so that I can offer an internship."
> ~~AC-05 Given I fill the contact form with an empty field or an invalid email, when I press Send, then I see an error next to the field in the current language and nothing is sent.~~
> ~~AC-06 Given I fill the form correctly, when I press Send, then my mail app opens with the subject and message filled in, and the page says that nothing was stored.~~

**US-05** As a phone user, I want the site to fit my screen, so that I can read it on the go.
- AC-07 Given a 375 px wide screen, when I open any page, then there is no horizontal scroll and the menu opens with a button.

**US-06** As a keyboard or screen-reader user, I want to navigate without a mouse, so that I can use the site.
- AC-08 Given I press Tab on any page, when the first element gets focus, then it is a visible "skip to content" link, and every interactive element after it has a visible focus outline.
- AC-09 Given axe-core runs on every page in every language, then it reports no serious or critical violations.

**US-07** As a visitor who mistypes a URL, I want a helpful error page, so that I am not stuck.
- AC-10 Given I open a URL that does not exist, then I get a 404 page with links to the three home pages.

**US-08** As Ruslan, I want the site to publish nothing private, so that my data stays safe.
- AC-11 Given the built site and the public repository, when they are scanned, then no student ID, phone, address, grades or secret is found.
- AC-12 Given I open the site over `http://`, then I am redirected to `https://`.

## 5. Backlog (MoSCoW) and iterations

| # | Item | Links | Priority | Iteration |
|---|---|---|---|---|
| B1 | Content JSON for kk/ru/en with all sections | FR-01..07, NFR-07 | Must | 1 |
| B2 | Build script: templates + JSON → `dist/<lang>/` | FR-08, NFR-07 | Must | 1 |
| B3 | Layout, navigation, switcher, mobile menu | FR-01, FR-08, NFR-01, NFR-02 | Must | 1 |
| B4 | Seven pages | FR-01..07 | Must | 1 |
| B5 | ~~Contact form with validation and `mailto:`~~ (dropped 3 Dec, see B16) | FR-09 | ~~Should~~ Dropped | 1 |
| B6 | 404 page and root redirect | FR-10, FR-11 | Should | 1 |
| B7 | `.htaccess`: HTTPS, headers, 404 | NFR-05, AC-12 | Must | 1 |
| B8 | Deploy prototype to InfinityFree | T8 | Must | 1 |
| B9 | Automated tests (≥12) and traceability | T6 | Must | 2 |
| B10 | Accessibility pass: skip link, focus, contrast, reduced motion | NFR-03 | Must | 2 |
| B11 | Light animations | brief "animations are welcome" | Could | 2 |
| B12 | Agentic review and fixes | T7 | Must | 2 |
| B13 | Manual test with another person, fixes | T6 | Must | 2 |
| B14 | Release tag, final deploy, report | T8 | Must | 2 |
| B15 | Dark mode | NFR-03 | ~~Won't~~ Done 4 Dec (owner request) | 2 |
| B17 | Monochrome gradient palette, theme toggle, reading progress bar, back-to-top button, scroll reveal, spotlight cards, heading shine (owner request 4 Dec) | NFR-01, NFR-03 | Could | 2 |
| B16 | Change request 3 Dec (owner): no published e-mail; remove the contact form and `mailto:` code, contact page with GitHub and LinkedIn links; hobbies as a list and activities with optional place and period; projects with an optional repository or demo link; tests TC-08 and the e-mail checks updated | FR-07, FR-09 (dropped), NFR-04, US-04, AC-05, AC-06 | Must | 2 |

**Iteration 1 (3–4 Dec):** B1–B8, a working trilingual prototype on InfinityFree.
**Iteration 2 (5–6 Dec):** B9–B14, quality, review, release.

## 6. Checkpoints with the teacher

| # | Checkpoint | Date | What was shown | Feedback | What changed |
|---|---|---|---|---|---|
| 1 | Requirements | _to fill in_ | | | |
| 2 | Design | _to fill in_ | | | |
| 3 | Prototype | _to fill in_ | | | |
| 4 | Quality | _to fill in_ | | | |
| 5 | Launch | _to fill in_ | | | |

Only real checkpoints are recorded here. An empty row means the checkpoint has not happened.
