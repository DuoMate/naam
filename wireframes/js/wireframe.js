/* scrollsearch wireframe — traversal helpers.
   No application logic; only theme state and prototype navigation. */

(function () {
  var root = document.documentElement;
  var saved = null;
  try { saved = localStorage.getItem('scrollsearch-wireframe-theme'); } catch (e) {}

  function apply(theme) {
    root.setAttribute('data-theme', theme);
    var btn = document.getElementById('themeToggle');
    if (btn) {
      var label = btn.querySelector('.theme-label');
      if (label) label.textContent = theme === 'dark' ? 'Dark' : 'Light';
      btn.setAttribute('aria-label', 'Switch to ' + (theme === 'dark' ? 'light' : 'dark') + ' theme');
      var meta = document.querySelector('meta[name="theme-color"]');
      if (meta) meta.setAttribute('content', theme === 'dark' ? '#080d1b' : '#f3f1ec');
      document.dispatchEvent(new CustomEvent('themechange', { detail: { theme: theme } }));
    }
    try { localStorage.setItem('scrollsearch-wireframe-theme', theme); } catch (e) {}
  }

  apply(saved || 'light');

  document.addEventListener('click', function (e) {
    var toggle = e.target.closest && e.target.closest('#themeToggle');
    if (toggle) {
      apply(root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
    }
  });

  // Mark the current screen in the navigation.
  var here = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  document.querySelectorAll('.nav a').forEach(function (a) {
    var target = (a.getAttribute('href') || '').toLowerCase();
    if (target === here || (here === '' && target === 'index.html')) {
      a.classList.add('active');
      a.setAttribute('aria-current', 'page');
    }
  });

  // Search field: keep the wireframe static but let Enter traverse to the universe screen.
  document.querySelectorAll('form[data-next]').forEach(function (form) {
    if (form.hasAttribute('data-inpage')) return;
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      location.href = form.getAttribute('data-next');
    });
  });

  // Escape returns from the detail panel to the universe screen.
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && document.querySelector('.detail-panel')) {
      location.href = 'universe.html';
    }
  });
})();
