// Gentle scroll-in animation. Elements already on screen at load are left alone,
// so nothing flickers; the rest fade up the first time they scroll into view.
(function () {
  if (!('IntersectionObserver' in window)) return;
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var sel = '.section-title, .card, .benefit, .photo, .book, .gallery button, .story, .check-grid li, .faq details, .prices div, .try-grid > *, .path li, .award-grid button, .lvl';
  var els = Array.prototype.filter.call(document.querySelectorAll(sel), function (el) {
    return el.getBoundingClientRect().top > window.innerHeight;
  });
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    });
  }, { rootMargin: '0px 0px -6% 0px' });
  els.forEach(function (el) {
    var i = Array.prototype.indexOf.call(el.parentNode.children, el);
    el.style.transitionDelay = (i % 4) * 70 + 'ms';
    el.classList.add('reveal');
    io.observe(el);
  });
})();

// ===== Kid-friendly extras (Dec 2026) =====
(function () {
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var COLORS = ['#38eb38', '#e3ed2c', '#1d211b', '#ffffff'];

  // Confetti burst at a screen point (used by the abacus game and the math symbols)
  window.tensaiConfetti = function (x, y, n) {
    if (reduce) return;
    n = n || 40;
    for (var i = 0; i < n; i++) {
      var p = document.createElement('i');
      p.className = 'confetti-bit';
      p.style.left = x + 'px'; p.style.top = y + 'px';
      p.style.background = COLORS[i % COLORS.length];
      if (i % 3 === 0) p.style.borderRadius = '50%';
      var a = Math.random() * Math.PI * 2, d = 80 + Math.random() * 160;
      p.style.setProperty('--dx', Math.cos(a) * d + 'px');
      p.style.setProperty('--dy', (Math.sin(a) * d - 60) + 'px');
      p.style.setProperty('--r', (Math.random() * 720 - 360) + 'deg');
      document.body.appendChild(p);
      setTimeout(function (el) { return function () { el.remove(); }; }(p), 1300);
    }
  };

  // Tiny "tock" when a bead is clicked (only after the visitor clicks, never autoplay)
  var ctx;
  document.addEventListener('click', function (e) {
    if (!e.target.classList || !e.target.classList.contains('bead')) return;
    try {
      ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
      var o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'triangle'; o.frequency.value = e.target.closest('.upper') ? 660 : 520;
      g.gain.setValueAtTime(0.12, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.12);
      o.connect(g); g.connect(ctx.destination); o.start(); o.stop(ctx.currentTime + 0.13);
    } catch (err) {}
  });

  // Numbers in the highlight bar count up when they appear
  document.querySelectorAll('.highlights b').forEach(function (b) {
    var m = b.textContent.match(/^([\d,]+)(.*)$/);
    if (!m || reduce) return;
    var end = +m[1].replace(/,/g, ''), rest = m[2];
    b.textContent = '0' + rest;
    var t0 = null;
    function step(t) { t0 = t0 || t; var k = Math.min(1, (t - t0) / 900); b.textContent = Math.round(end * k).toLocaleString('en-US') + rest; if (k < 1) requestAnimationFrame(step); }
    setTimeout(function () { requestAnimationFrame(step); }, 300);
  });

  // Back-to-top rocket
  var rocket = document.createElement('button');
  rocket.className = 'to-top'; rocket.setAttribute('aria-label', 'กลับขึ้นด้านบน'); rocket.textContent = '↑';
  rocket.onclick = function () { rocket.classList.add('launch'); window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); setTimeout(function () { rocket.classList.remove('launch'); }, 900); };
  document.body.appendChild(rocket);

  // Phone-width sticky bar for franchise enquiries (the franchise page has its own)
  if (!document.querySelector('.callbar')) {
    var bar = document.createElement('div');
    bar.className = 'callbar fr-callbar';
    bar.innerHTML = '<a href="tel:0909471771" class="btn btn-primary">โทรปรึกษาแฟรนไชส์</a><a href="franchise.html" class="btn btn-outline">ดูแพ็กเกจ</a>';
    document.body.appendChild(bar);
    document.body.classList.add('has-callbar');
  }

  // Floating franchise button on every page except the franchise page itself
  var onFranchise = /franchise\.html$/.test(location.pathname);
  var fab;
  if (!onFranchise) {
    fab = document.createElement('div');
    fab.className = 'fr-fab';
    fab.innerHTML = '<div class="fr-pop" role="status"><button class="fr-pop-x" aria-label="ปิด">×</button><b>เปิดรับแฟรนไชส์</b><span>ลงทุนเริ่มต้น 100,000 บาท<br>ไม่ต้องมีประสบการณ์</span><a href="franchise.html">ดูรายละเอียด →</a></div>' +
      '<a class="fr-fab-btn" href="franchise.html">สนใจแฟรนไชส์</a>';
    document.body.appendChild(fab);
    fab.querySelector('.fr-pop-x').onclick = function () { fab.classList.remove('show-pop'); try { sessionStorage.setItem('frPopClosed', '1'); } catch (e) {} };
  }

  // Hide the floating button while a franchise section is already on screen
  var frVisible = 0;
  if (fab && 'IntersectionObserver' in window) {
    var seen = new Set();
    var fio = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) seen.add(e.target); else seen.delete(e.target); });
      frVisible = seen.size; onScroll();
    });
    document.querySelectorAll('.fr-spot, .fr-band, .contact-franchise, .site-footer').forEach(function (el) { fio.observe(el); });
  }

  var popped = false;
  try { popped = sessionStorage.getItem('frPopClosed') === '1'; } catch (e) {}
  function onScroll() {
    var y = window.scrollY, h = document.documentElement.scrollHeight - innerHeight;
    rocket.classList.toggle('show', y > 700);
    if (fab) {
      fab.classList.toggle('show', y > 300 && !frVisible);
      if (frVisible) fab.classList.remove('show-pop');
      if (!popped && !frVisible && h > 0 && y / h > 0.35) { popped = true; fab.classList.add('show-pop'); setTimeout(function () { fab.classList.remove('show-pop'); }, 9000); }
    }
  }
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
})();
