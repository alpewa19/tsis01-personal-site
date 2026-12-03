// Progressive enhancement only. Without this file the phone menu is shown open.
// Loaded in <head> without defer so the "js" class is set before first paint.

document.documentElement.classList.add('js');

document.addEventListener('DOMContentLoaded', function () {
  setupMenu();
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
