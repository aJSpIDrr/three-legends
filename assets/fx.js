// Motion and shine: scroll bar, reveal-on-scroll, hero embers and parallax. Does nothing if the visitor prefers reduced motion.
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const root = document.documentElement;
  root.classList.add('fx-on');

  // Scroll progress bar
  const bar = document.createElement('div'); bar.className = 'fx-bar'; document.body.appendChild(bar);
  const hero = document.querySelector('.ghero, .studio-hero');
  const bg = hero && hero.classList.contains('ghero') && hero.querySelector('img.bg');
  let ticking = false;
  const onScroll = () => {
    if (ticking) return; ticking = true;
    requestAnimationFrame(() => {
      const h = root.scrollHeight - innerHeight;
      bar.style.transform = `scaleX(${h > 0 ? Math.min(scrollY / h, 1) : 0})`;
      if (bg && scrollY < innerHeight * 1.2) bg.style.translate = `0 ${Math.round(scrollY * 0.18)}px`;   // parallax
      ticking = false;
    });
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  // Reveal on scroll, with a small stagger inside each group
  const items = [...document.querySelectorAll('.band .head, .gcard, .gal button, .sitem, .stack > .eyebrow, .route li, .strip .wrap, .ghero ~ section .wrap > p')];
  const seen = new WeakMap();
  items.forEach((el) => {
    const grp = el.parentElement; const n = seen.get(grp) || 0; seen.set(grp, n + 1);
    el.classList.add('fx-reveal'); el.style.setProperty('--fx-d', Math.min(n, 8) * 70 + 'ms');
  });
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { const el = e.target; el.classList.add('fx-in'); io.unobserve(el); setTimeout(() => { el.classList.remove('fx-reveal', 'fx-in'); el.style.removeProperty('--fx-d'); }, 1100); } }), { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
  items.forEach((el) => io.observe(el));
  // Store cards are drawn after the page loads: reveal those too
  const grid = document.querySelector('.store-grid');
  if (grid) new MutationObserver(() => grid.querySelectorAll('.sitem:not(.fx-reveal)').forEach((el) => { el.classList.add('fx-reveal'); io.observe(el); })).observe(grid, { childList: true });

  // Hero embers
  if (hero) {
    const cv = document.createElement('canvas'); cv.className = 'fx-embers'; hero.appendChild(cv);
    const ctx = cv.getContext('2d');
    const cls = document.body.classList;
    const hue = cls.contains('da') ? [350, 10] : cls.contains('sc') ? [42, 50] : cls.contains('dustborn') ? [18, 40] : [36, 50];   // red / gold / orange
    let W = 0, H = 0, parts = [], run = true;
    const size = () => { const r = hero.getBoundingClientRect(); W = cv.width = r.width; H = cv.height = r.height; };
    const mk = (fresh) => ({ x: Math.random() * W, y: fresh ? H + 10 : Math.random() * H, r: 0.8 + Math.random() * 2.2, vy: 0.25 + Math.random() * 0.8,
      vx: (Math.random() - 0.5) * 0.35, ph: Math.random() * 6.28, h: hue[0] + Math.random() * (hue[1] - hue[0]), a: 0.35 + Math.random() * 0.55 });
    size(); parts = Array.from({ length: Math.round(Math.min(46, Math.max(18, W / 28))) }, () => mk(false));
    addEventListener('resize', size);
    new IntersectionObserver((e) => { run = e[0].isIntersecting; if (run) loop(); }).observe(hero);
    document.addEventListener('visibilitychange', () => { if (!document.hidden && run) loop(); });
    let t = 0, going = false;
    function loop() {
      if (going) return; going = true;
      const step = () => {
        if (!run || document.hidden) { going = false; return; }
        t += 0.016; ctx.clearRect(0, 0, W, H);
        for (const p of parts) {
          p.y -= p.vy; p.x += p.vx + Math.sin(t * 1.4 + p.ph) * 0.25;
          if (p.y < -10) Object.assign(p, mk(true));
          const fade = Math.min(1, p.y / (H * 0.35)) * (0.6 + 0.4 * Math.sin(t * 3 + p.ph));
          ctx.beginPath(); ctx.fillStyle = `hsla(${p.h},100%,62%,${p.a * Math.max(fade, 0)})`; ctx.shadowColor = `hsla(${p.h},100%,55%,.9)`; ctx.shadowBlur = 10;
          ctx.arc(p.x, p.y, p.r, 0, 6.28); ctx.fill();
        }
        requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }
    loop();
  }
})();
