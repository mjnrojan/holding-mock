function clampNewsTitles() {
  var titles = document.querySelectorAll('.newsroom .title');
  var w = window.innerWidth || document.documentElement.clientWidth;
  var limit = w <= 360 ? 36 : (w <= 480 ? 48 : (w <= 768 ? 80 : 110));
  titles.forEach(function(t) {
    var full = t.getAttribute('data-fulltext') || t.textContent.trim();
    if (!t.getAttribute('data-fulltext')) t.setAttribute('data-fulltext', full);
    if (full.length > limit) {
      t.textContent = full.slice(0, limit - 1) + '…';
    } else {
      t.textContent = full;
    }
  });
}

var _newsClampTimer;
window.addEventListener('resize', function() {
  clearTimeout(_newsClampTimer);
  _newsClampTimer = setTimeout(clampNewsTitles, 150);
});

document.addEventListener('DOMContentLoaded', clampNewsTitles);