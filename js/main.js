(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
  document.documentElement.classList.add('js');
  $('#year').textContent = new Date().getFullYear();

  /* hero name: split into letters */
  let li = 0;
  $$('h1 .line').forEach((l) => {
    const t = l.textContent; l.textContent = '';
    [...t].forEach((c) => { const s = document.createElement('span'); s.className = 'ch'; s.textContent = c; s.style.setProperty('--i', li++); l.appendChild(s); });
  });

  /* loader: counter, then curtain */
  const loader = $('#loader'), count = $('#count');
  const loaded = new Promise((r) => (document.readyState === 'complete' ? r() : addEventListener('load', r)));
  let n = 0;
  const timer = setInterval(() => {
    n = Math.min(100, n + 4); count.textContent = n;
    if (n === 100) {
      clearInterval(timer);
      loaded.then(() => {
        loader.classList.add('done');
        setTimeout(() => document.body.classList.add('ready'), 350);
        setTimeout(() => document.body.classList.add('settled'), 2300);
        setTimeout(() => loader.remove(), 1000);
      });
    }
  }, reduce ? 1 : 28);

  /* Semarang clock */
  const fmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Jakarta', hour: '2-digit', minute: '2-digit' });
  const tickClock = () => { $('#clock').textContent = fmt.format(new Date()) + ' WIB'; };
  tickClock(); setInterval(tickClock, 30000);

  /* scroll-triggered reveal + active nav link */
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: 0.12 });
  $$('.reveal').forEach((el) => io.observe(el));
  const links = $$('.nav nav a');
  const spy = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) links.forEach((a) => a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id));
  }), { rootMargin: '-45% 0px -50% 0px' });
  links.forEach((a) => { const s = $(a.getAttribute('href')); if (s) spy.observe(s); });

  /* about quote: words light up while scrolling */
  const quote = $('#quote');
  const text = quote.textContent.trim();
  quote.setAttribute('aria-label', text); quote.textContent = '';
  const words = text.split(/\s+/).map((t) => {
    const s = document.createElement('span'); s.className = 'w'; s.textContent = t; s.setAttribute('aria-hidden', 'true');
    quote.appendChild(s); return s;
  });

  /* scroll: progress bar, hero parallax, quote */
  const bar = $('#progress'), h1 = $('h1');
  let busy = false;
  const onScroll = () => {
    if (busy) return; busy = true;
    requestAnimationFrame(() => {
      const max = document.documentElement.scrollHeight - innerHeight;
      bar.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
      if (!reduce) h1.style.transform = `translateY(${Math.min(scrollY, 800) * 0.18}px)`;
      const r = quote.getBoundingClientRect();
      const lit = Math.round(clamp((innerHeight * 0.8 - r.top) / (r.height + innerHeight * 0.25), 0, 1) * words.length);
      words.forEach((w, i) => w.classList.toggle('lit', reduce || i < lit));
      busy = false;
    });
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* cursor, coordinates, magnetic buttons (desktop only) */
  const mouse = { x: -999, y: -999 };
  if (fine) {
    const c = $('#cursor'), xy = $('#xy');
    const pad = (v) => String(Math.round(v)).padStart(4, '0');
    document.body.classList.add('has-cursor');
    addEventListener('pointermove', (e) => {
      mouse.x = e.clientX; mouse.y = e.clientY;
      c.style.transform = `translate(${e.clientX}px,${e.clientY}px)`;
      c.classList.add('on');
      xy.textContent = `X ${pad(e.clientX)} · Y ${pad(e.clientY)}`;
    });
    $$('[data-hover]').forEach((el) => {
      el.addEventListener('pointerenter', () => c.classList.add('big'));
      el.addEventListener('pointerleave', () => c.classList.remove('big'));
    });
    if (!reduce) $$('[data-magnetic]').forEach((el) => {
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        el.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.3}px,${(e.clientY - r.top - r.height / 2) * 0.3}px)`;
      });
      el.addEventListener('pointerleave', () => (el.style.transform = ''));
    });
  }

  /* selected work: hovering a project swaps the sticky stage */
  const rows = $$('.work'), stage = $('#stage'), stn = $('#stn');
  const slides = rows.map((r) => {
    const s = r.querySelector('.pv > *').cloneNode(true);
    s.classList.add('s'); stage.insertBefore(s, stn); return s;
  });
  let cur = -1;
  const show = (i) => {
    if (i === cur) return; cur = i;
    rows.forEach((r, k) => r.classList.toggle('on', k === i));
    slides.forEach((s, k) => {
      s.classList.toggle('on', k === i);
      if (s.tagName === 'VIDEO') { if (k === i) s.play().catch(() => {}); else s.pause(); }
    });
    stn.textContent = `0${i + 1} / 0${rows.length}`;
  };
  rows.forEach((r, i) => ['pointerenter', 'focusin', 'click'].forEach((ev) => r.addEventListener(ev, () => show(i))));
  show(0);
  if (innerWidth <= 900) $$('.pv video').forEach((v) => v.play().catch(() => {}));

  /* background: dot grid, cursor glow, wireframe icosahedron */
  const cv = $('#bg'), ctx = cv.getContext('2d'), GAP = 38;
  let w, h, dpr;
  const size = () => { dpr = Math.min(devicePixelRatio || 1, 2); w = cv.width = innerWidth * dpr; h = cv.height = innerHeight * dpr; };
  size(); addEventListener('resize', size);
  const PH = (1 + Math.sqrt(5)) / 2;
  const V = [[-1,PH,0],[1,PH,0],[-1,-PH,0],[1,-PH,0],[0,-1,PH],[0,1,PH],[0,-1,-PH],[0,1,-PH],[PH,0,-1],[PH,0,1],[-PH,0,-1],[-PH,0,1]];
  const E = [];
  for (let i = 0; i < 12; i++) for (let j = i + 1; j < 12; j++) {
    if (Math.abs(Math.hypot(V[i][0] - V[j][0], V[i][1] - V[j][1], V[i][2] - V[j][2]) - 2) < 0.01) E.push([i, j]);
  }
  let tx = 0, ty = 0;
  const shape = (t) => {
    const a = Math.max(0, 1 - scrollY / (innerHeight * 0.9));
    if (a <= 0) return;
    tx += ((mouse.x > 0 ? mouse.x / innerWidth - 0.5 : 0) - tx) * 0.05;
    ty += ((mouse.y > 0 ? mouse.y / innerHeight - 0.5 : 0) - ty) * 0.05;
    const ay = t * 0.0004 + tx * 1.6, ax = t * 0.00028 + ty * 1.1;
    const cy = Math.cos(ay), sy = Math.sin(ay), cx = Math.cos(ax), sx = Math.sin(ax);
    const wide = innerWidth > 900;
    const ox = (wide ? 0.76 : 0.5) * w, oy = (wide ? 0.4 : 0.3) * h;
    const u = Math.min(innerWidth, innerHeight) * (wide ? 0.21 : 0.11) * dpr;
    const pts = V.map(([x, y, z]) => {
      const x1 = x * cy + z * sy, z1 = -x * sy + z * cy;
      const y2 = y * cx - z1 * sx, z2 = y * sx + z1 * cx, s = 4 / (z2 + 4.5);
      return { x: ox + x1 * s * u, y: oy + y2 * s * u, z: z2 };
    });
    ctx.lineWidth = 1.2 * dpr;
    E.forEach(([i, j]) => {
      const depth = 1 - (pts[i].z + pts[j].z + 4) / 8;
      ctx.strokeStyle = `rgba(198,255,46,${(0.12 + depth * 0.5) * a})`;
      ctx.beginPath(); ctx.moveTo(pts[i].x, pts[i].y); ctx.lineTo(pts[j].x, pts[j].y); ctx.stroke();
    });
    ctx.fillStyle = `rgba(241,241,238,${0.8 * a})`;
    pts.forEach((p) => { ctx.beginPath(); ctx.arc(p.x, p.y, 2.2 * dpr, 0, 6.283); ctx.fill(); });
  };
  const draw = (t = 0) => {
    ctx.clearRect(0, 0, w, h);
    const R = 140 * dpr, g = GAP * dpr, r0 = 1.1 * dpr, mx = mouse.x * dpr, my = mouse.y * dpr;
    if (mouse.x > 0) {
      const glow = ctx.createRadialGradient(mx, my, 0, mx, my, 280 * dpr);
      glow.addColorStop(0, 'rgba(198,255,46,.09)'); glow.addColorStop(1, 'rgba(198,255,46,0)');
      ctx.fillStyle = glow; ctx.fillRect(0, 0, w, h);
    }
    const hot = [];
    ctx.fillStyle = 'rgba(241,241,238,.16)'; ctx.beginPath();
    for (let x = g / 2; x < w; x += g) for (let y = g / 2; y < h; y += g) {
      const dx = x - mx, dy = y - my, d = Math.hypot(dx, dy);
      if (d < R) { const k = 1 - d / R; hot.push([x + (dx / (d || 1)) * k * 14 * dpr, y + (dy / (d || 1)) * k * 14 * dpr, k]); continue; }
      ctx.moveTo(x + r0, y); ctx.arc(x, y, r0, 0, 6.283);
    }
    ctx.fill();
    hot.forEach(([px, py, k]) => {
      ctx.fillStyle = `rgba(198,255,46,${0.25 + k * 0.75})`;
      ctx.beginPath(); ctx.arc(px, py, (1.1 + k * 1.6) * dpr, 0, 6.283); ctx.fill();
    });
    shape(t);
  };
  if (reduce) draw();
  else { const loop = (t) => { if (!document.hidden) draw(t); requestAnimationFrame(loop); }; requestAnimationFrame(loop); }

  /* certificate lightbox */
  const lb = $('#lightbox'), lbImg = $('img', lb);
  const closeLb = () => lb.classList.remove('open');
  $$('.cert').forEach((b) => b.addEventListener('click', () => {
    const i = $('img', b); lbImg.src = i.src; lbImg.alt = i.alt;
    lb.classList.add('open'); $('button', lb).focus();
  }));
  lb.addEventListener('click', (e) => { if (e.target === lb || e.target.tagName === 'BUTTON') closeLb(); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape') closeLb(); });
})();
