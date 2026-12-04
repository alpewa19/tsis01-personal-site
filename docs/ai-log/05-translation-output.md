# Exchange 3: translation review (testing / quality)

- Tool: Claude Code, read-only Explore sub-agent, model Claude Opus 5.5
- Prompt: `docs/ai-log/04-translation-prompt.md` (exact text sent)
- Applied: K1, K2, K3, K5, K6, K7, K8 (kk); R1–R9, R11 (ru). Not applied: K4 (see evaluation), K9, K10, R10 (low confidence, wording is acceptable).

## Response (full, unedited)

I found no untranslated strings and no broken characters on the Kazakh pages, so they meet NFR-08 and AC-03. Every Kazakh string uses real Kazakh letters, no Latin letter is mixed into a Cyrillic word, and no Russian word is left in `kk.json`. The Latin text that remains is names and product names (GitHub, JavaScript, Node-RED, Python, CS50P, HSL), plus two abbreviations, "IT" and "AI", which are rows K3 and K4 below. Both translations are good overall. What I found is mostly wording that sounds unnatural and terms used in different ways, not wrong meaning.

I am not a native speaker of Kazakh or Russian. Treat "medium" and "low" rows as suggestions to check with a native speaker before changing anything.

## Kazakh (`content/kk.json`)

| # | Key | Current text | Problem | Suggested text | Confidence |
|---|---|---|---|---|---|
| K1 | `pages.courses.description` | Руслан Алпенов ҚБТУ-да және өз бетімен өткен курстар. | Grammar: when the person comes before "өткен", Kazakh normally puts him in the genitive and adds a possessive ending to "курстар". | Руслан Алпеновтың ҚБТУ-да және өз бетімен өткен курстары. | medium-high |
| K2 | `projects.items[0].what` | …Бір келісім бойынша екі рет жасалды… | Wrong meaning (likely): "келісім" means an agreement between people. Here "contract" means a technical interface specification. | Бір спецификация (интерфейс келісімі) бойынша екі рет жасалды… | medium |
| K3 | `projects.items[0].what` | …Жұмысқа AI агентінің код шолуы… | Untranslated: "AI" is an English abbreviation on a Kazakh page. The Kazakh abbreviation is ЖИ (жасанды интеллект). | …Жұмысқа ЖИ агентінің код шолуы мен қауіпсіздік тестілеуі кіреді. | medium |
| K4 | `courses.year2[2]` | IT инфрақұрылымы | Untranslated: Latin "IT". Russian uses "ИТ-", and Kazakh usually writes "АТ" (ақпараттық технологиялар). If KBTU's official Kazakh course name uses IT, keep it. | АТ инфрақұрылымы | medium |
| K5 | `contact.errorMessage` | Хабарламаны жазыңыз. | Unnatural: the accusative "-ны" means "the message", as if one already exists. The English means "write a message". | Хабарлама жазыңыз. | medium |
| K6 | `contact.privacy` (last sentence) | Беттерде тек мен өзім жариялауды таңдаған ақпарат бар. | Unnatural: "жариялауды таңдаған" copies the English "chose to publish" word for word. | Беттерде мен өзім жариялауды жөн көрген ақпарат қана бар. | medium |
| K7 | `contact.intro` | …немесе GitHub-та табыңыз. | Unnatural: the object "мені" (me) is missing, and "find on" more often takes the ablative case. | Маған төмендегі форма арқылы жазыңыз немесе мені GitHub-тан табыңыз. | low-medium |
| K8 | `contact.submit`, `formNote`, `success`, `privacy` | пошта бағдарламасы | Inconsistent term: "бағдарлама" also means "program", as in "Python бағдарламасы", and a study programme. For an app, "қолданба" is the more modern and clearer word. | пошта қолданбасы (in all four strings) | medium |
| K9 | `contact.errorName`, `errorEmailEmpty` | Атыңызды жазыңыз. / Электрондық поштаңызды жазыңыз. | Unnatural (minor): form messages usually say "енгізіңіз" (enter) rather than "жазыңыз" (write). | Атыңызды енгізіңіз. / Электрондық поштаңызды енгізіңіз. | low |
| K10 | `projects.items[4].what` | HSL жүгірткілері арқылы… | Possibly unclear term: "жүгірткі" is used for "slider" in Windows' Kazakh version, but not everyone knows it. "сырғытпа" is another option. | Keep, or "HSL сырғытпалары арқылы…" | low |

## Russian (`content/ru.json`)

| # | Key | Current text | Problem | Suggested text | Confidence |
|---|---|---|---|---|---|
| R1 | `contact.privacy` | Этот сайт не использует cookie, аналитику и сторонние скрипты… | Grammar/style: after "не", Russian prefers "ни … ни …" for a list of things. | Этот сайт не использует ни cookie, ни аналитику, ни сторонние скрипты… | medium |
| R2 | `contact.privacyHeading`, `footer.privacyLink`, `pages.contact.description` | Приватность / Заявление о приватности | Unnatural: "приватность" is a calque. The usual word on Russian sites is "конфиденциальность". | Конфиденциальность / Заявление о конфиденциальности | medium |
| R3 | `pages.hobbies.description` | …внеучебная активность… | Unnatural: "активность" in this sense is a calque. "деятельность" is the standard word. | Хобби, достижения и внеучебная деятельность Руслана Алпенова. | medium |
| R4 | `hobbies.achievementsHeading` | Достижения и активность | Same as R3. | Достижения и внеучебная деятельность | medium-low |
| R5 | `projects.items[1].what` | …сделанная кодом и в low-code инструменте… | Unnatural: "сделанная кодом" is awkward, and the sentence structure is not parallel. | Сервис проверки свободных аудиторий для Smart Campus. Сделан двумя способами, кодом и в low-code-инструменте, чтобы сравнить подходы. | medium |
| R6 | `projects.items[2].what` | …которая проверяет результаты прогнозов, с тестами на pytest. | Grammar: it is unclear what "с тестами" attaches to. In Russian education, "итоговый" is the usual word for "final". | Итоговый проект курса CS50P: программа на Python для проверки результатов прогнозов, покрытая тестами на pytest. | medium |
| R7 | `courses.selfHeading` | Самостоятельно | Unnatural: an adverb on its own reads oddly as a heading. | Самостоятельное обучение | medium |
| R8 | `projects.items[0].what`, `projects.items[1].what` | low-code инструменте | Spelling: Russian normally hyphenates an English modifier to a Russian noun. | low-code-инструменте | low-medium |
| R9 | `projects.items[0].what` | ревью кода AI-агентом | Inconsistent term: Russian formal texts usually write "ИИ". "AI" is acceptable on the Russian page, so this is about consistency. | ревью кода ИИ-агентом | low-medium |
| R10 | `projects.items[0].what` | по одному контракту | Unclear term: "контракт" is developer jargon and may read as a legal contract. | по одной спецификации (контракту) | low |
| R11 | `pages.projects.description`, `projects.intro`, `home.cardProjects` | Открытые проекты / Открытые репозитории | Possibly misleading term: "открытый" can suggest open-source licensing. For GitHub, "публичный" is the usual word. | Публичные репозитории…, публичные проекты… | low |

I would leave everything else as it is in both files.

## Terms to keep consistent

| English | ru (recommended) | kk (recommended) | Notes |
|---|---|---|---|
| course (subject) | курс | курс | Fine in both. Both languages also use "курс" for year of study ("3 курс" / "3-курс"). The context makes it clear, so I would keep it. |
| year of study | курс | курс | Already consistent. |
| project | проект | жоба | Already consistent. |
| repository | репозиторий | репозиторий | Already consistent. "қойма" exists in Kazakh but developers rarely use it. |
| public (repo/project) | публичный (now "открытый") | ашық | kk is fine. For ru, see R11. |
| low-code | low-code (hyphenated before a noun, R8) | аз кодты (current) or "low-code" | The current kk choice is fine and is used the same way in both project descriptions. It is mostly a style choice. A native IT speaker may prefer keeping "low-code" as a product-type term. |
| AI | ИИ | ЖИ | Not consistent now (R9, K3). |
| code review | ревью кода | код шолуы | Fine as is. |
| contract (interface) | спецификация / контракт | спецификация | See K2 and R10. |
| demo | демо | демо нұсқа | Already consistent within each language. |
| stack | технологии | технологиялар | Already consistent. |
| programme (study) | специальность | мамандық | Fine. KBTU's official name may be "образовательная программа" / "білім беру бағдарламасы", so check what KBTU uses. |
| mail app | почтовое приложение | пошта қолданбасы | kk should change (K8). |
| privacy | конфиденциальность | құпиялылық | ru should change (R2). kk is fine. |
| cookie | cookie | куки | Fine. |
| e-mail | e-mail | электрондық пошта | Fine. |
| contact (nav / button) | Контакты / Связаться | Байланыс / Байланысу | Fine. |
| GitHub, Node-RED, Python, CS50P, Harvard, Smart Campus | keep in Latin | keep in Latin | These are names and product names, which AC-03 allows. |

The changes most likely to be worth making are K1, K2, K3/K4 (for strict AC-03 compliance), R1 and R2. The rest is polish.

## My evaluation

Useful: 21 concrete suggestions with confidence levels; 17 applied (for example K8 "пошта қолданбасы" instead of "бағдарламасы", R2 "конфиденциальность"). The reviewer was honest that it is not a native speaker. Not applied: K9, K10, R10 (low confidence, current wording acceptable); K4 was applied later when the Latin-word test flagged "IT". Verified with TC-04 and my own read-through of the Kazakh pages on the live site, which found nothing more to change.
