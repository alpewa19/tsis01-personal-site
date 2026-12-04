// Progressive enhancement only. Without this file the phone menu is shown open.
// Loaded in <head> without defer so the "js" class is set before first paint.

document.documentElement.classList.add('js');

// Theme: saved choice, else the system setting. Set before first paint to avoid a flash.
var THEME_KEY = 'theme';
function savedTheme() { try { return localStorage.getItem(THEME_KEY); } catch (e) { return null; } }
var startTheme = savedTheme() || (window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
document.documentElement.setAttribute('data-theme', startTheme);

document.addEventListener('DOMContentLoaded', function () {
  setupMenu();
  setupTheme();
  setupScrollUi();
  setupReveal();
  setupSpotlight();
});

function setupMenu() {
  var button = document.querySelector('.menu-toggle');
  var nav = document.getElementById('site-nav');
  if (!button || !nav) return;

  button.hidden = false;

  function setOpen(open) {
    button.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('is-open', open);
  }

  button.addEventListener('click', function () {
    setOpen(button.getAttribute('aria-expanded') !== 'true');
  });

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && button.getAttribute('aria-expanded') === 'true') {
      setOpen(false);
      button.focus();
    }
  });
}

function setupTheme() {
  var button = document.querySelector('.theme-toggle');
  if (!button) return;
  var label = button.querySelector('.visually-hidden');
  function apply(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    var dark = theme === 'dark';
    button.setAttribute('aria-pressed', String(dark));
    label.textContent = dark ? button.dataset.labelLight : button.dataset.labelDark;
  }
  apply(document.documentElement.getAttribute('data-theme'));
  button.hidden = false;
  button.addEventListener('click', function () {
    var next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    apply(next);
    try { localStorage.setItem(THEME_KEY, next); } catch (e) { /* private mode: the choice lasts for this page only */ }
  });
}

// Reading progress bar and back-to-top button, updated once per frame.
function setupScrollUi() {
  var bar = document.querySelector('.scroll-progress');
  var top = document.querySelector('.to-top');
  if (top) top.hidden = false;
  var queued = false;
  function update() {
    queued = false;
    var max = document.documentElement.scrollHeight - innerHeight;
    var progress = max > 0 ? Math.min(1, scrollY / max) : 0;
    if (bar) bar.style.setProperty('--progress', progress.toFixed(4));
    if (top) top.classList.toggle('is-shown', scrollY > innerHeight * 0.6);
  }
  addEventListener('scroll', function () { if (!queued) { queued = true; requestAnimationFrame(update); } }, { passive: true });
  update();
}

// Cards fade in when they scroll into view; everything is shown at once without IntersectionObserver.
function setupReveal() {
  var items = document.querySelectorAll('[data-reveal]');
  if (!('IntersectionObserver' in window)) { items.forEach(function (el) { el.classList.add('is-visible'); }); return; }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-visible'); io.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -8% 0px' });
  items.forEach(function (el) { io.observe(el); });
}

// Spotlight follows the pointer inside cards (mouse and pen only).
function setupSpotlight() {
  document.querySelectorAll('.spot').forEach(function (el) {
    el.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'touch') return;
      var r = el.getBoundingClientRect();
      el.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      el.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
  });
}
