# 02. Content inventory, privacy and ethics

Every fact on the site comes from Ruslan (owner) or from his own public GitHub account `alpewa19`. AI may translate and edit wording, but it may not add facts. Facts marked **needs owner** are not published until Ruslan confirms them.

## 1. Content inventory

| Element | kk | ru | en | Source | Owner | Licence | Status |
|---|---|---|---|---|---|---|---|
| Name "Ruslan Alpenov" | ✓ | ✓ | ✓ | owner | Ruslan | – | public |
| University: KBTU, 3rd year | ✓ | ✓ | ✓ | owner | Ruslan | – | public |
| Programme (specialisation) | ✓ | ✓ | ✓ | owner | Ruslan | – | needs owner |
| Previous school (name, city; no address) | ✓ | ✓ | ✓ | owner | Ruslan | – | needs owner |
| City: Astana | ✓ | ✓ | ✓ | public GitHub profile | Ruslan | – | public |
| 3rd-year courses: Software Engineering, Cybersecurity Essentials, Networks and Security, Basics of IS, Business IS, Cross-cultural communication (English) | ✓ | ✓ | ✓ | course records | Ruslan | – | public |
| 2nd-year courses: Algorithms and Data Structures, Cryptography, IT Infrastructure, Kazakh | ✓ | ✓ | ✓ | course records | Ruslan | – | public |
| Grades | – | – | – | – | – | – | **omitted** (private) |
| Hobbies, achievements, activities | ✓ | ✓ | ✓ | owner | Ruslan | – | needs owner |
| Projects: club-gear-desk-a6, smart-campus-practice-12, cs50p-prediction-checker, ADS_Labs, color_palette_explorer | ✓ | ✓ | ✓ | public repos on github.com/alpewa19 | Ruslan | repo licences | public |
| Private repositories (til.lab, work, etc.) | – | – | – | – | Ruslan / others | – | **omitted** (private or shared ownership) |
| Plans (study and career) | ✓ | ✓ | ✓ | owner | Ruslan | – | needs owner |
| Photo | – | – | – | owner | Ruslan | – | needs owner; site works without it |
| Contact: GitHub link | ✓ | ✓ | ✓ | public profile | Ruslan | – | public |
| Contact: e-mail for the site (separate from the main one) | ✓ | ✓ | ✓ | owner | Ruslan | – | needs owner |
| Student ID | – | – | – | – | – | – | **omitted** |
| Phone, home address | – | – | – | – | – | – | **omitted** |
| Documents, certificates | – | – | – | – | – | – | **omitted** |
| Icons | ✓ | ✓ | ✓ | drawn as inline SVG in this repo | Ruslan | same as repo | public |
| Fonts | – | – | – | system font stack, nothing downloaded | – | – | – |

## 2. Risk assessment

| Risk | Example | Likelihood | Mitigation |
|---|---|---|---|
| Oversharing | ID in the subdomain (the brief's example is `YourStudentID.freedev.app`), phone in the footer | Medium | Subdomain without ID; privacy grep test over `dist/` and the repo (AC-11) |
| Copyright | Stock photos, a copied template, icon packs | Low | Own CSS, own inline SVG icons, no template; only own photo |
| False claims | AI adds an award or a skill Ruslan does not have | High with AI | Prompt forbids new facts; every sentence traced to this inventory; owner review before release |
| Bias in generated text | Over-the-top marketing tone ("passionate innovator") | High with AI | Plain wording rule in `AGENTS.md`; owner edits tone |
| Account security | GitHub or InfinityFree takeover defaces the site | Low | 2FA on GitHub and InfinityFree (owner), FTP password kept out of the repo, no secrets in code |
| Third-party data leak | Form service stores messages | Avoided | `mailto:` form, no server and no third-party form service |
| Mistranslation | Wrong Kazakh term | Medium | Owner proof-reads kk; recorded as a manual check |

## 3. Privacy statement (source text, translated in `content/*.json`)

> This site does not use cookies, analytics or third-party scripts and stores nothing about visitors. The contact form does not send data anywhere: it only opens your own mail app with the text you typed. Pages contain only information I chose to publish.

## 4. Contact method

A `mailto:` form plus a GitHub link. The address used should be a separate address for the site, not the main personal one. No phone number.
