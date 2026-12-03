# 02. Content inventory, privacy and ethics

Every fact on the site comes from Ruslan (owner) or from his own public GitHub account `alpewa19`. AI may translate and edit wording, but it may not add facts. Facts marked **needs owner** are not published until Ruslan confirms them.

## 1. Content inventory

| Element | kk | ru | en | Source | Owner | Licence | Status |
|---|---|---|---|---|---|---|---|
| Name "Ruslan Alpenov" | ✓ | ✓ | ✓ | owner | Ruslan | – | public |
| University: KBTU, 3rd year | ✓ | ✓ | ✓ | owner | Ruslan | – | public |
| Programme: Information Technologies | ✓ | ✓ | ✓ | owner's CV | Ruslan | – | public |
| Previous school: RFMSh, graduate (no city, no address) | ✓ | ✓ | ✓ | owner's portfolio site | Ruslan | – | public |
| City: Astana | ✓ | ✓ | ✓ | public GitHub profile | Ruslan | – | public |
| 3rd-year courses: Software Engineering, Cybersecurity Essentials, Networks and Security, Basics of IS, Business IS, Cross-cultural communication (English) | ✓ | ✓ | ✓ | course records | Ruslan | – | public |
| 2nd-year courses: Algorithms and Data Structures, Cryptography, IT Infrastructure, Kazakh | ✓ | ✓ | ✓ | course records | Ruslan | – | public |
| Grades | – | – | – | – | – | – | **omitted** (private) |
| Hobbies (maths, languages) | ✓ | ✓ | ✓ | owner's answer | Ruslan | – | public |
| Activities: Proryv job, EPAM / Tech Orda course, tutoring, Fizmat Academy 2023, Intellect 2023, languages | ✓ | ✓ | ✓ | owner's CV and portfolio site | Ruslan | – | public |
| Student reviews and "100+ students" from the portfolio site | – | – | – | portfolio site | other people | – | **omitted** (third-party statements, not verifiable) |
| Phone and main e-mail from the CV | – | – | – | CV | Ruslan | – | **omitted** |
| Tillab project (repo private, live site only) | ✓ | ✓ | ✓ | owner's CV | Ruslan | – | public |
| Projects: club-gear-desk-a6, smart-campus-practice-12, cs50p-prediction-checker, ADS_Labs, color_palette_explorer | ✓ | ✓ | ✓ | public repos on github.com/alpewa19 | Ruslan | repo licences | public |
| Private repositories (til.lab, work, etc.) | – | – | – | – | Ruslan / others | – | **omitted** (private or shared ownership) |
| Plans (study and career) | ✓ | ✓ | ✓ | owner confirmed wording based on the CV | Ruslan | – | public |
| Photo | – | – | – | owner | Ruslan | – | **omitted** (owner's choice; monogram instead) |
| Contact: GitHub link | ✓ | ✓ | ✓ | public profile | Ruslan | – | public |
| Contact: LinkedIn link | ✓ | ✓ | ✓ | CV | Ruslan | – | public |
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
| Third-party data leak | Form service stores messages | Avoided | No form at all (changed 3 Dec); contact through GitHub and LinkedIn |
| Mistranslation | Wrong Kazakh term | Medium | Owner proof-reads kk; recorded as a manual check |

## 3. Privacy statement (source text, translated in `content/*.json`)

> This site sets no cookies of its own and uses no analytics or third-party scripts. The free hosting provider (InfinityFree) runs a technical anti-bot check that sets its own cookie, and keeps standard server logs. Pages contain only information I chose to publish.

(Changed 3 Dec after review finding R4 and the decision to drop the contact form.)

## 4. Contact method

GitHub and LinkedIn links. The owner decided on 3 Dec not to publish any e-mail address or phone number, so the first version's `mailto:` form was removed (FR-09 dropped).
