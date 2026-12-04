// Body of each page. Templates contain markup only; all text comes from the content object.

import { binder, text, attr, TODO } from './render.mjs';

const arrow = `<svg class="icon-arrow" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><path d="M5 12h13M13 6l6 6-6 6"/></svg>`;
const extIcon = `<svg class="icon-ext" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" focusable="false"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>`;

function pageHead(t, key) {
  return `<header class="page-head reveal">
      <h1>${t(key)}</h1>
    </header>`;
}

function portrait(c) {
  const { a, t, raw } = binder(c);
  if (raw('home.photo') && raw('home.photo') !== TODO) {
    return `<img class="portrait__img" src="../img/${attr(raw('home.photo'))}" alt="${a('home.photoAlt')}" width="320" height="320">`;
  }
  return `<svg class="portrait__mono" viewBox="0 0 200 200" role="img" aria-label="${a('home.monogramLabel')}">
        <defs><linearGradient id="g-mono" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3a3a3a"/><stop offset="1" stop-color="#000"/></linearGradient></defs>
        <rect width="200" height="200" rx="28" class="mono-bg" fill="url(#g-mono)"/>
        <circle cx="160" cy="44" r="18" class="mono-dot"/>
        <path d="M0 150 C 50 120, 110 190, 200 140 L200 200 L0 200 Z" class="mono-wave"/>
        <text x="100" y="118" text-anchor="middle" class="mono-text">${t('site.monogram')}</text>
      </svg>`;
}

function index(c) {
  const { t } = binder(c);
  const card = (page, key) => `<li>
          <a class="card-link spot" href="${page}.html">
            <span class="card-link__title">${t(`nav.${page}`)}</span>
            <span class="card-link__text">${t(key)}</span>
            ${arrow}
          </a>
        </li>`;
  return `    <section class="hero reveal" aria-labelledby="hero-title">
      <div class="hero__text">
        <h1 id="hero-title">${t('home.greeting')}</h1>
        <p class="hero__lead">${t('home.lead')}</p>
        <p>${t('home.intro')}</p>
        <dl class="facts">
          <div><dt>${t('home.universityLabel')}</dt><dd>${t('home.university')}</dd></div>
          <div><dt>${t('home.programmeLabel')}</dt><dd>${t('home.programme')}</dd></div>
          <div><dt>${t('home.cityLabel')}</dt><dd>${t('home.city')}</dd></div>
        </dl>
        <p class="actions">
          <a class="button button--primary" href="projects.html">${t('home.ctaProjects')}</a>
          <a class="button" href="contact.html">${t('home.ctaContact')}</a>
        </p>
      </div>
      <div class="portrait">
      ${portrait(c)}
      </div>
    </section>
    <section class="sections reveal" aria-labelledby="sections-title">
      <h2 id="sections-title" class="visually-hidden">${t('home.sectionsHeading')}</h2>
      <ul class="cards">
        ${card('education', 'home.cardEducation')}
        ${card('projects', 'home.cardProjects')}
        ${card('plans', 'home.cardPlans')}
      </ul>
    </section>`;
}

function education(c) {
  const { t } = binder(c);
  return `    ${pageHead(t, 'education.heading')}
    <div class="panels reveal">
      <section class="panel spot" data-reveal aria-labelledby="uni-title">
        <h2 id="uni-title">${t('education.universityHeading')}</h2>
        <p class="panel__big">${t('education.universityName')}</p>
        <dl class="facts">
          <div><dt>${t('education.yearLabel')}</dt><dd>${t('education.year')}</dd></div>
          <div><dt>${t('education.programmeLabel')}</dt><dd>${t('education.programme')}</dd></div>
        </dl>
      </section>
      <section class="panel spot" data-reveal aria-labelledby="school-title">
        <h2 id="school-title">${t('education.schoolHeading')}</h2>
        <p>${t('education.school')}</p>
      </section>
    </div>`;
}

function courses(c) {
  const { t, raw } = binder(c);
  const group = (id, heading, key) => `<section class="course-group" aria-labelledby="${id}">
        <h2 id="${id}">${t(heading)}</h2>
        <ul class="course-list">
          ${raw(key).map((item) => `<li><div><span class="course-list__name">${text(item.name)}</span> <span class="course-list__desc">${text(item.desc)}</span></div></li>`).join('\n          ')}
        </ul>
      </section>`;
  return `    ${pageHead(t, 'courses.heading')}
    <p class="page-intro reveal">${t('courses.intro')}</p>
    <div class="course-groups reveal">
      ${group('year3', 'courses.year3Heading', 'courses.year3')}
      ${group('year2', 'courses.year2Heading', 'courses.year2')}
      ${group('self', 'courses.selfHeading', 'courses.self')}
    </div>`;
}

function hobbies(c) {
  const { t, raw } = binder(c);
  const hobbyItems = raw('hobbies.hobbies').map((h) => `<li>${text(h)}</li>`).join('\n          ');
  // place and period are optional: render only the parts that have a value, so no empty tags or separators are left.
  const activities = raw('hobbies.activities').map((item) => {
    const meta = [item.place, item.period].filter((v) => v !== '').map((v) => `<span>${text(v)}</span>`).join('');
    return [
      `<li class="activity">`,
      `  <h3 class="activity__title">${text(item.title)}</h3>`,
      meta && `  <p class="activity__meta">${meta}</p>`,
      `  <p class="activity__text">${text(item.text)}</p>`,
      `</li>`,
    ].filter(Boolean).join('\n          ');
  }).join('\n          ');
  return `    ${pageHead(t, 'hobbies.heading')}
    <div class="hobbies-layout reveal">
      <section class="panel spot" data-reveal aria-labelledby="hobbies-title">
        <h2 id="hobbies-title">${t('hobbies.hobbiesHeading')}</h2>
        <ul class="plain-list">
          ${hobbyItems}
        </ul>
      </section>
      <section class="activities-section" aria-labelledby="activities-title">
        <h2 id="activities-title">${t('hobbies.achievementsHeading')}</h2>
        <ul class="activities">
          ${activities}
        </ul>
      </section>
    </div>`;
}

function projects(c) {
  const { t, raw } = binder(c);
  const items = raw('projects.items').map((p, i) => {
    const id = `project-${i + 1}`;
    // An empty repo means a private repository, an empty demo means no live version: no button for either.
    // The first button shown is the primary one.
    const links = [
      p.repo ? [p.repo, 'projects.repoLink'] : null,
      p.demo ? [p.demo, 'projects.demoLink'] : null,
    ].filter(Boolean).map(([href, key], n) =>
      `<a class="button${n === 0 ? ' button--primary' : ''}" href="${attr(href)}">${t(key)} ${extIcon}</a>`).join('\n              ');
    return `<li>
          <article class="project spot" data-reveal aria-labelledby="${id}">
            <h2 id="${id}" class="project__name">${text(p.name)}</h2>
            <dl class="project__meta">
              <div><dt>${t('projects.whatLabel')}</dt><dd>${text(p.what)}</dd></div>
              <div><dt>${t('projects.stackLabel')}</dt><dd>${text(p.stack)}</dd></div>
              <div><dt>${t('projects.roleLabel')}</dt><dd>${text(p.role)}</dd></div>
            </dl>
            ${links ? `<p class="project__links">
              ${links}
            </p>` : ''}
          </article>
        </li>`;
  }).join('\n        ');
  return `    ${pageHead(t, 'projects.heading')}
    <p class="page-intro reveal">${t('projects.intro')}</p>
    <ul class="projects reveal">
        ${items}
    </ul>`;
}

function plans(c) {
  const { t } = binder(c);
  return `    ${pageHead(t, 'plans.heading')}
    <div class="panels reveal">
      <section class="panel spot" data-reveal aria-labelledby="study-title">
        <h2 id="study-title">${t('plans.studyHeading')}</h2>
        <p>${t('plans.study')}</p>
      </section>
      <section class="panel spot" data-reveal aria-labelledby="career-title">
        <h2 id="career-title">${t('plans.careerHeading')}</h2>
        <p>${t('plans.career')}</p>
      </section>
    </div>`;
}

// FR-07 (changed 3 Dec): links only, no e-mail address and no form (FR-09 dropped by the owner).
function contact(c) {
  const { t, a } = binder(c);
  return `    ${pageHead(t, 'contact.heading')}
    <p class="page-intro reveal">${t('contact.intro')}</p>
    <div class="panels reveal">
      <section class="panel spot" data-reveal aria-labelledby="links-title">
        <h2 id="links-title">${t('contact.linksHeading')}</h2>
        <ul class="contact-links">
          <li><a class="button button--primary" href="${a('site.githubUrl')}" rel="me">${t('contact.githubText')} ${extIcon}</a></li>
          <li><a class="button button--primary" href="${a('site.linkedinUrl')}" rel="me">${t('contact.linkedinText')} ${extIcon}</a></li>
        </ul>
      </section>
      <section class="panel panel--note" id="privacy" aria-labelledby="privacy-title">
        <h2 id="privacy-title">${t('contact.privacyHeading')}</h2>
        <p>${t('contact.privacy')}</p>
      </section>
    </div>`;
}

export const pages = { index, education, courses, hobbies, projects, plans, contact };
