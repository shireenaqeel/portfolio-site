/* "System window" portfolio: projects are scenarios you clear by using their demos.
   /system/ uses a plain space background; /mix/ (body.mix) paints a live starry sky and adds
   an opening cinematic, a constellation that draws itself as you clear scenarios, and a Star Shop. */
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
const SHOP = [
  { id: 'shoot', name: 'Shooting stars', price: 100, desc: 'Stars streak across the sky every few seconds.', toggle: 1 },
  { id: 'gold', name: 'Golden brush', price: 150, desc: 'Click the sky for big gold swirls, and leave a gold trail as you move.', toggle: 1 },
  { id: 'dawn', name: 'Dawn sky', price: 200, desc: 'Repaints the whole sky in dawn colours, one stroke at a time.', pal: 1 },
  { id: 'aurora', name: 'Aurora sky', price: 200, desc: 'Repaints the sky in aurora greens and violets.', pal: 1 },
  { id: 'f1', name: 'Fun fact', price: 30, desc: 'A true thing about Shireen.', fact: 'In Class 10 she scored 99.2% and ranked 3rd in the J&K state ranking.' },
  { id: 'f2', name: 'Fun fact', price: 30, desc: 'A true thing about Shireen.', fact: 'Her first Python programs were a quiz, Mad Libs and rock-paper-scissors. They are still on her GitHub.' },
  { id: 'f3', name: 'Fun fact', price: 30, desc: 'A true thing about Shireen.', fact: 'She built Ukoala in 17 planned phases, from a chord library to hosting, and finished every one.' },
  { id: 'f4', name: 'Fun fact', price: 30, desc: 'A true thing about Shireen.', fact: 'When her sales forecast could not beat a naive baseline, she wrote that in the app instead of hiding it.' }
];
const F = D.featured, idxOf = demo => F.findIndex(f => f.demo === demo);

document.body.insertAdjacentHTML('afterbegin', `
<div id="bg" aria-hidden="${mix ? 'false' : 'true'}"></div>
<header><div class="wrap">
  <a class="mark" href="#top">Shireen<span>.sys</span></a>
  <nav aria-label="Sections"><a href="#scenarios">Scenarios</a>${mix ? '<a href="#shop">Star Shop</a>' : ''}<a href="#side">Side quests</a><a href="#skills">Skills</a><a href="#log">Story log</a><a href="#achieve">Achievements</a><a href="#contract">Contract</a></nav>
  <div class="hud"><a class="pill coins" id="coins" href="${mix ? '#shop' : '#scenarios'}" aria-live="polite" title="${mix ? 'Spend coins in the Star Shop' : 'Coins from cleared scenarios'}"><i class="coin"></i><b>0</b> coins</a><span class="pill cl" id="cleared">Cleared 0/6</span><button class="pill chanb" type="button" id="chanb" aria-expanded="false" aria-controls="chan" title="Constellation channel: every message so far">✦<span class="sr">Constellation channel</span><b hidden>0</b></button><button class="pill snd" type="button" id="snd" aria-pressed="true" aria-label="Sound">♪</button><button class="tbtn" type="button" id="tbtn" aria-label="Open terminal">&gt;_</button></div>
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
        <dt>Sponsor</dt><dd><a href="#contract">None yet. Be the first.</a></dd>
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
      ${mix ? '<p class="dm-note">Each scenario you clear lights its star in the sky and joins your constellation.</p>' : ''}
    </div>
  </div>

  <section id="scenarios"><div class="wrap">
    <h2 class="sh">Sub-scenarios</h2>
    <p class="lede">Six projects. Enter one, meet its clear condition by using the small demo inside, and collect the reward.</p>
    <div class="scen" id="scen"></div>
  </div></section>

  ${mix ? `<section id="shop" style="padding-top:0"><div class="wrap"><div class="win"><div class="wh">Star Shop</div>
    <div class="shophead"><p class="lede" style="margin:0">Spend coins from cleared scenarios and hidden finds. The sky changes as you buy. Contact details are always free.</p><span class="pill coins"><i class="coin"></i><b id="shopcoins">0</b> coins</span></div>
    <div class="shop" id="shopgrid"></div>
  </div></div></section>` : ''}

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
<footer><div class="wrap"><span>© 2026 Shireen Ansari</span><span>Progress is saved in your browser · <button type="button" id="reset">reset everything</button></span></div></footer>
<dialog class="win" id="dlg" aria-labelledby="dlgT"><button class="close" type="button" aria-label="Leave scenario">×</button><div class="wh" id="dlgT"></div><div id="dlgB"></div></dialog>
<div id="msgs" aria-live="polite"></div>
<aside class="win" id="chan" hidden aria-label="Constellation channel"><button class="x" type="button" aria-label="Close channel">×</button><div class="wh">Constellation Channel</div><p class="dm-note">Every system and constellation message from this visit, newest first.</p><ol id="chanl"></ol></aside>`);

$('#status').textContent = D.status; $('#name').textContent = D.name; $('#tagline').textContent = D.tagline; $('#intro').textContent = D.intro;
$('#stats').innerHTML = D.figures.map(([n, t]) => `<div><b>${n}</b><span>${esc(t)}</span></div>`).join('');
$('#scen').innerHTML = F.map((f, i) => `<div class="win" data-i="${i}" id="${f.id}"><div class="wh">Sub-scenario #${i + 2}</div><h3>${esc(f.title)}</h3><div class="sub">${esc(f.short)}</div>
  <dl class="kv"><dt>Category</dt><dd>${esc(f.meta.split(' · ')[0])}</dd><dt>Type</dt><dd>${esc(f.type)}</dd><dt>Clear condition</dt><dd>${esc(f.quest)}</dd><dt>Reward</dt><dd class="gold">100 coins</dd></dl>
  <div class="foot"><span class="state">Not cleared</span><button class="sa-btn hot" type="button" data-open="${i}">Enter</button></div></div>`).join('');
$('#sidegrid').innerHTML = D.more.map(m => `<div class="win" data-c="${m.c.join(' ')}"><div class="wh">Side scenario</div>${SAR.moreCard(m)}</div>`).join('');
SAR.filters($('#filters'), () => $$('#sidegrid .win'));
SAR.skills($('#sk'), $('#proof'), { level: 1 }); SAR.journey($('#jr')); SAR.paper($('#pp')); SAR.certs($('#certs')); SAR.offers($('#offers')); SAR.contact($('#contact'));

/* ---------- state ---------- */
const fresh = () => ({ c: [], coins: 0, owned: [], pal: 'night', on: {}, f: {}, snd: true });
let st = Object.assign(fresh(), store.get('sa-sys', {}) || {}); if (!Array.isArray(st.c)) st = fresh();
const save = () => store.set('sa-sys', st);

/* ---------- system messages & sound ---------- */
const box = $('#msgs'), chan = $('#chan'), chanb = $('#chanb'), chanl = $('#chanl');
let unread = 0;
function logMsg(text, kind) {
  const li = document.createElement('li'); li.className = kind || ''; const d = new Date();
  li.innerHTML = `<time>${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}</time>`; li.append(text); chanl.prepend(li);
  while (chanl.children.length > 80) chanl.lastElementChild.remove();
  if (chan.hidden) { unread++; const b = $('b', chanb); b.textContent = unread > 99 ? '99+' : unread; b.hidden = false }
}
const setChan = open => { chan.hidden = !open; chanb.setAttribute('aria-expanded', open); if (open) { unread = 0; $('b', chanb).hidden = true } };
chanb.addEventListener('click', () => setChan(chan.hidden)); $('.x', chan).addEventListener('click', () => setChan(false));
addEventListener('keydown', e => { if (e.key === 'Escape' && !chan.hidden) setChan(false) });
function msg(text, kind, ms = 6500) {
  logMsg(text, kind); const el = document.createElement('div'); el.className = 'msg ' + (kind || ''); box.appendChild(el);
  while (box.children.length > (innerWidth < 600 || box.parentNode.tagName === 'DIALOG' ? 2 : 4)) box.firstElementChild.remove();
  if (reduce) el.textContent = text; else { let i = 0; const tick = () => { el.textContent = text.slice(0, ++i); if (i < text.length) setTimeout(tick, 12) }; tick() }
  setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 450) }, ms);
}
let actx = null;
function tone(freqs, gap = .09, vol = .12) { if (!st.snd) return; try { if (!actx) actx = new (window.AudioContext || window.webkitAudioContext)(); const t = actx.currentTime; freqs.forEach((f, k) => { const o = actx.createOscillator(), g = actx.createGain(); o.type = 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0, t + k * gap); g.gain.linearRampToValueAtTime(vol, t + k * gap + .01); g.gain.exponentialRampToValueAtTime(.001, t + k * gap + .35); o.connect(g); g.connect(actx.destination); o.start(t + k * gap); o.stop(t + k * gap + .4) }) } catch (e) {} }
const chime = () => tone([880, 1320]), coinSnd = () => tone([1568, 2093], .06, .08), buySnd = () => tone([660, 880, 1100], .07, .1);
const sndBtn = $('#snd');
const drawSnd = () => { sndBtn.textContent = st.snd ? '♪' : '♪̸'; sndBtn.setAttribute('aria-pressed', st.snd); sndBtn.title = st.snd ? 'Sound is on' : 'Sound is off' };
sndBtn.addEventListener('click', () => { st.snd = !st.snd; save(); drawSnd(); if (st.snd) coinSnd() });

/* ---------- coins & progress ---------- */
let sky = null, space = null;
function earn(n, why, flag) {
  if (flag) { if (st.f[flag]) return; st.f[flag] = 1 }
  st.coins += n; save(); render(true); coinSnd(); msg(`${why} [+${n} coins]`, 'g');
}
function render(bump) {
  $('#coins b').textContent = st.coins; $('#cleared').textContent = `Cleared ${st.c.length}/6`;
  if (bump) { const p = $('#coins'); p.classList.remove('bump'); void p.offsetWidth; p.classList.add('bump') }
  F.forEach((f, i) => { const done = st.c.includes(f.demo), w = $(`#scen [data-i="${i}"]`); w.classList.toggle('cleared', done); const s = $('.state', w); s.textContent = done ? 'Cleared' : 'Not cleared'; s.classList.toggle('done', done) });
  const n = Math.min(3, st.c.length); $('#mainbar').style.width = (n / 3 * 100) + '%'; $('#mainp').textContent = n >= 3 ? 'Main scenario cleared. The contract is unlocked.' : `${n} of 3 sub-scenarios cleared`;
  const un = st.c.length >= 3; $('#cwin').classList.toggle('unlocked', un); $('#clocked').textContent = un ? 'Unlocked. You cleared the main scenario, so here is the reward: a developer who ships.' : 'This scenario unlocks after 3 sub-scenarios. The email below works either way.';
  if (sky) sky.lit(st.c.map(d => F[idxOf(d)].id));
  if (space) space.lit(st.c.map(idxOf));
  if (mix) drawShop();
}
document.addEventListener('sa:quest', e => {
  const id = e.detail.id, i = idxOf(id); if (i < 0 || st.c.includes(id)) return;
  st.c.push(id); st.coins += 100; save(); chime();
  const qb = dlg.open && $('.quest', dlg); if (qb && !$('.state', qb)) qb.insertAdjacentHTML('beforeend', ' <span class="state done">Cleared · +100 coins</span>');
  msg(`[Sub-scenario #${i + 2} "${F[i].title}" cleared!]`, 'g'); setTimeout(() => msg('[Reward: 100 coins]', 'g'), 700);
  if (mix) setTimeout(() => msg(`[A star has joined your constellation. ${st.c.length} of 6 lit.]`), 1100);
  setTimeout(() => msg(`[The constellation "${CONST[id][0]}" ${CONST[id][1]}]`, 'c'), 1600);
  if (st.c.length === 3) setTimeout(() => { msg('[Main Scenario #1 cleared!]', 'g', 8000); msg('[Hidden scenario unlocked: Contact the Developer]', 'c', 9000) }, 3000);
  if (st.c.length === 6) setTimeout(() => msg('[Every sub-scenario is cleared. The constellations are applauding.]', 'c', 9000), 4200);
  const after = { 1: () => say('teacher', 'gives you a gold star for your first clear.'), 2: () => sys('[Constellations are placing bets on whether you will clear the main scenario.]'), 3: () => say('moon', 'saw that. It is very proud of you.'), 4: () => say('miser', 'is starting to worry about how many coins you have.'), 5: () => say('diarist', 'notes that only one scenario is left.'), 6: () => say('moon', 'says: now go and send the email.') }[st.c.length];
  if (after) setTimeout(after, 5400);
  render(true);
});
$('#reset').addEventListener('click', () => { const snd = st.snd; st = fresh(); st.snd = snd; save(); $$('[data-done]').forEach(d => delete d.dataset.done); applyShop(); render(); msg('[The scenario has been reset.]'); sys('[Some constellations are confused. Did you not already do all this?]') });

/* ---------- Star Shop (mix) ---------- */
function applyShop() {
  if (!sky) return;
  sky.palette(st.owned.includes(st.pal) || st.pal === 'night' ? st.pal : 'night');
  sky.shooting(st.owned.includes('shoot') && st.on.shoot !== false);
  sky.gold(st.owned.includes('gold') && st.on.gold !== false);
}
function drawShop() {
  $('#shopcoins').textContent = st.coins;
  const pals = [['night', 'Night'], ...SHOP.filter(s => s.pal && st.owned.includes(s.id)).map(s => [s.id, s.name.replace(' sky', '')])];
  $('#shopgrid').innerHTML = SHOP.map(s => {
    const own = st.owned.includes(s.id), need = s.price - st.coins;
    let act;
    if (!own) act = `<button class="sa-btn ${need > 0 ? '' : 'hot'}" type="button" data-buy="${s.id}" ${need > 0 ? 'disabled' : ''}>${need > 0 ? `Need ${need} more` : `Buy · ${s.price}`}</button>`;
    else if (s.toggle) { const on = st.on[s.id] !== false; act = `<button class="sa-btn ${on ? 'hot' : ''}" type="button" data-tog="${s.id}" aria-pressed="${on}">${on ? 'On' : 'Off'}</button>` }
    else if (s.pal) act = `<button class="sa-btn ${st.pal === s.id ? 'hot' : ''}" type="button" data-pal="${s.id}">${st.pal === s.id ? 'In the sky' : 'Paint it'}</button>`;
    else act = '';
    return `<div class="item${own ? ' own' : ''}"><div class="ih"><b>${esc(s.name)}</b><span class="price"><i class="coin"></i>${s.price}</span></div><p>${own && s.fact ? `<span class="fact">${esc(s.fact)}</span>` : esc(s.desc)}</p>${act}</div>`;
  }).join('') + (pals.length > 1 ? `<div class="item"><div class="ih"><b>Sky colours you own</b></div><p>Switch back any time.</p><div class="row">${pals.map(([k, v]) => `<button class="sa-btn ${st.pal === k ? 'hot' : ''}" type="button" data-pal="${k}">${v}</button>`).join('')}</div></div>` : '');
}
if (mix) $('#shopgrid').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.buy) {
    const s = SHOP.find(x => x.id === b.dataset.buy); if (!s || st.owned.includes(s.id) || st.coins < s.price) return;
    st.coins -= s.price; st.owned.push(s.id); if (s.pal) st.pal = s.id; save(); buySnd();
    msg(`[You bought "${s.name}".]`, 'g');
    if (s.fact) setTimeout(() => msg(`[Fun fact] ${s.fact}`, 'c', 9000), 500);
    if (s.pal) setTimeout(() => msg('[The sky is being repainted.]'), 500);
    const r = { shoot: ['painter', 'adds more stars than strictly necessary.'], gold: ['painter', 'is a little jealous of your brush.'], dawn: ['moon', 'is not sure about this. It prefers the night.'], aurora: ['painter', 'has never seen these colours before and is taking notes.'] }[s.id] || ['diarist', 'is copying that fact into its diary.'];
    setTimeout(() => say(...r), 1300); setTimeout(() => say('miser', pick(['winces at your spending.', 'counts what you have left.', 'says it would have waited a day.'])), 2200);
    applyShop(); render(true);
  } else if (b.dataset.tog) { const k = b.dataset.tog; st.on[k] = st.on[k] === false; save(); applyShop(); drawShop(); if (st.on[k] === false) say('painter', k === 'gold' ? 'takes the golden brush back, sulking.' : 'sulks. It liked the shooting stars.') }
  else if (b.dataset.pal) { st.pal = b.dataset.pal; save(); applyShop(); drawShop(); msg('[The sky is being repainted.]'); if (st.pal === 'night') say('moon', 'is relieved to see the night again.') }
});

/* ---------- scenario dialog ---------- */
const dlg = $('#dlg'), demoEls = {}; let curDemo = null, keepY = 0, opener = null;
/* Freeze the page behind an open scenario. Pinning the body (not just hiding overflow) also stops iPhone Safari from scrolling it. */
function lockPage() {
  keepY = scrollY; document.documentElement.classList.add('locked');
  Object.assign(document.body.style, { position: 'fixed', top: -keepY + 'px', left: '0', right: '0', width: '100%' });
}
function unlockPage() {
  document.documentElement.classList.remove('locked');
  Object.assign(document.body.style, { position: '', top: '', left: '', right: '', width: '' });
  scrollTo({ top: keepY, behavior: 'instant' });
}
function openScen(i) {
  const f = F[i]; if (!f) return;
  $('#dlgT').textContent = `Sub-scenario #${i + 2}: ${f.title}`;
  const done = st.c.includes(f.demo);
  $('#dlgB').innerHTML = `<div class="quest"><b>Clear condition:</b> ${esc(f.quest)} <span class="gold">· Reward 100 coins</span> ${done ? '<span class="state done">Cleared</span>' : ''}</div><div class="grid2"><div>${SAR.featuredBody(f, { title: 1 })}</div><div class="demo" id="dslot"></div></div>`;
  if (!demoEls[f.demo]) { const d = document.createElement('div'); SADemos[f.demo](d); demoEls[f.demo] = d; if (done) d.dataset.done = 1 }
  $('#dslot').appendChild(demoEls[f.demo]);
  if (!dlg.open) { opener = document.activeElement; lockPage(); dlg.showModal() }
  dlg.appendChild(box); dlg.scrollTop = 0;
  msg(`[You have entered Sub-scenario #${i + 2}.]`); curDemo = f.demo;
  setTimeout(() => dlg.open && curDemo === f.demo && say(PK[f.demo], done ? pick(['is happy to see you again.', 'waves. You already cleared this one.']) : ENTER[f.demo]), 900);
}
const closeDlg = () => dlg.close();
$('.close', dlg).addEventListener('click', closeDlg);
dlg.addEventListener('click', e => { if (e.target === dlg) closeDlg() });
dlg.addEventListener('close', () => { Object.values(demoEls).forEach(d => d.stopLoop && d.stopLoop()); document.body.appendChild(box);
  unlockPage(); if (opener && opener.focus && opener !== document.body) opener.focus({ preventScroll: true }); if (curDemo && !st.c.includes(curDemo)) say(PK[curDemo], pick(['looks disappointed. The clear condition is still waiting.', 'sighs. You left before the demo.', 'expected you to try the demo.'])); curDemo = null });
$('#scen').addEventListener('click', e => { const b = e.target.closest('[data-open]'); if (b) openScen(+b.dataset.open) });
document.addEventListener('click', e => { const a = e.target.closest('.sa-proof a'); if (!a) return; const i = F.findIndex(f => '#' + f.id === a.getAttribute('href')); if (i >= 0) { e.preventDefault(); openScen(i) } });
$('#accept').addEventListener('click', () => msg('[You have accepted Main Scenario #1.]'));

/* ---------- background ---------- */
if (mix) {
  const P = [[.14, .12], [.3, .26], [.46, .1], [.6, .24], [.76, .14], [.88, .32]];
  sky = SAStarry($('#bg'), { stars: F.map((f, i) => ({ n: f.title, id: f.id, x: P[i][0], y: P[i][1] })), scenery: false,
    onStar: id => openScen(F.findIndex(f => f.id === id)),
    onPaint: () => { earn(20, '[Hidden feature found: you can paint the sky.]', 'paint'); painted() },
    onHover: id => hoverProject(F.find(f => f.id === id).demo), onMoon: () => moonPoke(), onShoot: () => shot(),
    label: 'A swirling painted night sky. Six stars are projects; click one to enter its scenario, or click the dark to paint a swirl.' });
  $$('#scen .win').forEach(w => { const id = w.id; w.addEventListener('pointerenter', () => sky.hi(id)); w.addEventListener('pointerleave', () => sky.hi(null)); w.addEventListener('focusin', () => sky.hi(id)); w.addEventListener('focusout', () => sky.hi(null)) });
  applyShop();
} else space = spaceBg($('#bg'));
function spaceBg(host) {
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
  let last = 0; const loop = t => { requestAnimationFrame(loop); if (document.hidden || t - last < 50) return; last = t; draw(t) };
  if (reduce) draw(0); else requestAnimationFrame(loop);
  return { lit: l => { lit = l; if (reduce) draw(0) } };
}

/* ---------- intro: cinematic once per visit in mix, corner messages otherwise ---------- */
drawSnd(); render();
const corner = () => { setTimeout(() => msg('[A new visitor has entered the scenario.]'), 400); setTimeout(() => msg('[Main Scenario #1 has begun.]'), 1500); setTimeout(() => msg('[Several constellations are watching you.]', 'c'), 2600) };
let seen = false; try { seen = sessionStorage.getItem('sa-intro') === '1'; sessionStorage.setItem('sa-intro', '1') } catch (e) {}
if (mix && !reduce && !seen) {
  document.body.insertAdjacentHTML('beforeend', '<div id="opening" role="status"><div class="lines"></div><button type="button" class="skip">Skip</button></div>');
  const ov = $("#opening"), lines = $('.lines', ov), L = ['[A new visitor has entered the scenario.]', '[Main Scenario #1 has begun.]', '[Several constellations are watching you.]'];
  let done = false, timers = [];
  const end = () => { if (done) return; done = true; timers.forEach(clearTimeout); ov.classList.add('gone'); setTimeout(() => ov.remove(), 900); removeEventListener('keydown', end) };
  L.forEach((t, k) => timers.push(setTimeout(() => { const d = document.createElement('div'); d.className = k === 2 ? 'c' : ''; lines.appendChild(d); let i = 0; const tick = () => { d.textContent = t.slice(0, ++i); if (i < t.length) setTimeout(tick, 22) }; tick() }, 250 + k * 1050)));
  timers.push(setTimeout(end, 3900));
  ov.addEventListener('click', end); addEventListener('keydown', end);
} else corner();

/* ---------- the constellations talk ---------- */
const NAMES = {
  keeper: 'The Keeper of the Held-Out Set', lib: 'The Librarian Who Cites Sources', koala: 'The Koala Who Strums at Midnight',
  gate: 'The Gatekeeper of Ten Thrones', diarist: 'The Diarist of Unsent Letters', miser: 'The Miser Who Waits a Day',
  painter: 'The Painter of the Swirling Sky', moon: 'The Moon Over Dal Lake', teacher: 'The Teacher Who Explains It Twice', archivist: 'The Archivist of First Programs'
};
const PK = { pitch: 'keeper', rag: 'lib', uke: 'koala', rbac: 'gate', yap: 'diarist', oops: 'miser' };
const HOVER = { pitch: 'leans in. It wants to know whether the model saw this data before.', rag: 'is checking that this one cites its sources.', uke: 'tunes a tiny ukulele, just in case.', rbac: 'stands a little straighter.', yap: 'is writing something down about you.', oops: 'clutches its coin purse.' };
const ENTER = { pitch: 'reminds you to judge the shot, not the scoreline.', rag: 'whispers: ask something the page can actually answer.', uke: 'hopes you strum with feeling.', rbac: 'dares you to promote yourself.', yap: 'is a little embarrassed about its own Wrapped.', oops: 'says: put it in jail and wait a day.' };
function pick(a) { return a[Math.floor(Math.random() * a.length)] }
const queue = []; let busy = false, lastSaid = 0;
function pump() { if (busy || !queue.length) return; busy = true; msg(...queue.shift()); lastSaid = Date.now(); setTimeout(() => { busy = false; pump() }, 1500) }
function sys(text, kind = 'c') { queue.push([text, kind]); if (queue.length > 4) queue.shift(); pump() }
function say(k, text) { sys(`[The constellation "${NAMES[k]}" ${text}]`) }
const said = new Set(); const first = (key, fn) => { if (!said.has(key)) { said.add(key); fn() } };
let sponsored = 0;
function sponsor(k, n) { if (sponsored + n > 200) return; sponsored += n; setTimeout(() => { st.coins += n; save(); render(true); coinSnd(); msg(`[The constellation "${NAMES[k]}" has sponsored ${n} coins.]`, 'g') }, 2600) }

// projects: hover a card (or its star) for a moment
function hoverProject(demo) { first('h-' + demo, () => say(PK[demo], HOVER[demo])) }
$$('#scen .win').forEach(w => { let t; w.addEventListener('pointerenter', () => { t = setTimeout(() => hoverProject(F[+w.dataset.i].demo), 700) }); w.addEventListener('pointerleave', () => clearTimeout(t)) });

// the sky (mix only)
let paints = 0, pokes = 0, shots = 0;
function painted() {
  paints++;
  if (paints === 3) say('painter', 'is watching your brushwork.');
  if (paints === 8) { say('painter', 'thinks you have talent.'); sponsor('painter', 20) }
  if (paints === 20) say('painter', 'asks you to leave some sky for the stars.');
  if (paints === 40) sys('[The sky is mostly yours now.]');
}
function moonPoke() {
  pokes++;
  if (pokes === 1) { say('moon', 'blushes.'); sponsor('moon', 15); return }
  if (Date.now() - lastSaid < 2500) return;
  const L = [['moon', 'says the moon over the lake back home is brighter.'], ['moon', 'is shy. Please stop poking it.'], ['painter', 'says the moon was the hardest part to paint.'], ['koala', 'thinks the moon looks like a ukulele pick.'], ['moon', 'has gone a little more golden.']];
  say(...L[(pokes - 2) % L.length]);
}
function shot() { if (shots >= 5 || Math.random() > .4 || Date.now() - lastSaid < 4000) return; shots++; say(pick(Object.keys(NAMES)), pick(['threw a shooting star across the sky.', 'says: make a wish.', 'is showing off.'])) }

// sections, and the bottom of the page
const SEC = {
  scenarios: () => sys('[Six constellations are each watching a different window.]'),
  shop: () => say('miser', 'is nervous about this window.'),
  side: () => say('archivist', 'is proud of these smaller scenarios.'),
  skills: () => say('lib', 'checks that every skill has a source.'),
  log: () => say('moon', 'remembers Kashmir.'),
  achieve: () => say('keeper', 'respects a peer-reviewed paper.'),
  contract: () => { sys('[You found the most important window.]', 'g'); say('teacher', 'says: just send the email.') }
};
const PAY = ['skills', 'log', 'achieve', 'contract'];
const secObs = new IntersectionObserver(es => es.forEach(e => {
  const id = e.target.id; if (!e.isIntersecting || !SEC[id]) return;
  SEC[id](); delete SEC[id]; secObs.unobserve(e.target);
  if (PAY.includes(id)) setTimeout(() => earn(10, `[Explored: ${id === 'log' ? 'story log' : id}.]`, 'sec-' + id), 1200);
}), { threshold: .3 });
Object.keys(SEC).forEach(id => { const el = document.getElementById(id); if (el) secObs.observe(el) });
const footObs = new IntersectionObserver(es => { if (es[0].isIntersecting) { footObs.disconnect(); say('archivist', 'notes that you read all the way to the end. Rare.'); sponsor('archivist', 15) } });
footObs.observe($('footer'));

// clicks: code, live apps, email, filters, skills, frantic clicking
let clicks = [], calmUntil = 0;
document.addEventListener('click', e => {
  const now = Date.now(); clicks = clicks.filter(t => now - t < 1500); clicks.push(now);
  if (clicks.length >= 7 && now > calmUntil) { calmUntil = now + 25000; clicks = []; say(...pick([['gate', 'asks you to click more slowly. The thrones are shaking.'], ['miser', 'says patience is cheaper.'], ['koala', 'dropped its ukulele.']])) }
  const a = e.target.closest('a'), b = e.target.closest('button');
  if (a) {
    const h = a.getAttribute('href') || '';
    if (h.startsWith('mailto:')) contactCheer();
    else if (/python-practice/.test(h)) first('pp', () => say('archivist', 'says everyone starts with rock-paper-scissors.'));
    if (/github\.com/.test(h)) first('code', () => { say('lib', 'approves of reading the source code.'); sponsor('lib', 10) });
    else if (/^https?:/.test(h) && !/linkedin|ieee|doi/.test(h)) first('live', () => say('keeper', 'is impressed that it is still online.'));
    else if (/linkedin/.test(h)) first('li', () => say('diarist', 'wonders what you will write to her.'));
    else if (/ieee|doi/.test(h)) first('paper', () => say('keeper', 'insists you read the evaluation section first.'));
  }
  if (b && b.matches('[data-copy]')) contactCheer();
  if (b && b.closest('#filters')) first('filter', () => say('archivist', 'is sorting the archive with you.'));
  if (b && b.closest('#sk')) {
    const t = b.textContent;
    const r = /teach|explain/i.test(t) ? ['sk-t', 'teacher', 'is beaming.']
      : /rag|retriev|faiss|embed|llm|lang/i.test(t) ? ['sk-r', 'lib', 'nods. It knows this one well.']
      : /scikit|xgboost|torch|machine|ml\b|evaluat|model/i.test(t) ? ['sk-m', 'keeper', 'asks how it was evaluated.']
      : /react|next|node|sql|postgres|web|full/i.test(t) ? ['sk-w', 'gate', 'remembers the ten thrones fondly.']
      : ['sk', 'teacher', 'says every Lv. here was earned in a real project.'];
    first(r[0], () => say(r[1], r[2]));
  }
});
function contactCheer() { first('contact', () => { sys('[Every constellation is cheering.]', 'g'); say('teacher', 'says that was the best click on this page.'); sponsor('teacher', 50) }) }

// idle, and coming back to the tab
let lastAct = Date.now(), lastIdle = 0, idles = 0, awayAt = 0, backs = 0;
for (const ev of ['pointermove', 'keydown', 'scroll', 'touchstart']) addEventListener(ev, () => { lastAct = Date.now() }, { passive: true });
const IDLE = [['moon', 'is waiting patiently. It is used to waiting.'], ['koala', 'has fallen asleep.'], ['teacher', 'asks if you have any questions.'], ['miser', 'notes that standing still is free.'], ['painter', 'is repainting a corner of the sky out of boredom.'], ['diarist', 'writes: "The visitor has gone quiet."']].sort(() => Math.random() - .5);
setInterval(() => { const now = Date.now(); if (document.hidden || dlg.open || idles >= 4 || now - lastAct < 30000 || now - lastIdle < 45000) return; lastIdle = now; say(...IDLE[idles++ % IDLE.length]) }, 5000);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { awayAt = Date.now(); return }
  if (awayAt && Date.now() - awayAt > 8000 && backs < 3) say(...[['diarist', 'wrote down how long you were away.'], ['moon', 'kept the sky lit while you were gone.'], ['koala', 'missed you.']][backs++]);
});

// returning visitors and the time of day
st.v = (st.v || 0) + 1; save();
setTimeout(() => {
  if (st.v > 1) sys(`[The constellations remember you. This is visit #${st.v}.]`);
  if (st.v > 1 && st.c.length) say('diarist', `reminds you that you have cleared ${st.c.length} of 6.`);
  const h = new Date().getHours();
  if (h < 5) say('koala', 'approves of your hours.'); else if (h < 8) say('moon', 'is about to set. You are up early.');
}, mix && !seen ? 5600 : 4200);


const term = SAR.terminal({ prompt: 'system@scenario: ~', greet: '[System] Terminal access granted. Type "help".',
  onOpen: () => earn(50, '[Hidden feature found: the terminal.]', 'term'),
  open: id => { const i = F.findIndex(f => f.id === id); i >= 0 ? openScen(i) : SAR.go(id) } });
$('#tbtn').addEventListener('click', term.toggle);
}
