/* A living brush-stroke night sky. Strokes flow along a swirl field, star halos are
   vortices, the cursor stirs the paint and a click drops a new swirl.
   const sky = SAStarry(host, {stars:[{n,id,x,y}], onStar(id), onPaint(), scenery:true})
   sky.lit(ids)       gold stars joined by constellation lines
   sky.hi(id|null)    brighten one star from outside
   sky.palette(name)  'night' | 'dawn' | 'aurora': the sky repaints itself stroke by stroke
   sky.shooting(on)   occasional shooting stars
   sky.gold(on)       golden brush: gold swirls and a gold trail behind the cursor */
window.SAStarry = function (host, opts = {}) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mk = () => { const c = document.createElement('canvas'); c.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block'; host.appendChild(c); return c };
  const pcv = mk(), ocv = mk(), pc = pcv.getContext('2d'), oc = ocv.getContext('2d');
  ocv.setAttribute('role', 'img'); ocv.setAttribute('aria-label', opts.label || 'A swirling painted night sky with glowing stars');
  const stars = opts.stars || [], scenery = opts.scenery !== false;
  let W = 0, H = 0, dpr = 1, HZ = 1, parts = [], vort = [], mouse = null, drops = [], hov = -1, ext = -1, running = true, inView = true, scen = null, raf = 0, last = 0;
  let litIdx = [], shoot = false, gold = false, streaks = [], nextShot = 0, lastTrail = 0;
  const PALS = {
    night: { base: '#16296b', SKY: ['#0f1f55', '#142a6c', '#1b3a8a', '#24489a', '#2e57a8', '#3a67b6'], SWIRL: ['#6f97d2', '#8fb4e0', '#b7d1ec', '#d7e6f0', '#e9e6bd', '#5d86c6'], GOLD: ['#f6e27a', '#f2c94c', '#ffe9a0', '#fff3c4', '#e9b53c'], HALO: ['#cfe0f3', '#a9c6ea', '#e8eed8'] },
    dawn: { base: '#3b2a6b', SKY: ['#2c2466', '#4a2f78', '#7a3f86', '#b0568a', '#e07a7f', '#f2a07a'], SWIRL: ['#f7b98a', '#ffd3a6', '#f4a4b4', '#ffe7c7', '#c98bd0', '#ff9f8e'], GOLD: ['#ffe08a', '#ffd166', '#fff1c1', '#ffc78a', '#ffb35c'], HALO: ['#ffe2d6', '#f9c6d3', '#fff4e6'] },
    aurora: { base: '#0b2236', SKY: ['#071a2a', '#0b2a3c', '#0f3a4a', '#11485a', '#165a68', '#1d6b74'], SWIRL: ['#3fe0b0', '#7af5c8', '#a6ffd9', '#5bc8f5', '#b59cff', '#2fbf9a'], GOLD: ['#e6ff9a', '#c9f7a0', '#fff6c4', '#a6ffd9', '#f0ffb8'], HALO: ['#c8fff0', '#9fe8ff', '#e6fff4'] }
  };
  let P = PALS.night;
  const pick = a => a[(Math.random() * a.length) | 0];
  const sxy = s => ({ x: s.x * W, y: s.y * H, r: Math.max(7, Math.min(W, H) * .012) * (s.big || 1) });

  function setup() {
    dpr = Math.min(2, devicePixelRatio || 1); W = host.clientWidth; H = host.clientHeight; if (!W || !H) return;
    for (const c of [pcv, ocv]) { c.width = Math.round(W * dpr); c.height = Math.round(H * dpr) }
    pc.setTransform(dpr, 0, 0, dpr, 0, 0); oc.setTransform(dpr, 0, 0, dpr, 0, 0);
    HZ = scenery ? .76 : 1;
    const m = Math.min(W, H);
    vort = [{ x: W * .44, y: H * .34, r: m * .26, s: 1.5 }, { x: W * .64, y: H * .46, r: m * .2, s: -1.3 }, { x: W * .2, y: H * .2, r: m * .14, s: 1.1 },
      ...stars.map(s => { const p = sxy(s); return { x: p.x, y: p.y, r: p.r * 4.2, s: 1.6, star: 1 } }),
      { x: W * .9, y: H * .12, r: m * .12, s: 1.2, moon: 1 }];
    const n = Math.min(W < 700 ? 1400 : 2600, Math.round(W * H * HZ / 520));
    parts = Array.from({ length: n }, spawn);
    pc.fillStyle = P.base; pc.fillRect(0, 0, W, H);
    for (let i = 0; i < (reduce ? 260 : 200); i++) step(1.9);
    if (scenery) buildScenery();
    drawOver(0);
  }
  function colorAt(x, y) {
    for (const v of vort) {
      const d = Math.hypot(x - v.x, y - v.y);
      if (v.star && d < v.r * .9) { const ring = Math.floor(d / (v.r * .16)); return ring < 2 ? pick(P.GOLD) : ring % 2 ? pick(P.HALO) : pick(P.GOLD) }
      if (v.moon && d < v.r) return d < v.r * .55 ? pick(P.GOLD) : pick(P.HALO);
    }
    for (const v of vort.slice(0, 3)) if (Math.hypot(x - v.x, y - v.y) < v.r * .95) return pick(P.SWIRL);
    const k = Math.min(P.SKY.length - 1, Math.floor((y / (H * HZ)) * P.SKY.length * .9 + Math.random() * 1.6));
    return Math.random() < .12 ? pick(P.SWIRL) : P.SKY[k];
  }
  function spawn() { const x = Math.random() * W, y = Math.random() * H * HZ; return { x, y, c: colorAt(x, y), w: 2.2 + Math.random() * 3.2, life: 40 + Math.random() * 140 } }
  function flow(x, y) {
    let vx = 1, vy = .32 * Math.sin(x * .006 + y * .011) + .14 * Math.sin(y * .028 + x * .002);
    const all = mouse ? [...vort, mouse, ...drops] : [...vort, ...drops];
    for (const v of all) { const dx = x - v.x, dy = y - v.y, d2 = dx * dx + dy * dy, f = v.s * Math.exp(-d2 / (v.r * v.r)) * 2.4, d = Math.sqrt(d2) + 1e-3; vx += -dy / d * f; vy += dx / d * f }
    const m = Math.hypot(vx, vy) || 1; return [vx / m, vy / m];
  }
  function step(speed) {
    const groups = {};
    for (const p of parts) {
      const [fx, fy] = flow(p.x, p.y), nx = p.x + fx * speed * 2.2, ny = p.y + fy * speed * 2.2;
      const key = p.c + '|' + Math.round(p.w); (groups[key] = groups[key] || []).push(p.x, p.y, nx, ny);
      p.x = nx; p.y = ny; p.life--;
      if (p.life < 0 || p.x < -10 || p.x > W + 10 || p.y < -10 || p.y > H * HZ + 4) Object.assign(p, spawn());
    }
    pc.lineCap = 'round'; pc.globalAlpha = .82;
    for (const k in groups) { const [c, w] = k.split('|'), a = groups[k]; pc.strokeStyle = c; pc.lineWidth = +w; pc.beginPath(); for (let i = 0; i < a.length; i += 4) { pc.moveTo(a[i], a[i + 1]); pc.lineTo(a[i + 2], a[i + 3]) } pc.stroke() }
    pc.globalAlpha = 1;
  }
  function buildScenery() {
    scen = document.createElement('canvas'); scen.width = Math.round(W * dpr); scen.height = Math.round(H * dpr);
    const s = scen.getContext('2d'); s.setTransform(dpr, 0, 0, dpr, 0, 0); s.lineCap = 'round';
    const hy = x => H * HZ + Math.sin(x * .004) * H * .025 + Math.sin(x * .011 + 1) * H * .012 - H * .01;
    s.fillStyle = '#132650'; s.beginPath(); s.moveTo(0, H); for (let x = 0; x <= W; x += 8) s.lineTo(x, hy(x)); s.lineTo(W, H); s.fill();
    const HILL = ['#1c3566', '#24437a', '#2b4b6e', '#1a3358', '#36598a', '#2f5878'];
    for (let i = 0; i < W * 1.4; i++) { const x = Math.random() * W, y = hy(x) + Math.random() * (H - hy(x)), sl = Math.cos(x * .004) * .12; s.strokeStyle = pick(HILL); s.lineWidth = 2 + Math.random() * 3; s.beginPath(); s.moveTo(x, y); s.quadraticCurveTo(x + 9, y + sl * 9 - 2, x + 18, y + sl * 18); s.stroke() }
    const vx0 = W * .3, vw = W * .45;
    for (let i = 0; i < Math.round(vw / 26); i++) {
      const x = vx0 + Math.random() * vw, base = hy(x) + 14 + Math.random() * (H * .12), w = 14 + Math.random() * 14, h = 10 + Math.random() * 10;
      s.fillStyle = pick(['#2d4f86', '#355b92', '#26457a']); s.fillRect(x, base - h, w, h);
      s.fillStyle = '#16284f'; s.beginPath(); s.moveTo(x - 3, base - h); s.lineTo(x + w / 2, base - h - 8); s.lineTo(x + w + 3, base - h); s.fill();
      if (Math.random() < .8) { s.fillStyle = '#f4d35e'; s.fillRect(x + w * .3, base - h * .6, 3.5, 3.5); if (w > 20) s.fillRect(x + w * .65, base - h * .6, 3.5, 3.5) }
    }
    const cx = vx0 + vw * .55, cb = hy(cx) + 30; s.fillStyle = '#1e3864'; s.fillRect(cx - 7, cb - 40, 14, 40); s.beginPath(); s.moveTo(cx - 8, cb - 40); s.lineTo(cx, cb - 92); s.lineTo(cx + 8, cb - 40); s.fill();
    const tx = W * (W < 700 ? .9 : .87), top = H * .2, bot = H + 10, mw = Math.min(W * .09, 110);
    const CY = ['#0b1a12', '#13261a', '#1d3522', '#2a4428', '#3a4a22', '#0f2018'];
    for (let i = 0; i < 1400; i++) {
      const t = Math.random(), y = top + (bot - top) * t, wdt = mw * Math.sin(Math.min(1, t * 1.25) * Math.PI / 2) * (1 - t * .25) * (.55 + .45 * Math.sin(t * 22)), x = tx + (Math.random() * 2 - 1) * wdt;
      s.strokeStyle = pick(CY); s.lineWidth = 2.5 + Math.random() * 3.5; s.beginPath(); s.moveTo(x, y + 14); s.quadraticCurveTo(x + (Math.random() - .5) * 14, y, x + (tx - x) * .15, y - 16 - Math.random() * 12); s.stroke();
    }
  }
  function drawOver(t) {
    oc.clearRect(0, 0, W, H);
    if (scen) oc.drawImage(scen, 0, 0, W, H);
    // moon
    const mx = W * .9, my = H * .12, mr = Math.min(W, H) * .045;
    oc.fillStyle = P.GOLD[0]; oc.beginPath(); oc.arc(mx, my, mr, 0, 7); oc.fill();
    oc.fillStyle = 'rgba(232,150,40,.85)'; oc.beginPath(); oc.arc(mx - mr * .25, my - mr * .1, mr * .78, 0, 7); oc.fill();
    oc.fillStyle = P.GOLD[0]; oc.beginPath(); oc.arc(mx + mr * .3, my - mr * .2, mr * .7, 0, 7); oc.fill();
    // constellation of cleared stars
    if (litIdx.length > 1) {
      const pts = litIdx.slice().sort((a, b) => a - b).map(i => sxy(stars[i]));
      oc.lineCap = 'round';
      for (const [w, a] of [[7, .18], [2.4, .85]]) { oc.strokeStyle = `rgba(255,214,102,${a})`; oc.lineWidth = w; oc.beginPath(); pts.forEach((p, k) => k ? oc.lineTo(p.x, p.y) : oc.moveTo(p.x, p.y)); oc.stroke() }
    }
    stars.forEach((s, i) => {
      const p = sxy(s), on = i === hov || i === ext, isLit = litIdx.includes(i), r = p.r * (on ? 1.35 : 1) * (isLit ? 1.25 : 1) * (1 + .06 * Math.sin(t * .003 + i));
      const g = oc.createRadialGradient(p.x, p.y, 0, p.x, p.y, r * 3.6); g.addColorStop(0, 'rgba(255,248,210,.95)'); g.addColorStop(.35, isLit ? 'rgba(255,200,80,.7)' : 'rgba(250,224,120,.55)'); g.addColorStop(1, 'rgba(250,224,120,0)');
      oc.fillStyle = g; oc.beginPath(); oc.arc(p.x, p.y, r * 3.6, 0, 7); oc.fill();
      oc.lineWidth = 2.5; oc.lineCap = 'round';
      for (let k = 0; k < 3; k++) { const rr = r * (1.6 + k * .7); oc.strokeStyle = isLit ? (k % 2 ? 'rgba(255,240,190,.9)' : 'rgba(255,200,70,.95)') : (k % 2 ? 'rgba(220,235,250,.8)' : 'rgba(250,220,110,.9)'); oc.setLineDash([rr * .5, rr * .35]); oc.lineDashOffset = -(t * .02 * (k % 2 ? -1 : 1)); oc.beginPath(); oc.arc(p.x, p.y, rr, 0, 7); oc.stroke() }
      oc.setLineDash([]); oc.fillStyle = isLit ? '#ffe28a' : '#fffbe6'; oc.beginPath(); oc.arc(p.x, p.y, r * .75, 0, 7); oc.fill();
      if (opts.labels !== false && (W > 640 || on)) { const lab = s.n + (isLit ? ' ✓' : ''); oc.font = `${on ? 600 : 500} ${on ? 17 : 15}px Fraunces, Georgia, serif`; oc.textAlign = 'center'; oc.fillStyle = isLit ? 'rgba(60,40,0,.6)' : 'rgba(10,20,60,.55)'; const tw = oc.measureText(lab).width; oc.beginPath(); oc.roundRect ? oc.roundRect(p.x - tw / 2 - 9, p.y + r * 2.6 - 15, tw + 18, 23, 11) : oc.rect(p.x - tw / 2 - 9, p.y + r * 2.6 - 15, tw + 18, 23); oc.fill(); oc.fillStyle = isLit ? '#ffe28a' : on ? '#fff3b0' : '#f4f1e4'; oc.fillText(lab, p.x, p.y + r * 2.6 + 2); oc.textAlign = 'start' }
    });
    // shooting stars
    for (const s of streaks) {
      const k = (t - s.t0) / s.dur; if (k < 0 || k > 1) continue;
      const hx = s.x + s.vx * k, hy = s.y + s.vy * k, tl = .22, g = oc.createLinearGradient(hx - s.vx * tl, hy - s.vy * tl, hx, hy);
      g.addColorStop(0, 'rgba(255,250,220,0)'); g.addColorStop(1, `rgba(255,250,220,${(1 - k) * .95})`);
      oc.strokeStyle = g; oc.lineWidth = 2.5; oc.lineCap = 'round'; oc.beginPath(); oc.moveTo(hx - s.vx * tl, hy - s.vy * tl); oc.lineTo(hx, hy); oc.stroke();
      oc.fillStyle = `rgba(255,255,240,${1 - k})`; oc.beginPath(); oc.arc(hx, hy, 2.2, 0, 7); oc.fill();
    }
  }
  function frame() {
    if (!running) return; raf = requestAnimationFrame(frame);
    const now = performance.now(); if (now - last < 30) return; last = now;
    drops = drops.filter(d => (d.s *= .985, Math.abs(d.s) > .05));
    if (shoot && now > nextShot) { const x = W * (.1 + Math.random() * .7), y = H * (.03 + Math.random() * .3), a = .35 + Math.random() * .5, len = 260 + Math.random() * 300; streaks.push({ x, y, vx: Math.cos(a) * len, vy: Math.sin(a) * len, t0: now, dur: 700 + Math.random() * 400 }); nextShot = now + 2500 + Math.random() * 4500; opts.onShoot && opts.onShoot() }
    streaks = streaks.filter(s => now - s.t0 < s.dur);
    step(1); drawOver(now);
  }
  const play = () => { const want = inView && !document.hidden && !reduce; if (want && !running) { running = true; frame() } else if (!want && running) { running = false; cancelAnimationFrame(raf) } };
  const burst = (x, y, n, cols) => { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, d = Math.random() * 40; parts.push({ x: x + Math.cos(a) * d, y: y + Math.sin(a) * d, c: pick(cols), w: 3 + Math.random() * 2.5, life: 60 + Math.random() * 60 }) } if (parts.length > 3400) parts.splice(0, parts.length - 3400) };
  const near = e => { const r = ocv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; let best = -1, bd = 34; stars.forEach((s, i) => { const p = sxy(s), d = Math.hypot(p.x - x, p.y - y); if (d < Math.max(bd, p.r * 2.2)) { bd = d; best = i } }); return { best, x, y } };
  ocv.addEventListener('pointermove', e => {
    const n = near(e); mouse = { x: n.x, y: n.y, r: 120, s: 2.2 };
    if (gold && !reduce) { const now = performance.now(); if (now - lastTrail > 40) { lastTrail = now; burst(n.x, n.y, 3, ['#ffd166', '#ffe9a0', '#fff6cf']) } }
    const onMoon = Math.hypot(n.x - W * .9, n.y - H * .12) < Math.min(W, H) * .07;
    if (hov !== n.best) { hov = n.best; if (hov >= 0 && opts.onHover) opts.onHover(stars[hov].id); if (reduce) drawOver(0) }
    ocv.style.cursor = hov >= 0 || (onMoon && opts.onMoon) ? 'pointer' : 'crosshair';
  });
  ocv.addEventListener('pointerleave', () => { mouse = null; hov = -1; if (reduce) drawOver(0) });
  ocv.addEventListener('click', e => {
    const n = near(e);
    if (n.best >= 0) { opts.onStar && opts.onStar(stars[n.best].id); return }
    if (opts.onMoon && Math.hypot(n.x - W * .9, n.y - H * .12) < Math.min(W, H) * .07) { burst(W * .9, H * .12, 50, P.GOLD); opts.onMoon(); return }
    drops.push({ x: n.x, y: n.y, r: gold ? 130 : 90, s: (Math.random() < .5 ? 1 : -1) * (gold ? 3.2 : 2.6) });
    burst(n.x, n.y, gold ? 140 : 70, gold ? ['#ffd166', '#ffe9a0', '#fff6cf', '#ffffff'] : P.GOLD);
    opts.onPaint && opts.onPaint();
    if (reduce) { for (let i = 0; i < 40; i++) step(1); drawOver(0) }
  });
  const ro = new ResizeObserver(() => { const w = host.clientWidth, h = host.clientHeight; if (Math.abs(w - W) > 2 || Math.abs(h - H) > 60) setup() }); ro.observe(host);
  const io = new IntersectionObserver(es => { inView = es[0].isIntersecting; play() }); io.observe(host);
  document.addEventListener('visibilitychange', play);
  setup(); if (!reduce) frame(); else running = false;
  const redraw = () => { if (reduce) drawOver(0) };
  return {
    redraw: setup,
    lit(ids) { litIdx = ids.map(id => stars.findIndex(s => s.id === id)).filter(i => i >= 0); redraw() },
    hi(id) { ext = id == null ? -1 : stars.findIndex(s => s.id === id); redraw() },
    palette(name) { if (!PALS[name] || P === PALS[name]) return; P = PALS[name]; for (const p of parts) p.life = Math.random() * 30; if (reduce) { for (let i = 0; i < 220; i++) step(1.9); drawOver(0) } },
    shooting(on) { shoot = !!on; nextShot = performance.now() + 800 },
    gold(on) { gold = !!on },
    paletteName: () => Object.keys(PALS).find(k => PALS[k] === P)
  };
};
