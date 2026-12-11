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

// Motion: typewriter hero heading and scroll reveal.
(function () {
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Typewriter
  var h = document.querySelector('.typewriter');
  if (h && !reduce) {
    var text = h.getAttribute('data-text') || h.textContent;
    h.setAttribute('aria-label', text);
    h.innerHTML = '<span class="tw-sizer" aria-hidden="true"></span><span class="tw-typed" aria-hidden="true"></span>';
    h.firstChild.textContent = text;
    h.classList.add('tw-ready');
    var out = h.lastChild, i = 0;
    (function type() {
      out.textContent = text.slice(0, ++i);
      if (i < text.length) {
        var ch = text.charAt(i - 1);
        setTimeout(type, ch === ':' ? 380 : ch === ' ' ? 110 : 65 + Math.random() * 45);
      } else {
        h.classList.add('tw-done');
      }
    })();
  }

  // Scroll reveal
  if (reduce || !('IntersectionObserver' in window)) return;
  var targets = document.querySelectorAll(
    '.section .wrap > *, .page-hero .wrap > *, .grid > *, .stats > *, .steps > li, .split > *'
  );
  var seen = new Set();
  var list = [];
  targets.forEach(function (el) {
    if (seen.has(el) || el.closest('.hero')) return;
    seen.add(el);
    list.push(el);
  });
  document.documentElement.classList.add('js');
  list.forEach(function (el) {
    var sibs = el.parentElement ? Array.prototype.indexOf.call(el.parentElement.children, el) : 0;
    if (el.parentElement && el.parentElement.matches('.grid, .stats, .steps')) el.style.setProperty('--d', Math.min(sibs, 5) * 0.09 + 's');
    el.classList.add('reveal');
  });
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  list.forEach(function (el) { io.observe(el); });
})();
