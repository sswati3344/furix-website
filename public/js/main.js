/* Furix — shared interactions. Behaviors bind only when their elements exist. */
(function () {
  'use strict';

  var reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* nav scrolled state */
  var nav = document.querySelector('.nav');
  if (nav) {
    var onScroll = function () { nav.classList.toggle('nav--scrolled', scrollY > 24); };
    addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* mobile menu */
  var toggle = document.querySelector('.menu-toggle');
  if (toggle) {
    toggle.addEventListener('click', function () {
      var open = document.body.classList.toggle('menu-open');
      toggle.setAttribute('aria-expanded', open);
    });
    document.querySelectorAll('.nav__links a').forEach(function (a) {
      a.addEventListener('click', function () { document.body.classList.remove('menu-open'); });
    });
  }

  /* reveal on scroll */
  var revealEls = document.querySelectorAll('.reveal');
  if (reduceMotion || !('IntersectionObserver' in window)) {
    revealEls.forEach(function (el) { el.classList.add('reveal--in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('reveal--in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.15 });
    revealEls.forEach(function (el) { io.observe(el); });
  }

  /* animated counters: <b data-counter="1200000" data-prefix="" data-suffix="+">
     Formats: >=1e6 -> 1.2M, >=1e3 -> 120K, else raw. */
  function fmt(n) {
    if (n >= 1e6) return (Math.round(n / 1e5) / 10) + 'M';
    if (n >= 1e3) return Math.round(n / 1e3) + 'K';
    return String(Math.round(n));
  }
  var counters = document.querySelectorAll('[data-counter]');
  if (counters.length) {
    var runCounter = function (el) {
      var target = parseFloat(el.getAttribute('data-counter'));
      var suffix = el.getAttribute('data-suffix') || '';
      if (reduceMotion) { el.textContent = fmt(target) + suffix; return; }
      var t0 = null, dur = 1400;
      var tick = function (t) {
        if (!t0) t0 = t;
        var p = Math.min((t - t0) / dur, 1);
        var eased = 1 - Math.pow(1 - p, 3);
        el.textContent = fmt(target * eased) + suffix;
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    };
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { runCounter(e.target); cio.unobserve(e.target); }
      });
    }, { threshold: 0.6 });
    counters.forEach(function (el) { cio.observe(el); });
  }

  /* modal: [data-modal-open="#id"] -> .modal#id */
  document.querySelectorAll('[data-modal-open]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var modal = document.querySelector(btn.getAttribute('data-modal-open'));
      if (modal) { modal.classList.add('is-open'); var v = modal.querySelector('video'); if (v) v.play(); }
    });
  });
  document.querySelectorAll('.modal').forEach(function (modal) {
    var close = function () {
      modal.classList.remove('is-open');
      var v = modal.querySelector('video'); if (v) v.pause();
    };
    modal.addEventListener('click', function (e) { if (e.target === modal) close(); });
    var btn = modal.querySelector('.modal__close');
    if (btn) btn.addEventListener('click', close);
    addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
  });

  /* gallery filter: .chip[data-filter] toggles figures[data-cat] */
  var chips = document.querySelectorAll('.chip[data-filter]');
  if (chips.length) {
    var figures = document.querySelectorAll('.gallery-grid figure[data-cat]');
    chips.forEach(function (chip) {
      chip.addEventListener('click', function () {
        chips.forEach(function (c) { c.classList.remove('is-active'); });
        chip.classList.add('is-active');
        var f = chip.getAttribute('data-filter');
        figures.forEach(function (fig) {
          fig.classList.toggle('is-hidden', f !== 'all' && fig.getAttribute('data-cat') !== f);
        });
      });
    });
  }

  /* lightbox over gallery figures */
  var lb = document.querySelector('.lightbox');
  if (lb) {
    var lbImg = lb.querySelector('img');
    var lbCap = lb.querySelector('figcaption');
    var items = Array.prototype.slice.call(document.querySelectorAll('[data-lightbox]'));
    var idx = 0;
    var visible = function () { return items.filter(function (f) { return !f.classList.contains('is-hidden'); }); };
    var show = function (list, i) {
      idx = (i + list.length) % list.length;
      var fig = list[idx];
      lbImg.src = fig.querySelector('img').src;
      lbImg.alt = fig.querySelector('img').alt;
      lbCap.textContent = fig.querySelector('.cap') ? fig.querySelector('.cap').textContent : '';
      lb.classList.add('is-open');
    };
    items.forEach(function (fig) {
      fig.addEventListener('click', function () { show(visible(), visible().indexOf(fig)); });
    });
    lb.querySelector('.lightbox__close').addEventListener('click', function () { lb.classList.remove('is-open'); });
    lb.querySelector('.lightbox__prev').addEventListener('click', function (e) { e.stopPropagation(); show(visible(), idx - 1); });
    lb.querySelector('.lightbox__next').addEventListener('click', function (e) { e.stopPropagation(); show(visible(), idx + 1); });
    lb.addEventListener('click', function (e) { if (e.target === lb) lb.classList.remove('is-open'); });
    addEventListener('keydown', function (e) {
      if (!lb.classList.contains('is-open')) return;
      if (e.key === 'Escape') lb.classList.remove('is-open');
      if (e.key === 'ArrowLeft') show(visible(), idx - 1);
      if (e.key === 'ArrowRight') show(visible(), idx + 1);
    });
  }

  /* demo form -> email via FormSubmit relay */
  var form = document.querySelector('[data-demo-form]');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var btn = form.querySelector('button[type="submit"]');
      var err = form.querySelector('.form-error');
      if (err) err.style.display = 'none';
      btn.disabled = true;
      btn.textContent = 'Sending…';
      fetch('https://formsubmit.co/ajax/furixtech.support@gmail.com', {
        method: 'POST',
        headers: { 'Accept': 'application/json' },
        body: new FormData(form)
      }).then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.json();
      }).then(function (data) {
        if (String(data.success) !== 'true') throw new Error(data.message || 'relay rejected submission');
        form.style.display = 'none';
        var ok = document.querySelector('.form-success');
        if (ok) ok.style.display = 'block';
      }).catch(function () {
        btn.disabled = false;
        btn.textContent = 'Request a demo';
        if (err) err.style.display = 'block';
      });
    });
  }

  /* nav: mark current page */
  var here = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav__links a').forEach(function (a) {
    if (a.getAttribute('href') === here) a.setAttribute('aria-current', 'page');
  });
})();
