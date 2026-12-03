// Root page: send the visitor to kk, ru or en based on browser languages (default en).
// The page also lists three plain links, so visitors without JS can choose themselves.
(function () {
  var supported = ['kk', 'ru', 'en'];
  var preferred = (navigator.languages && navigator.languages.length)
    ? navigator.languages
    : [navigator.language || 'en'];
  var choice = 'en';
  for (var i = 0; i < preferred.length; i++) {
    var code = String(preferred[i]).toLowerCase().split('-')[0];
    if (supported.indexOf(code) !== -1) { choice = code; break; }
  }
  window.location.replace(choice + '/index.html');
})();
