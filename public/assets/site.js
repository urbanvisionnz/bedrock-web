// Bedrock Group site: mobile menu and enquiry form.
(function () {
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('site-nav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.textContent = open ? 'Close' : 'Menu';
    });
  }

  var form = document.getElementById('enquiry-form');
  if (!form) return;
  var status = document.getElementById('form-status');
  var button = form.querySelector('button[type=submit]');

  function show(kind, text) {
    status.className = 'form-status ' + kind;
    status.textContent = text;
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var missing = [];
    ['name', 'email', 'location', 'message'].forEach(function (id) {
      var el = document.getElementById(id);
      var bad = !el.value.trim() || (id === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(el.value.trim()));
      el.setAttribute('aria-invalid', bad ? 'true' : 'false');
      if (bad) missing.push(el.labels[0].textContent.replace(/\s*\(optional\)/, ''));
    });
    if (missing.length) {
      show('err', 'Please check: ' + missing.join(', ') + '.');
      return;
    }
    button.disabled = true;
    button.textContent = 'Sending…';
    fetch(form.action, { method: 'POST', body: new FormData(form) })
      .then(function (r) { return r.json().catch(function () { return { ok: false }; }); })
      .then(function (res) {
        if (res.ok) {
          form.reset();
          show('ok', 'Ngā mihi, thank you. Your enquiry has reached our team and we will be in touch soon.');
          if (window.turnstile) window.turnstile.reset();
        } else {
          show('err', res.error || 'Sorry, that didn’t send. Please email nick@bedrockgroup.org.nz instead.');
        }
      })
      .catch(function () {
        show('err', 'Sorry, that didn’t send. Please email nick@bedrockgroup.org.nz instead.');
      })
      .finally(function () {
        button.disabled = false;
        button.textContent = 'Send enquiry';
      });
  });
})();

// Motion: the home page's stone course is laid once, stone by stone, when it comes into view.
(function () {
  var course = document.querySelector('.course');
  if (!course) return;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !('IntersectionObserver' in window)) return;
  course.querySelectorAll('.stone').forEach(function (el, i) { el.style.setProperty('--i', i); });
  document.documentElement.classList.add('js');
  var io = new IntersectionObserver(function (entries) {
    if (entries[0].isIntersecting) { course.classList.add('laid'); io.disconnect(); }
  }, { threshold: 0.35 });
  io.observe(course);
})();
