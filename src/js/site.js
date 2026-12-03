// Progressive enhancement only. Without this file the menu is shown open
// and the form falls back to the browser's own required/email checks.
// Loaded in <head> without defer so the "js" class is set before first paint.

document.documentElement.classList.add('js');

document.addEventListener('DOMContentLoaded', function () {
  setupMenu();
  setupContactForm();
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

// Simple, permissive check: text, the at sign, a domain with a dot, no spaces.
var EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function setupContactForm() {
  var form = document.querySelector('.contact-form');
  if (!form) return;

  form.noValidate = true;
  var d = form.dataset;
  var status = form.querySelector('.form-status');
  var fields = {
    name: form.querySelector('#cf-name'),
    email: form.querySelector('#cf-email'),
    message: form.querySelector('#cf-message')
  };

  function showError(input, message) {
    var error = document.getElementById(input.id + '-error');
    if (message) {
      input.setAttribute('aria-invalid', 'true');
      error.textContent = message;
      error.hidden = false;
    } else {
      input.removeAttribute('aria-invalid');
      error.textContent = '';
      error.hidden = true;
    }
  }

  function validate() {
    var name = fields.name.value.trim();
    var email = fields.email.value.trim();
    var message = fields.message.value.trim();
    var errors = {
      name: name ? '' : d.errorName,
      email: !email ? d.errorEmailEmpty : (EMAIL_PATTERN.test(email) ? '' : d.errorEmailInvalid),
      message: message ? '' : d.errorMessage
    };
    showError(fields.name, errors.name);
    showError(fields.email, errors.email);
    showError(fields.message, errors.message);
    return { ok: !errors.name && !errors.email && !errors.message, errors: errors, name: name, email: email, message: message };
  }

  // Clear a field's error as soon as it becomes valid.
  Object.keys(fields).forEach(function (key) {
    fields[key].addEventListener('input', function () {
      if (fields[key].getAttribute('aria-invalid') === 'true') validate();
    });
  });

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    var result = validate();
    status.classList.remove('is-error', 'is-ok');

    if (!result.ok) {
      status.textContent = d.errorSummary;
      status.classList.add('is-error');
      var firstInvalid = ['name', 'email', 'message'].filter(function (k) { return result.errors[k]; })[0];
      fields[firstInvalid].focus();
      return;
    }

    var body = result.message + '\n\n' + d.bodyFrom + ': ' + result.name + ' <' + result.email + '>';
    var href = 'mailto:' + d.to + // R20: own fixed address, not percent-encoded
      '?subject=' + encodeURIComponent(d.subject) +
      '&body=' + encodeURIComponent(body);

    form.dataset.lastHref = href; // read by the browser test (TC-08)
    status.textContent = d.success;
    status.classList.add('is-ok');
    window.location.href = href;
  });
}
