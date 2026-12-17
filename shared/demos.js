/* Six small in-page demos. Each mounts into an element and fires a bubbling
   "sa:quest" event the first meaningful time the visitor uses it. */
(function () {
  const { esc, reduce, store } = window.SAR;
  const quest = (el, id) => { if (el.dataset.done) return; el.dataset.done = 1; el.dispatchEvent(new CustomEvent('sa:quest', { bubbles: true, detail: { id } })) };
  const Q = (el) => (s) => el.querySelector(s), QA = (el) => (s) => [...el.querySelectorAll(s)];

  /* ---------- PitchSense toy ---------- */
  function pitch(el) {
    el.classList.add('dm', 'dm-pitch');
    el.innerHTML = `<div class="dm-cap"><b>Click anywhere to take a shot</b><span class="mode">Sandbox</span></div>
      <svg class="pitch" viewBox="0 -24 680 400" role="img" aria-label="Attacking half of a football pitch. Click to place a shot and see its chance of scoring.">
        <defs><pattern id="mow${el.dataset.k || ''}" width="680" height="80" patternUnits="userSpaceOnUse"><rect width="680" height="40" fill="#2f7a4a"/><rect y="40" width="680" height="40" fill="#2a6f43"/></pattern></defs>
        <rect x="-10" y="-24" width="700" height="430" fill="#24613b"/><rect x="0" y="0" width="680" height="400" fill="url(#mow${el.dataset.k || ''})"/>
        <g fill="none" stroke="rgba(255,255,255,.85)" stroke-width="2.5"><rect x="0" y="0" width="680" height="420"/><rect x="138.4" y="0" width="403.2" height="165"/><rect x="248.4" y="0" width="183.2" height="55"/><path d="M266.9 165 A91.5 91.5 0 0 0 413.1 165"/><rect x="303.4" y="-18" width="73.2" height="18" fill="rgba(255,255,255,.14)"/></g>
        <circle cx="340" cy="110" r="3.5" fill="#fff"/>
        <polygon class="tri" points="" fill="rgba(255,120,90,.32)" stroke="rgba(255,200,180,.85)" stroke-width="1.5"/>
        <g class="shot" visibility="hidden"><circle r="13" fill="rgba(0,0,0,.25)" cx="2" cy="3"/><circle r="11" fill="#fff" stroke="#111" stroke-width="2"/><path d="M-4 -5 L4 -5 L6 2 L0 7 L-6 2Z" fill="#111"/></g>
      </svg>
      <div class="readout" aria-live="polite"><div class="xg">–</div><div class="bnd">Pick a spot</div><div class="why">Distance and angle decide the number.</div></div>
      <div class="bands" aria-label="Chance bands"></div>
      <div class="gamebar"><div class="msg">Or play five rounds: you call the band, then the model does.</div><button class="sa-btn hot play" type="button">Play 5 shots</button></div>
      <p class="dm-note">A toy logistic model on distance and angle only, so it runs instantly. The real one also reads defender positions.</p>`;
    const q = Q(el), qa = QA(el);
    const BANDS = [['Speculative', 0, 'about 1 in 30 go in'], ['Half chance', .05, 'most miss, about 1 in 12'], ['Good chance', .12, 'a real opening, roughly 1 in 5'], ['Big chance', .25, 'should test the keeper, about 1 in 3'], ['Sitter', .5, 'you would expect a goal']];
    const bandOf = x => { let b = 0; BANDS.forEach((d, i) => { if (x >= d[1]) b = i }); return b };
    const xgAt = (px, py) => { const X = px / 10, Y = Math.max(.3, py / 10), dist = Math.hypot(X - 34, Y); const a1 = [30.34 - X, -Y], a2 = [37.66 - X, -Y]; const ang = Math.acos((a1[0] * a2[0] + a1[1] * a2[1]) / (Math.hypot(...a1) * Math.hypot(...a2))); return { xg: 1 / (1 + Math.exp(-(-.6 - .13 * dist + 1.4 * ang))), dist, ang } };
    const svg = q('svg'), tri = q('.tri'), shot = q('.shot'), bands = q('.bands'), play = q('.play');
    bands.innerHTML = BANDS.map((b, i) => `<button type="button" data-b="${i}" disabled>${b[0]}</button>`).join('');
    let game = null;
    const place = (x, y, rev) => { shot.setAttribute('transform', `translate(${x} ${y})`); shot.setAttribute('visibility', 'visible'); tri.setAttribute('points', rev ? `${x},${y} 303.4,0 376.6,0` : '') };
    const show = r => { q('.xg').textContent = Math.round(r.xg * 100) + '%'; const b = BANDS[bandOf(r.xg)]; q('.bnd').textContent = b[0]; q('.why').textContent = `${r.dist.toFixed(1)} m out, ${Math.round(r.ang * 180 / Math.PI)}° of goal to aim at. ${b[2][0].toUpperCase() + b[2].slice(1)}.` };
    svg.addEventListener('click', e => { if (game) return; const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse()); const x = Math.min(676, Math.max(4, p.x)), y = Math.min(372, Math.max(3, p.y)); place(x, y, true); show(xgAt(x, y)) });
    const newShot = () => { const r = Math.random, y = 30 + 290 * r() ** 1.7, s = 80 + y * .7, x = Math.min(660, Math.max(20, 340 + (r() * 2 - 1) * s)); game.cur = { x, y, res: xgAt(x, y) }; place(x, y, false);
      q('.xg').textContent = '?'; q('.bnd').textContent = `Shot ${game.n + 1} of 5: your call`; q('.why').textContent = 'Pick the band you think it belongs in.';
      qa('.bands button').forEach(b => { b.disabled = false; b.className = '' }); play.textContent = 'Calling…'; play.disabled = true };
    play.addEventListener('click', () => { if (game && game.n < 5 && !game.cur) { newShot(); return } game = { n: 0, score: 0, cur: null }; q('.mode').textContent = 'Game: 0 pts'; q('.msg').textContent = 'Scored like the real game: the model’s band is 100, a neighbour is 50.'; newShot() });
    bands.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b || !game || !game.cur) return; const mine = +b.dataset.b, res = game.cur.res, mod = bandOf(res.xg), pts = mine === mod ? 100 : Math.abs(mine - mod) === 1 ? 50 : 0;
      game.score += pts; game.n++; place(game.cur.x, game.cur.y, true); show(res); b.classList.add('mine'); bands.children[mod].classList.add('model'); qa('.bands button').forEach(x => x.disabled = true);
      q('.mode').textContent = `Game: ${game.score} pts`; q('.msg').textContent = `You said ${BANDS[mine][0]}, the model said ${BANDS[mod][0]}: +${pts}.`; game.cur = null; play.disabled = false; quest(el, 'pitch');
      if (game.n >= 5) { const s = game.score; play.textContent = 'Play again'; q('.msg').textContent += ` Final: ${s} of 500. ${s >= 400 ? 'Scout material.' : s >= 250 ? 'Decent eye.' : 'The model wins this one.'}`; game = null }
      else play.textContent = 'Next shot';
    });
    place(340, 140, true); show(xgAt(340, 140));
  }

  /* ---------- RAG toy ---------- */
  const DOC = ['Web Q&A takes the address of any web page, downloads it and pulls out the readable text with requests and BeautifulSoup.',
    'The text is split into chunks, and each chunk is turned into a vector with the all-MiniLM-L6-v2 sentence-transformer embedding model.',
    'The chunk vectors go into a FAISS index. A question is embedded the same way, and FAISS search returns the closest chunks.',
    'The question and the retrieved chunks are sent to the Llama-3.1-8B language model running on Groq, which writes the answer using only that context.',
    'Every answer is checked automatically: groundedness against the retrieved text, readability with the Flesch-Kincaid grade, and toxicity with Detoxify.',
    'Given a reference answer, the app also scores BLEU, ROUGE-1, ROUGE-2, ROUGE-L and semantic similarity, and draws the scores as bar and radar charts.',
    'The work was published as a co-authored paper at the IEEE CISCT 2026 conference in Dehradun: A Retrieval-Augmented Chatbot System for Domain-Specific Question Answering.',
    'The interface is built with Streamlit and deployed on Streamlit Community Cloud, so anyone can try it in a browser.'];
  const STOP = new Set('a an the and or of to in on is are was were be by for with it its this that what which who how does do did i you your from as at into using only any same so can also given each every there their them about'.split(' '));
  const tok = s => (s.toLowerCase().match(/[a-z0-9]+/g) || []).filter(w => !STOP.has(w)).map(w => w.length > 4 && w.endsWith('s') ? w.slice(0, -1) : w);
  const docs = DOC.map(tok), df = {}; docs.forEach(d => new Set(d).forEach(w => df[w] = (df[w] || 0) + 1));
  const idf = w => Math.log((DOC.length + 1) / ((df[w] || 0) + 1)) + 1;
  const vec = ws => { const v = {}; ws.forEach(w => v[w] = (v[w] || 0) + 1); for (const w in v) v[w] *= idf(w); return v };
  const dv = docs.map(vec), nrm = v => Math.sqrt(Object.values(v).reduce((a, b) => a + b * b, 0)) || 1;
  const cos = (a, b) => { let s = 0; for (const w in a) if (b[w]) s += a[w] * b[w]; return s / (nrm(a) * nrm(b)) };
  function rag(el) {
    el.classList.add('dm', 'dm-rag');
    const QS = ['Which language model writes the answers?', 'How are answers checked?', 'What does FAISS do here?', 'Where was it published?'];
    el.innerHTML = `<div class="dm-cap"><b>Ask a question about this project</b><span>retrieval runs in your browser</span></div>
      <div class="steps">${['Scrape', 'Chunk', 'Embed', 'Search', 'Prompt', 'Evaluate'].map(s => `<span>${s}</span>`).join('')}</div>
      <form class="ask"><input aria-label="Question" autocomplete="off" placeholder="e.g. Which model writes the answers?"><button class="sa-btn hot" type="submit">Ask</button></form>
      <div class="chips">${QS.map(q => `<button type="button">${esc(q)}</button>`).join('')}</div><div class="out" aria-live="polite"></div>
      <p class="dm-note">The page searched is a short write-up of this project, cut into 8 chunks. Ranking here is TF-IDF so it works offline; the real app uses MiniLM embeddings, which match meaning, then calls the model.</p>`;
    const q = Q(el), qa = QA(el); let timers = [];
    const ask = (txt, silent) => {
      txt = txt.trim(); if (!txt) return; timers.forEach(clearTimeout); timers = []; if (!silent) quest(el, 'rag');
      const steps = qa('.steps span'); steps.forEach(s => s.classList.remove('on'));
      const qv = vec(tok(txt)), ranked = dv.map((v, i) => ({ i, s: cos(qv, v) })).sort((a, b) => b.s - a.s).slice(0, 3).filter(r => r.s > 0);
      const out = q('.out'), top = ranked.length ? ranked[0].s : 1;
      const render = () => {
        if (!ranked.length) { out.innerHTML = '<div class="hit">No chunk shares a word with that question. This is where real embeddings beat word matching: MiniLM would still find chunks with the same meaning.</div>'; return }
        out.innerHTML = ranked.map(r => `<div class="hit"><div class="sc">chunk ${r.i + 1} · similarity ${r.s.toFixed(2)} <i style="width:${Math.round(r.s / top * 110)}px"></i></div>${esc(DOC[r.i])}</div>`).join('') +
          `<div class="prompt">System: answer the question using only the context. If the context does not contain the answer, say so.\n\nContext:\n${ranked.map((r, k) => `[${k + 1}] ${esc(DOC[r.i])}`).join('\n')}\n\nQuestion: ${esc(txt)}\n\n→ sent to Llama-3.1-8B on Groq, then scored on 6 metrics</div>`;
      };
      if (reduce) { steps.forEach(s => s.classList.add('on')); render(); return }
      out.innerHTML = '<div class="dm-note">Working…</div>'; steps.forEach((s, k) => timers.push(setTimeout(() => { s.classList.add('on'); if (k === 3) render() }, 170 * k)));
    };
    q('form').addEventListener('submit', e => { e.preventDefault(); ask(q('input').value) });
    q('.chips').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; q('input').value = b.textContent; ask(b.textContent) });
    q('input').value = QS[0]; ask(QS[0], true);
  }

  /* ---------- Ukulele ---------- */
  let ac = null, master = null; const bufs = {};
  const audio = () => { if (!ac) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return null; ac = new A(); master = ac.createDynamicsCompressor(); const g = ac.createGain(); g.gain.value = .8; master.connect(g); g.connect(ac.destination) } if (ac.state === 'suspended') ac.resume(); return ac };
  const pluckBuf = f => { const k = f.toFixed(1); if (bufs[k]) return bufs[k]; const sr = ac.sampleRate, len = Math.floor(sr * 1.4), N = Math.round(sr / f), b = ac.createBuffer(1, len, sr), d = b.getChannelData(0);
    let prev = 0; for (let i = 0; i < N; i++) { prev = prev * .5 + (Math.random() * 2 - 1) * .5; d[i] = prev }
    for (let i = N; i < len; i++) d[i] = .994 * .5 * (d[i - N] + d[i - N + 1]);
    for (let i = 0; i < len; i++) { d[i] *= .35; if (i > len - 2000) d[i] *= (len - i) / 2000 } return bufs[k] = b };
  function uke(el) {
    el.classList.add('dm', 'dm-uke'); el.tabIndex = -1;
    const SX = [40, 80, 120, 160], OPEN = [392, 261.63, 329.63, 440];
    const CH = { C: [0, 0, 0, 3], Am: [2, 0, 0, 0], F: [2, 0, 1, 0], G: [0, 2, 3, 2], Em: [0, 4, 3, 2], D: [2, 2, 2, 0] }, NAMES = Object.keys(CH);
    el.innerHTML = `<div class="dm-cap"><b>Strum a chord (sound on)</b><span>keys 1 to 6 work too</span></div>
      <div class="uke"><svg class="fret" viewBox="0 0 200 262" role="img" aria-label="Ukulele fretboard showing where to press for the chosen chord">
        <rect x="24" y="30" width="152" height="224" rx="4" fill="#6b4528"/><rect x="24" y="26" width="152" height="8" fill="#efe6d2"/>
        <g stroke="#c9b892" stroke-width="2"><line x1="24" x2="176" y1="86" y2="86"/><line x1="24" x2="176" y1="142" y2="142"/><line x1="24" x2="176" y1="198" y2="198"/><line x1="24" x2="176" y1="254" y2="254"/></g>
        <circle cx="100" cy="170" r="5" fill="#efe6d2" opacity=".55"/>
        <g class="strs" stroke="#f3f0e8">${SX.map((x, i) => `<line class="s" x1="${x}" x2="${x}" y1="30" y2="254" stroke-width="${2.6 - i * .35}"/>`).join('')}</g><g class="dots"></g>
        <g fill="currentColor" font-size="14" text-anchor="middle" opacity=".7"><text x="40" y="17">G</text><text x="80" y="17">C</text><text x="120" y="17">E</text><text x="160" y="17">A</text></g></svg>
      <div><div class="dm-note">Now playing</div><div class="now">C</div><div class="ckeys">${NAMES.map((n, i) => `<button type="button" data-c="${n}">${n}<small>${i + 1}</small></button>`).join('')}</div>
      <button class="sa-btn hot loop" type="button">Play C, G, Am, F loop</button></div></div>
      <p class="dm-note">Every sound is synthesised as you click with a plucked-string algorithm, like the app’s own synth.</p>`;
    const q = Q(el), qa = QA(el);
    const shape = n => { q('.now').textContent = n; q('.dots').innerHTML = CH[n].map((f, i) => f ? `<circle cx="${SX[i]}" cy="${30 + (f - .5) * 56}" r="13" fill="var(--acc)"/><text x="${SX[i]}" y="${30 + (f - .5) * 56 + 5}" text-anchor="middle" font-size="13" fill="var(--acc-ink)">${f}</text>` : '').join(''); qa('.ckeys button').forEach(b => b.classList.toggle('on', b.dataset.c === n)) };
    const strum = (n, when, up, dest) => { const a = audio(); if (!a) return; const fr = CH[n].map((f, i) => OPEN[i] * 2 ** (f / 12)); (up ? [3, 2, 1, 0] : [0, 1, 2, 3]).forEach((s, k) => { const src = a.createBufferSource(); src.buffer = pluckBuf(fr[s]); const g = a.createGain(); g.gain.value = up ? .6 : .8; src.connect(g); g.connect(dest || master); src.start(when + k * .016) }) };
    const buzz = () => { if (reduce) return; qa('.strs line').forEach(l => { l.classList.remove('buzz'); void l.getBBox(); l.classList.add('buzz') }) };
    const playChord = n => { shape(n); const a = audio(); if (!a) return; strum(n, a.currentTime + .01, false); buzz(); quest(el, 'uke') };
    q('.ckeys').addEventListener('click', e => { const b = e.target.closest('button'); if (b) playChord(b.dataset.c) });
    let on = false, lg = null, timers = [];
    const stop = () => { on = false; timers.forEach(clearTimeout); timers = []; if (lg) { try { lg.gain.setValueAtTime(0, ac.currentTime); lg.disconnect() } catch (e) {} lg = null } q('.loop').textContent = 'Play C, G, Am, F loop' };
    const run = () => { const a = audio(); if (!a) return; const beat = 60 / 96, pat = [[0, 0], [1, 0], [1.5, 1], [2.5, 1], [3, 0], [3.5, 1]], seq = ['C', 'G', 'Am', 'F'], t0 = a.currentTime + .08;
      seq.forEach((c, bar) => { pat.forEach(([b, up]) => strum(c, t0 + (bar * 4 + b) * beat, !!up, lg)); timers.push(setTimeout(() => { if (on) { shape(c); buzz() } }, (bar * 4 * beat + .08) * 1000)) });
      timers.push(setTimeout(() => { if (on) run() }, 16 * beat * 1000)) };
    q('.loop').addEventListener('click', () => { if (on) { stop(); return } const a = audio(); if (!a) return; on = true; lg = a.createGain(); lg.connect(master); q('.loop').textContent = 'Stop'; quest(el, 'uke'); run() });
    document.addEventListener('keydown', e => { if (/INPUT|TEXTAREA/.test(document.activeElement.tagName) || !/^[1-6]$/.test(e.key)) return; const r = el.getBoundingClientRect(); if (r.height && r.top < innerHeight && r.bottom > 0) playChord(NAMES[+e.key - 1]) });
    el.stopLoop = stop;
    shape('C');
  }

  /* ---------- Role hierarchy ---------- */
  function rbac(el) {
    el.classList.add('dm', 'dm-rbac');
    const ROLES = ['Super admin', 'University admin', 'Alumni office head', 'Alumni office staff', 'Department coordinator', 'Events manager', 'Jobs moderator', 'Content editor', 'Chapter lead', 'Volunteer'];
    const PERMS = [['Edit roles', 1], ['View audit log', 2], ['View payments', 2], ['Export alumni', 3], ['Manage users', 3], ['Run events', 5], ['Approve jobs', 6], ['Post to feed', 8]];
    el.innerHTML = `<div class="dm-cap"><b>Try to break the role rules</b><span>example roles</span></div><div class="dm-note">Sign in as level</div><div class="lvl"></div>
      <div class="rb"><ul class="ladder"></ul><div><div class="dm-note tl">Pick a role to edit it</div><div class="perm"></div><div class="toast" aria-live="polite">A0 is the top. Try editing a role above you, or granting a permission you don’t have.</div><ul class="audit" aria-label="Audit trail"></ul></div></div>`;
    const q = Q(el), qa = QA(el); let me = 3, tgt = null; const extra = {}, audit = [];
    const holds = (lvl, p) => { const k = PERMS[p][0]; if (extra[lvl] && k in extra[lvl]) return extra[lvl][k]; return lvl <= PERMS[p][1] };
    q('.lvl').innerHTML = ROLES.map((r, i) => `<button type="button" data-l="${i}">A${i}</button>`).join('');
    const draw = () => {
      qa('.lvl button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.l === me));
      q('.ladder').innerHTML = ROLES.map((r, i) => { const c = i === me ? 'me' : i > me ? 'can' : 'lock', l = i === me ? 'you' : i > me ? 'can manage' : 'locked'; return `<li><button type="button" data-t="${i}" class="${c}${i === tgt ? ' tgt' : ''}"><b>A${i}</b><span>${r}</span><em>${l}</em></button></li>` }).join('');
      if (tgt == null) { q('.tl').textContent = 'Pick a role to edit it'; q('.perm').innerHTML = '' }
      else { q('.tl').textContent = `Permissions of A${tgt} ${ROLES[tgt]}: tap to grant or remove`; q('.perm').innerHTML = PERMS.map((p, i) => `<button type="button" data-p="${i}" class="${holds(tgt, i) ? 'has' : ''} ${holds(me, i) ? '' : 'no'}" aria-pressed="${holds(tgt, i)}">${p[0]}</button>`).join('') }
      q('.audit').innerHTML = audit.slice(-6).reverse().map(a => `<li>${esc(a)}</li>`).join('');
    };
    const say = (t, k) => { const e = q('.toast'); e.textContent = t; e.className = 'toast ' + (k || '') };
    q('.lvl').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; me = +b.dataset.l; tgt = null; say(`Signed in as A${me} ${ROLES[me]}.`); draw() });
    q('.ladder').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const t = +b.dataset.t;
      if (t <= me) { tgt = null; say(t === me ? 'Blocked: you cannot edit your own role. Someone above you has to.' : `Blocked: A${t} is above you. You can only manage roles below your own level.`, 'bad'); audit.push(`DENY  A${me} tried to edit A${t}`); quest(el, 'rbac') }
      else { tgt = t; say(`Editing A${t}. Highlighted means they have it.`) } draw() });
    q('.perm').addEventListener('click', e => { const b = e.target.closest('button'); if (!b || tgt == null) return; const p = +b.dataset.p, k = PERMS[p][0];
      if (!holds(me, p)) { say(`Blocked: you don’t hold "${k}", so you can’t grant it. Grant only what you have.`, 'bad'); audit.push(`DENY  A${me} tried to grant "${k}" to A${tgt}`); quest(el, 'rbac') }
      else { const now = !holds(tgt, p); (extra[tgt] = extra[tgt] || {})[k] = now; say(`${now ? 'Granted' : 'Removed'} "${k}" ${now ? 'to' : 'from'} A${tgt}. Logged.`, 'good'); audit.push(`OK    A${me} ${now ? 'granted' : 'removed'} "${k}" ${now ? 'to' : 'from'} A${tgt}`) }
      draw() });
    draw();
  }

  /* ---------- Yap Wrapped ---------- */
  function yap(el) {
    el.classList.add('dm', 'dm-yap');
    el.innerHTML = `<div class="dm-cap"><b>A Wrapped recap</b><span>sample month, made-up entries</span></div>
      <div class="deck" tabindex="0" aria-label="Wrapped cards, scroll sideways">
        <div class="card c1"><div class="k">Your November in yaps</div><div class="v">23 entries, 9 after midnight</div><p>Your longest one was a Vent. It was about a group project.</p></div>
        <div class="card c2"><div class="k">Top themes</div><div class="v">Interviews, sleep, your sister</div><p>"Interviews" showed up in 11 entries, up from 4 in October.</p></div>
        <div class="card c3"><div class="k">Mood arc</div><svg viewBox="0 0 300 110" aria-label="Mood line that dips mid-month and climbs at the end"><path d="M0 60 C30 50 50 40 75 52 S120 92 150 86 S200 60 225 46 S270 22 300 18" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"/><g font-size="13" fill="currentColor"><text x="0" y="106">1 Nov</text><text x="258" y="106">30 Nov</text></g></svg><p>A dip in week two, then your best week of the year.</p></div>
        <div class="card c4"><div class="k">Your personality this month</div><div class="v">The Quiet Planner</div><p>You wrote lists when things got loud, and kept your promise to sleep before 1.</p></div>
      </div><div class="deckbar"><button class="sq prev" type="button" aria-label="Previous card">‹</button><div class="dots"><i class="on"></i><i></i><i></i><i></i></div><button class="sq next" type="button" aria-label="Next card">›</button></div>`;
    const q = Q(el), deck = q('.deck'), dots = QA(el)('.dots i');
    const cur = () => Math.round(deck.scrollLeft / (deck.clientWidth + 14));
    const go = i => { const c = deck.children[Math.max(0, Math.min(3, i))]; deck.scrollTo({ left: c.offsetLeft - deck.offsetLeft, behavior: reduce ? 'auto' : 'smooth' }) };
    deck.addEventListener('scroll', () => { const i = cur(); dots.forEach((d, k) => d.classList.toggle('on', k === i)); if (i > 0) quest(el, 'yap') }, { passive: true });
    q('.prev').addEventListener('click', () => go(cur() - 1)); q('.next').addEventListener('click', () => go(cur() + 1));
    deck.addEventListener('keydown', e => { if (e.key === 'ArrowRight') { e.preventDefault(); go(cur() + 1) } if (e.key === 'ArrowLeft') { e.preventDefault(); go(cur() - 1) } });
  }

  /* ---------- Oops cool-off jail ---------- */
  function oops(el) {
    el.classList.add('dm', 'dm-oops');
    el.innerHTML = `<div class="dm-cap"><b>Send something to jail</b><span>saved only in your browser</span></div>
      <div class="phone"><div class="screen"><div class="top"><h4>Cool-off jail</h4><span class="saved">Saved ₹0</span></div>
        <div class="paisa">Thoda ruk ja. If you still want it tomorrow, buy it guilt-free.</div>
        <form><input class="it" placeholder="What do you want?" required maxlength="40" aria-label="Item"><input class="pr" type="number" inputmode="numeric" min="1" max="9999999" placeholder="₹" required aria-label="Price in rupees"><button type="submit">Send to jail for 24h</button></form>
        <ul class="jail"></ul></div></div>`;
    const q = Q(el), DAY = 864e5; let jail = store.get('sa-jail', null), saved = store.get('sa-saved', 0);
    if (!Array.isArray(jail)) jail = [{ id: 1, item: 'Platform sneakers', price: 2499, at: Date.now() - 3.2 * 36e5, sample: true }];
    const inr = n => '₹' + Math.round(n).toLocaleString('en-IN');
    const LINES = ['Thoda ruk ja. If you still want it tomorrow, buy it guilt-free.', 'Cart mein daalna easy hai. Jail mein daalna smart.', 'Future you just said thank you.', 'Wish-list pe hai, wallet pe nahi. Good.'];
    const pad = n => String(n).padStart(2, '0');
    const draw = () => { q('.saved').textContent = 'Saved ' + inr(saved); const now = Date.now();
      q('.jail').innerHTML = jail.map(j => { const left = Math.max(0, j.at + DAY - now), done = !left;
        return `<li><div class="t"><span>${esc(j.item)}${j.sample ? ' <small>(sample)</small>' : ''}</span><span>${inr(j.price)}</span></div><div class="clock">${done ? 'Time served. Still want it?' : `Free in ${pad(Math.floor(left / 36e5))}:${pad(Math.floor(left % 36e5 / 6e4))}:${pad(Math.floor(left % 6e4 / 1e3))}`}</div><div class="acts"><button type="button" data-a="go" data-id="${j.id}">Let it go</button><button type="button" class="${done ? 'free' : ''}" data-a="buy" data-id="${j.id}">${done ? 'Buy it, guilt-free' : 'Buy anyway'}</button></div></li>` }).join('') || '<li class="empty">Jail is empty. Wallet is happy.</li>' };
    const save = () => { store.set('sa-jail', jail); store.set('sa-saved', saved) };
    q('form').addEventListener('submit', e => { e.preventDefault(); const item = q('.it').value.trim(), price = Math.abs(+q('.pr').value) || 0; if (!item || !price) return; jail.unshift({ id: Date.now(), item, price, at: Date.now() }); q('.it').value = ''; q('.pr').value = ''; q('.paisa').textContent = LINES[jail.length % LINES.length]; save(); draw(); quest(el, 'oops') });
    q('.jail').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const id = +b.dataset.id, j = jail.find(x => x.id === id); if (!j) return;
      if (b.dataset.a === 'go') { saved += j.price; q('.paisa').textContent = `${inr(j.price)} bach gaye. Proud of you.` } else q('.paisa').textContent = j.at + DAY <= Date.now() ? 'Waited a full day. Enjoy it, you earned it.' : 'Okay okay. Paisa is not judging. (Paisa is judging a little.)';
      jail = jail.filter(x => x.id !== id); save(); draw(); quest(el, 'oops') });
    draw(); setInterval(draw, 1000);
  }

  window.SADemos = { pitch, rag, uke, rbac, yap, oops };
})();
