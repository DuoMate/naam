/* scrollsearch wireframe — traversal helpers only.
   No application logic, no corpus data. */

(function () {
  var root = document.documentElement;
  var saved = null;
  try { saved = localStorage.getItem('scrollsearch-wireframe-motion'); } catch (e) {}

  function setMotion(mode) {
    root.setAttribute('data-motion', mode);
    var btn = document.getElementById('motionToggle');
    if (btn) {
      var on = mode === 'on';
      btn.setAttribute('aria-label', on ? 'Turn reduced motion on' : 'Turn reduced motion off');
      btn.setAttribute('aria-pressed', String(!on));
      btn.style.opacity = on ? '1' : '0.6';
    }
    try { localStorage.setItem('scrollsearch-wireframe-motion', mode); } catch (e) {}
  }

  setMotion(saved === 'off' ? 'off' : 'on');

  document.addEventListener('click', function (e) {
    var toggle = e.target.closest && e.target.closest('#motionToggle');
    if (toggle) setMotion(root.getAttribute('data-motion') === 'on' ? 'off' : 'on');
  });

  var here = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  document.querySelectorAll('.nav a').forEach(function (a) {
    var target = (a.getAttribute('href') || '').toLowerCase();
    if (target === here || (here === '' && target === 'index.html')) {
      a.classList.add('active');
      a.setAttribute('aria-current', 'page');
    }
  });

  document.querySelectorAll('form[data-next]').forEach(function (form) {
    if (form.hasAttribute('data-inpage')) return;
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      location.href = form.getAttribute('data-next');
    });
  });

  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    var panel = document.querySelector('.detail-panel, .reading-panel:not([hidden])');
    if (panel) location.href = 'universe.html';
  });
})();
