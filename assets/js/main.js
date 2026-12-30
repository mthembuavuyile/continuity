/* ==========================================================================
   Continuity Learning — Site script (navigation, reveal, forms, helpers)
   ========================================================================== */
(function () {
  'use strict';

  var CONTACT = {
    whatsapp: '27614150961',
    email: 'info@continuitylearning.com'
  };
  window.CL_CONTACT = CONTACT;

  document.documentElement.classList.remove('no-js');
  var body = document.body;

  /* ---------- Header shadow on scroll ---------- */
  var header = document.querySelector('.site-header');
  function onScroll() { if (header) header.classList.toggle('is-scrolled', window.scrollY > 8); }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---------- Mobile menu ---------- */
  var toggle = document.querySelector('.menu-toggle');
  var menu = document.getElementById('mobile-menu');
  function setMenu(open) {
    body.classList.toggle('menu-open', open);
    if (toggle) {
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    }
    if (menu) menu.setAttribute('aria-hidden', String(!open));
  }
  if (toggle && menu) {
    toggle.addEventListener('click', function () { setMenu(!body.classList.contains('menu-open')); });
    menu.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
    window.addEventListener('resize', function () { if (window.innerWidth > 960) setMenu(false); });
  }

  /* ---------- Reveal on scroll ---------- */
  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-visible'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-visible'); });
  }

  /* ---------- Footer year ---------- */
  document.querySelectorAll('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });

  /* ---------- Toast ---------- */
  var toastEl, toastTimer;
  window.CL_toast = function (msg) {
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.className = 'toast';
      toastEl.setAttribute('role', 'status');
      toastEl.setAttribute('aria-live', 'polite');
      body.appendChild(toastEl);
    }
    toastEl.innerHTML = '<svg fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7"/></svg><span></span>';
    toastEl.querySelector('span').textContent = msg;
    toastEl.classList.add('is-show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('is-show'); }, 2600);
  };

  /* ---------- Latest resources (home page teaser) ---------- */
  var latest = document.querySelector('[data-latest]');
  if (latest && window.CL_RESOURCES && window.CL_renderCard) {
    var count = parseInt(latest.getAttribute('data-latest'), 10) || 6;
    var byGrade = function (a, b) { return (b.year - a.year) || (Number(b.grade) || 0) - (Number(a.grade) || 0); };
    // mix of textbooks / papers and worksheets (only real, uploaded files are catalogued)
    var papers = window.CL_RESOURCES.filter(function (r) { return r.type === 'Question Paper' || r.type === 'Textbook'; }).sort(byGrade);
    var ws = window.CL_RESOURCES.filter(function (r) { return r.type === 'Worksheet'; }).sort(byGrade);
    var mixed = [];
    for (var i = 0; mixed.length < count && (i < papers.length || i < ws.length); i++) {
      if (papers[i]) mixed.push(papers[i]);
      if (ws[i] && mixed.length < count) mixed.push(ws[i]);
    }
    latest.innerHTML = mixed.map(function (r) { return window.CL_renderCard(r, { compact: true }); }).join('');
  }
  document.querySelectorAll('[data-resource-total]').forEach(function (el) {
    if (window.CL_RESOURCES) el.textContent = window.CL_RESOURCES.length;
  });

  /* ---------- WhatsApp / Email brief forms ---------- */
  document.querySelectorAll('form[data-brief]').forEach(function (form) {
    var success = document.getElementById(form.getAttribute('data-success'));
    var subject = form.getAttribute('data-subject') || 'Website enquiry';
    var intro = form.getAttribute('data-intro') || 'Hello Continuity Learning,';
    var lastMessage = '';

    function fieldValue(el) {
      if (el.type === 'radio') return el.checked ? el.value : null;
      if (el.type === 'checkbox') return el.checked ? el.value : null;
      return el.value.trim();
    }

    function validate() {
      var ok = true, firstBad = null;
      form.querySelectorAll('.field').forEach(function (f) { f.classList.remove('has-error'); });
      form.querySelectorAll('[required]').forEach(function (el) {
        var f = el.closest('.field');
        var bad = false;
        if (el.type === 'radio') {
          bad = !form.querySelector('input[name="' + el.name + '"]:checked');
        } else if (el.type === 'email') {
          bad = !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(el.value.trim());
        } else if (el.type === 'tel') {
          bad = el.value.replace(/[^\d]/g, '').length < 9;
        } else {
          bad = !el.value.trim();
        }
        if (bad) { ok = false; if (f) f.classList.add('has-error'); if (!firstBad) firstBad = el; }
      });
      if (firstBad) firstBad.focus();
      return ok;
    }

    function buildMessage() {
      var lines = [intro, ''];
      var seen = {};
      form.querySelectorAll('[data-label]').forEach(function (el) {
        var label = el.getAttribute('data-label');
        var v = fieldValue(el);
        if (v === null || v === '') return;
        if (seen[label] !== undefined) { lines[seen[label]] += ', ' + v; return; }
        seen[label] = lines.length;
        lines.push('*' + label + ':* ' + v);
      });
      lines.push('', 'Sent from the Continuity Learning website');
      return lines.join('\n');
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!validate()) return;
      lastMessage = buildMessage();
      if (success) {
        var wa = success.querySelector('[data-send="whatsapp"]');
        var em = success.querySelector('[data-send="email"]');
        if (wa) wa.href = 'https://wa.me/' + CONTACT.whatsapp + '?text=' + encodeURIComponent(lastMessage);
        if (em) em.href = 'mailto:' + CONTACT.email + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(lastMessage.replace(/\*/g, ''));
        form.hidden = true;
        success.hidden = false;
        success.scrollIntoView({ behavior: 'smooth', block: 'center' });
        var h = success.querySelector('h3'); if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
      }
    });

    form.addEventListener('input', function (e) {
      var f = e.target.closest('.field');
      if (f) f.classList.remove('has-error');
    });

    if (success) {
      success.addEventListener('click', function (e) {
        var copy = e.target.closest('[data-send="copy"]');
        var edit = e.target.closest('[data-send="edit"]');
        if (copy) {
          var txt = lastMessage.replace(/\*/g, '');
          if (navigator.clipboard) navigator.clipboard.writeText(txt).then(function () { window.CL_toast('Details copied to clipboard'); });
        }
        if (edit) { success.hidden = true; form.hidden = false; form.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
      });
    }
  });

  /* ---------- Pre-select form options from URL (?track=...&grade=...&role=...) ---------- */
  var params = new URLSearchParams(window.location.search);
  ['track', 'type', 'role', 'grade'].forEach(function (key) {
    var v = params.get(key);
    if (!v) return;
    var el = document.querySelector('[data-param="' + key + '"]');
    if (!el) return;
    if (el.tagName === 'SELECT') {
      Array.prototype.forEach.call(el.options, function (o) { if (o.value.toLowerCase().indexOf(v.toLowerCase()) === 0 || o.getAttribute('data-key') === v) el.value = o.value; });
    } else {
      var radio = document.querySelector('input[name="' + el.getAttribute('data-name') + '"][data-key="' + v + '"]');
      if (radio) radio.checked = true;
    }
  });
})();
