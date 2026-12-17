/* "System window" portfolio: projects are scenarios you clear by using their demos.
   Used by /system/ (plain space background) and /mix/ (painted starry sky). */
{
const D = SA, { $, $$, esc, reduce, store } = SAR, mix = document.body.classList.contains('mix');
const CONST = {
  pitch: ['The Keeper of the Held-Out Set', 'is pleased you judged a shot the model never trained on.'],
  rag: ['The Librarian Who Cites Sources', 'approves of answers that show their sources.'],
  uke: ['The Koala Who Strums at Midnight', 'is humming along.'],
  rbac: ['The Gatekeeper of Ten Thrones', 'enjoyed watching you get blocked.'],
  yap: ['The Diarist of Unsent Letters', 'wants a Wrapped of their own.'],
  oops: ['The Miser Who Waits a Day', 'respects your restraint.']
};
const F = D.featured, idxOf = demo => F.findIndex(f => f.demo === demo);

document.body.insertAdjacentHTML('afterbegin', `
<div id="bg" aria-hidden="${mix ? 'false' : 'true'}"></div>
<header><div class="wrap">
  <a class="mark" href="#top">Shireen<span>.sys</span></a>
  <nav aria-label="Sections"><a href="#scenarios">Scenarios</a><a href="#side">Side quests</a><a href="#skills">Skills</a><a href="#log">Story log</a><a href="#achieve">Achievements</a><a href="#contract">Contract</a></nav>
  <div class="hud"><span class="pill coins" id="coins" aria-live="polite"><i class="coin"></i><b>0</b> coins</span><span class="pill cl" id="cleared">Cleared 0/6</span><button class="tbtn" type="button" id="tbtn">&gt;_</button></div>
</div></header>
<main id="top">
  <div class="wrap hero">
    <div class="win pop"><div class="wh">Character Information</div>
      <div class="kv" style="grid-template-columns:minmax(0,1fr)"><dd class="ok" id="status"></dd></div>
      <h1 id="name"></h1>
      <dl class="kv">
        <dt>Class</dt><dd>Python and machine-learning developer</dd>
        <dt>Location</dt><dd>${esc(D.location)} · works remotely</dd>
        <dt>Exclusive attributes</dt><dd class="attrs"><span>Ships it live: 5 apps online</span><span>Honest evaluator</span><span>Published at IEEE</span><span>Teaches what she builds</span></dd>
      </dl>
      <p class="ev" id="tagline"></p><p id="intro" style="color:var(--mute)"></p>
      <div class="stats" id="stats"></div>
    </div>
    <div class="win pop" style="animation-delay:.25s"><div class="wh">Main Scenario #1</div>
      <h3 style="font-size:26px;margin-bottom:10px">Find a developer who ships</h3>
      <dl class="kv">
        <dt>Category</dt><dd>Main</dd><dt>Difficulty</dt><dd>F</dd>
        <dt>Clear condition</dt><dd>Clear 3 sub-scenarios, then open the contract</dd>
        <dt>Time limit</dt><dd>None</dd><dt>Reward</dt><dd class="gold">A developer who ships</dd>
        <dt>Failure</dt><dd class="bad">Back to scrolling job boards</dd>
      </dl>
      <div class="bar"><i id="mainbar"></i></div><div class="dm-note" id="mainp" style="margin:0 0 14px">0 of 3 sub-scenarios cleared</div>
      <a class="sa-btn hot" href="#scenarios" id="accept">Accept scenario</a>
    </div>
  </div>

  <section id="scenarios"><div class="wrap">
    <h2 class="sh">Sub-scenarios</h2>
    <p class="lede">Six projects. Enter one, meet its clear condition by using the small demo inside, and collect the reward.</p>
    <div class="scen" id="scen"></div>
  </div></section>

  <section id="side" style="padding-top:0"><div class="wrap">
    <h2 class="sh">Side scenarios</h2>
    <p class="lede">Research, a take-home task, an honest miss and my first Python programs.</p>
    <div class="sa-filters" id="filters" role="group" aria-label="Filter side scenarios"></div>
    <div class="side" id="sidegrid"></div>
  </div></section>

  <section id="skills" style="padding-top:0"><div class="wrap"><div class="win"><div class="wh">Skill List</div>
    <p class="lede" style="margin:0">Lv. is the number of projects and roles that used the skill. Pick one to see where.</p>
    <div class="sa-skills" id="sk" role="group" aria-label="Skills"></div><div class="sa-proof" id="proof" aria-live="polite"></div>
  </div></div></section>

  <section id="log" style="padding-top:0"><div class="wrap"><div class="win"><div class="wh">Story Log: Previous Scenarios</div>
    <p class="lede" style="margin:0">School and university in Kashmir, research at IIT Jammu, ML for clients, a live platform and teaching in Telangana. Now freelancing.</p>
    <div id="jr"></div>
  </div></div></section>

  <section id="achieve" style="padding-top:0"><div class="wrap"><div class="win"><div class="wh">Achievements</div>
    <div class="dm-note" style="margin:0 0 6px">Publication · IEEE CISCT 2026</div><div id="pp"></div>
    <h3 style="margin-top:24px;font-size:20px">Certificates</h3><ul class="sa-certs" id="certs"></ul>
  </div></div></section>

  <section id="contract" style="padding-top:0"><div class="wrap"><div class="win" id="cwin"><div class="wh" id="ctitle">Hidden Scenario: Contact the Developer</div>
    <h2 class="sh">Need something built? I take freelance and contract work.</h2>
    <p class="lede" id="clocked">This scenario unlocks after 3 sub-scenarios. The email below works either way.</p>
    <div class="sa-offers" id="offers"></div><div class="sa-contact" id="contact"></div>
  </div></div></section>
</main>
<footer><div class="wrap"><span>© 2026 Shireen Ansari</span><span>Progress is saved in your browser · <button type="button" id="reset">reset scenario</button></span></div></footer>
<dialog class="win" id="dlg" aria-labelledby="dlgT"><button class="close" type="button" aria-label="Leave scenario">×</button><div class="wh" id="dlgT"></div><div id="dlgB"></div></dialog>
<div id="msgs" aria-live="polite"></div>`);

$('#status').textContent = D.status; $('#name').textContent = D.name; $('#tagline').textContent = D.tagline; $('#intro').textContent = D.intro;
$('#stats').innerHTML = D.figures.map(([n, t]) => `<div><b>${n}</b><span>${esc(t)}</span></div>`).join('');
$('#scen').innerHTML = F.map((f, i) => `<div class="win" data-i="${i}" id="${f.id}"><div class="wh">Sub-scenario #${i + 2}</div><h3>${esc(f.title)}</h3><div class="sub">${esc(f.short)}</div>
  <dl class="kv"><dt>Category</dt><dd>${esc(f.meta.split(' · ')[0])}</dd><dt>Type</dt><dd>${esc(f.type)}</dd><dt>Clear condition</dt><dd>${esc(f.quest)}</dd><dt>Reward</dt><dd class="gold">100 coins</dd></dl>
  <div class="foot"><span class="state">Not cleared</span><button class="sa-btn hot" type="button" data-open="${i}">Enter</button></div></div>`).join('');
$('#sidegrid').innerHTML = D.more.map(m => `<div class="win" data-c="${m.c.join(' ')}"><div class="wh">Side scenario</div>${SAR.moreCard(m)}</div>`).join('');
SAR.filters($('#filters'), () => $$('#sidegrid .win'));
SAR.skills($('#sk'), $('#proof'), { level: 1 }); SAR.journey($('#jr')); SAR.paper($('#pp')); SAR.certs($('#certs')); SAR.offers($('#offers')); SAR.contact($('#contact'));

/* ---------- system messages ---------- */
const box = $('#msgs');
function msg(text, kind, ms = 6500) {
  const el = document.createElement('div'); el.className = 'msg ' + (kind || ''); box.appendChild(el);
  while (box.children.length > (innerWidth < 600 ? 2 : 4)) box.firstElementChild.remove();
  if (reduce) el.textContent = text; else { let i = 0; const tick = () => { el.textContent = text.slice(0, ++i); if (i < text.length) setTimeout(tick, 12) }; tick() }
  setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 450) }, ms);
}
let actx = null;
function chime() { try { if (!actx) actx = new (window.AudioContext || window.webkitAudioContext)(); const t = actx.currentTime; [880, 1320].forEach((f, k) => { const o = actx.createOscillator(), g = actx.createGain(); o.type = 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0, t + k * .09); g.gain.linearRampToValueAtTime(.12, t + k * .09 + .01); g.gain.exponentialRampToValueAtTime(.001, t + k * .09 + .35); o.connect(g); g.connect(actx.destination); o.start(t + k * .09); o.stop(t + k * .09 + .4) }) } catch (e) {} }

/* ---------- progress ---------- */
let st = store.get('sa-sys', null); if (!st || !Array.isArray(st.c)) st = { c: [], coins: 0 };
function render(bump) {
  $('#coins b').textContent = st.coins; $('#cleared').textContent = `Cleared ${st.c.length}/6`;
  if (bump) { const p = $('#coins'); p.classList.remove('bump'); void p.offsetWidth; p.classList.add('bump') }
  F.forEach((f, i) => { const done = st.c.includes(f.demo), w = $(`#scen [data-i="${i}"]`); w.classList.toggle('cleared', done); const s = $('.state', w); s.textContent = done ? 'Cleared' : 'Not cleared'; s.classList.toggle('done', done) });
  const n = Math.min(3, st.c.length); $('#mainbar').style.width = (n / 3 * 100) + '%'; $('#mainp').textContent = n >= 3 ? 'Main scenario cleared. The contract is unlocked.' : `${n} of 3 sub-scenarios cleared`;
  const un = st.c.length >= 3; $('#cwin').classList.toggle('unlocked', un); $('#clocked').textContent = un ? 'Unlocked. You cleared the main scenario, so here is the reward: a developer who ships.' : 'This scenario unlocks after 3 sub-scenarios. The email below works either way.';
  if (bg && bg.lit) bg.lit(st.c.map(idxOf));
}
document.addEventListener('sa:quest', e => {
  const id = e.detail.id, i = idxOf(id); if (i < 0 || st.c.includes(id)) return;
  st.c.push(id); st.coins += 100; store.set('sa-sys', st); chime();
  const qb = dlg.open && $('.quest', dlg); if (qb && !$('.state', qb)) qb.insertAdjacentHTML('beforeend', ' <span class="state done">Cleared · +100 coins</span>');
  msg(`[Sub-scenario #${i + 2} "${F[i].title}" cleared!]`, 'g'); setTimeout(() => msg('[Reward: 100 coins]', 'g'), 700);
  setTimeout(() => msg(`[The constellation "${CONST[id][0]}" ${CONST[id][1]}]`, 'c'), 1500);
  setTimeout(() => msg(`[The constellation "${CONST[id][0]}" has sponsored 100 coins.]`, 'c'), 2500);
  if (st.c.length === 3) setTimeout(() => { msg('[Main Scenario #1 cleared!]', 'g', 8000); msg('[Hidden scenario unlocked: Contact the Developer]', 'c', 9000) }, 3400);
  if (st.c.length === 6) setTimeout(() => msg('[Every sub-scenario is cleared. The constellations are applauding.]', 'c', 9000), 4300);
  render(true);
});
$('#reset').addEventListener('click', () => { st = { c: [], coins: 0 }; store.set('sa-sys', st); $$('[data-done]').forEach(d => delete d.dataset.done); render(); msg('[The scenario has been reset.]') });

/* ---------- scenario dialog ---------- */
const dlg = $('#dlg'), demoEls = {};
function openScen(i) {
  const f = F[i]; if (!f) return;
  $('#dlgT').textContent = `Sub-scenario #${i + 2}: ${f.title}`;
  const done = st.c.includes(f.demo);
  $('#dlgB').innerHTML = `<div class="quest"><b>Clear condition:</b> ${esc(f.quest)} <span class="gold">· Reward 100 coins</span> ${done ? '<span class="state done">Cleared</span>' : ''}</div><div class="grid2"><div>${SAR.featuredBody(f, { title: 1 })}</div><div class="demo" id="dslot"></div></div>`;
  if (!demoEls[f.demo]) { const d = document.createElement('div'); SADemos[f.demo](d); demoEls[f.demo] = d; if (done) d.dataset.done = 1 }
  $('#dslot').appendChild(demoEls[f.demo]);
  if (!dlg.open) dlg.showModal(); dlg.appendChild(box); dlg.scrollTop = 0;
  msg(`[You have entered Sub-scenario #${i + 2}.]`);
}
const closeDlg = () => { Object.values(demoEls).forEach(d => d.stopLoop && d.stopLoop()); dlg.close() };
$('.close', dlg).addEventListener('click', closeDlg);
dlg.addEventListener('click', e => { if (e.target === dlg) closeDlg() });
dlg.addEventListener('close', () => { Object.values(demoEls).forEach(d => d.stopLoop && d.stopLoop()); document.body.appendChild(box) });
$('#scen').addEventListener('click', e => { const b = e.target.closest('[data-open]'); if (b) openScen(+b.dataset.open) });
document.addEventListener('click', e => { const a = e.target.closest('.sa-proof a'); if (!a) return; const i = F.findIndex(f => '#' + f.id === a.getAttribute('href')); if (i >= 0) { e.preventDefault(); openScen(i) } });
$('#accept').addEventListener('click', () => msg('[You have accepted Main Scenario #1.]'));

/* ---------- background ---------- */
let bg = null;
if (mix) {
  const P = [[.14, .12], [.3, .26], [.46, .1], [.6, .24], [.76, .14], [.88, .32]];
  SAStarry($('#bg'), { stars: F.map((f, i) => ({ n: f.title, id: f.id, x: P[i][0], y: P[i][1] })), scenery: false, onStar: id => openScen(F.findIndex(f => f.id === id)), label: 'A swirling painted night sky. Six stars are projects; click one to enter its scenario.' });
} else bg = space($('#bg'));
function space(host) {
  const cv = document.createElement('canvas'); cv.style.cssText = 'width:100%;height:100%;display:block'; host.appendChild(cv); const c = cv.getContext('2d');
  let W, H, stars = [], cons = [], lit = [];
  const size = () => { const d = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W * d; cv.height = H * d; c.setTransform(d, 0, 0, d, 0, 0);
    stars = Array.from({ length: Math.round(W * H / 1800) }, () => ({ x: Math.random() * W, y: Math.random() * H, s: Math.random() * 1.4 + .3, p: Math.random() * 6.3, v: .5 + Math.random() * 1.5 }));
    const C = [[.12, .2], [.85, .18], [.1, .72], [.9, .7], [.5, .1], [.55, .88]];
    cons = C.map(([cx, cy], k) => Array.from({ length: 5 }, (_, j) => ({ x: (cx + Math.cos(j * 1.3 + k) * .06 * (1 + j * .3)) * W, y: (cy + Math.sin(j * 1.7 + k) * .07) * H }))) };
  const draw = t => {
    c.fillStyle = '#070b18'; c.fillRect(0, 0, W, H);
    const g = c.createRadialGradient(W * .7, H * .2, 0, W * .7, H * .2, W * .7); g.addColorStop(0, 'rgba(70,90,200,.16)'); g.addColorStop(1, 'rgba(70,90,200,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    for (const s of stars) { c.fillStyle = `rgba(220,235,255,${(.3 + .4 * Math.sin(t * .001 * s.v + s.p)).toFixed(3)})`; c.fillRect(s.x, s.y, s.s, s.s) }
    cons.forEach((pts, k) => { const on = lit.includes(k); c.strokeStyle = on ? 'rgba(255,215,106,.55)' : 'rgba(124,196,255,.13)'; c.lineWidth = on ? 1.6 : 1; c.beginPath(); pts.forEach((p, j) => j ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y)); c.stroke();
      pts.forEach(p => { c.fillStyle = on ? '#ffe9a6' : 'rgba(180,215,255,.6)'; c.beginPath(); c.arc(p.x, p.y, on ? 2.6 : 1.8, 0, 7); c.fill() }) });
  };
  size(); addEventListener('resize', size);
  let last = 0; const loop = t => { requestAnimationFrame(loop); if (t - last < 50) return; last = t; draw(t) };
  if (reduce) draw(0); else requestAnimationFrame(loop);
  return { lit: l => { lit = l; if (reduce) draw(0) } };
}

/* ---------- intro & ambient messages ---------- */
render();
setTimeout(() => msg('[A new visitor has entered the scenario.]'), 400);
setTimeout(() => msg('[Main Scenario #1 has begun.]'), 1500);
setTimeout(() => msg('[Several constellations are watching you.]', 'c'), 2600);
const AMB = { skills: ['[The constellation "The Librarian Who Cites Sources" checks that every skill has a source.]', 'c'], log: ['[Story log opened. Reading previous scenarios.]'], achieve: ['[The constellation "The Keeper of the Held-Out Set" respects a peer-reviewed paper.]', 'c'], contract: ['[You found the most important window.]', 'g'] };
const amb = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting && AMB[e.target.id]) { msg(...AMB[e.target.id]); delete AMB[e.target.id]; amb.unobserve(e.target) } }), { threshold: .35 });
Object.keys(AMB).forEach(id => amb.observe(document.getElementById(id)));

const term = SAR.terminal({ prompt: 'system@scenario: ~', greet: '[System] Terminal access granted. Type "help".', open: id => { const i = F.findIndex(f => f.id === id); i >= 0 ? openScen(i) : SAR.go(id) } });
$('#tbtn').addEventListener('click', term.toggle);
}
