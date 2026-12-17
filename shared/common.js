/* Shared helpers, section renderers and the terminal. */
(function () {
  const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const store = { get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d } catch (e) { return d } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)) } catch (e) {} } };
  const go = id => { const el = document.getElementById(id); if (el) el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }) };
  const D = window.SA;

  const R = {
    $, $$, esc, reduce, store, go,

    featuredBody(f, opts = {}) {
      return `<div class="sa-meta">${esc(f.meta)}</div>
        <h3 class="sa-head">${opts.title ? esc(f.title) + ': ' : ''}${esc(f.head)}</h3>
        <p>${esc(f.pitch)}</p>
        <ul class="sa-did">${f.did.map(x => `<li>${x}</li>`).join('')}</ul>
        <ul class="sa-tags">${f.tags.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
        <div class="sa-links">${f.links.map(([a, h, p]) => `<a class="sa-btn${p ? ' hot' : ''}" href="${h}" target="_blank" rel="noopener">${esc(a)}</a>`).join('')}</div>`;
    },

    moreCard(m) {
      return `<div class="sa-st ${m.st || ''}">${esc(m.s)}</div><h3>${esc(m.t)}</h3>${m.p.map(x => `<p>${esc(x)}</p>`).join('')}
        <ul class="sa-tags">${m.tags.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
        <div class="sa-mlinks">${m.l.map(([a, h]) => `<a href="${h}" target="_blank" rel="noopener">${esc(a)} →</a>`).join('')}</div>`;
    },

    filters(bar, items) {
      bar.innerHTML = D.cats.map(([k, v], i) => `<button type="button" data-k="${k}" aria-pressed="${!i}">${v}</button>`).join('');
      bar.addEventListener('click', e => {
        const b = e.target.closest('button'); if (!b) return; const k = b.dataset.k;
        $$('button', bar).forEach(x => x.setAttribute('aria-pressed', x === b));
        items().forEach(p => p.hidden = k !== 'all' && !p.dataset.c.split(' ').includes(k));
      });
    },

    skills(chips, proof, opts = {}) {
      chips.innerHTML = D.skills.map(([n, u], i) => `<button type="button" data-i="${i}" aria-pressed="${i === 0}">${esc(n)}<span>${opts.level ? 'Lv.' : ''}${u.length}</span></button>`).join('');
      const show = i => {
        $$('button', chips).forEach(b => b.setAttribute('aria-pressed', +b.dataset.i === i));
        proof.innerHTML = D.skills[i][1].map(k => `<a href="#${D.where[k][1]}">${esc(D.where[k][0])}<small>uses ${esc(D.skills[i][0])}</small></a>`).join('');
      };
      chips.addEventListener('click', e => { const b = e.target.closest('button'); if (b) show(+b.dataset.i) });
      show(0);
    },

    journey(el) {
      const Y0 = 2017, Y1 = 2027.2, pos = y => (y - Y0) / (Y1 - Y0) * 100;
      el.innerHTML = `<div class="sa-axis" aria-hidden="true"><span></span><div>${[2017, 2019, 2021, 2023, 2025, 2027].map(y => `<span>${y}</span>`).join('')}</div></div>` +
        D.journey.map(([t, w, a, b, c, d]) => `<div class="sa-jrow"><div><h4>${esc(t)}</h4><div class="sa-w">${esc(w)}</div></div><div class="sa-track" aria-hidden="true"><i class="${c}" style="left:${pos(a).toFixed(1)}%;width:${Math.max(1.6, pos(b) - pos(a)).toFixed(1)}%"></i></div>${d.length ? `<div class="sa-d">${d.map(x => `<p>${esc(x)}</p>`).join('')}</div>` : ''}</div>`).join('');
    },

    certs(el) { el.innerHTML = D.certs.map(([n, w, id]) => `<li><a href="https://www.coursera.org/account/accomplishments/verify/${id}" target="_blank" rel="noopener">${esc(n)}</a><span>${esc(w)}</span></li>`).join('') },

    paper(el) {
      const p = D.paper;
      el.innerHTML = `<h3>${esc(p.title)}</h3><p>${p.authors}. ${esc(p.venue)}. I am a co-author, second of four.</p><p><a class="sa-btn" href="https://doi.org/${p.doi}" target="_blank" rel="noopener">Read on IEEE</a> <small>DOI ${esc(p.doi)}</small></p>`;
    },

    offers(el) { el.innerHTML = D.offers.map(([h, p, s]) => `<div><h3>${esc(h)}</h3><p>${esc(p)}</p><small>${esc(s)}</small></div>`).join('') },

    contact(el) {
      el.innerHTML = `<code>${esc(D.email)}</code><button class="sa-btn" type="button" data-copy>Copy email</button>
        <a class="sa-btn" href="mailto:${D.email}">Email me</a><a class="sa-btn" href="${D.linkedin}" target="_blank" rel="noopener">LinkedIn</a><a class="sa-btn" href="${D.github}" target="_blank" rel="noopener">GitHub</a>`;
      $('[data-copy]', el).addEventListener('click', async e => {
        const b = e.currentTarget;
        try { await navigator.clipboard.writeText(D.email); b.textContent = 'Copied' }
        catch (err) { const r = document.createRange(); r.selectNodeContents($('code', el)); const s = getSelection(); s.removeAllRanges(); s.addRange(r); b.textContent = 'Selected, press copy' }
        setTimeout(() => b.textContent = 'Copy email', 2200);
      });
    },

    /* Terminal: press ` anywhere */
    terminal(opts = {}) {
      const box = document.createElement('div');
      box.className = 'sa-term'; box.hidden = true; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Terminal');
      box.innerHTML = `<div class="bar"><span>${esc(opts.prompt || 'shireen@portfolio: ~')}</span><button type="button" aria-label="Close terminal">×</button></div><div class="out" aria-live="polite"></div><form><span>$</span><input autocomplete="off" spellcheck="false" aria-label="Command"></form>`;
      document.body.appendChild(box);
      const out = $('.out', box), inp = $('input', box); let hist = [], hi = 0, greeted = false;
      const pr = (s, c) => { const d = document.createElement('div'); if (c) d.className = c; d.textContent = s; out.appendChild(d); out.scrollTop = out.scrollHeight };
      const IDS = { pitchsense: 'pitchsense', rag: 'rag', ieee: 'paper', paper: 'paper', ukoala: 'ukoala', uke: 'ukoala', sru: 'sru', alumni: 'sru', yap: 'yap', oops: 'oops', money: 'oops', more: 'more', skills: 'skills', journey: 'journey', hire: 'hire', contact: 'hire' };
      const CMD = {
        help: () => pr('commands:\n  whoami        who is this\n  projects      list everything\n  open <name>   jump to a project (pitchsense, rag, ukoala, sru, yap, oops)\n  skills        what I work with\n  experience    where I have worked\n  paper         the IEEE publication\n  hire          what I can build for you\n  contact       how to reach me\n  clear         clear the screen\n  exit          close this'),
        whoami: () => pr('Shireen Ansari. CS graduate from Kashmir, based in Hyderabad.\nI build Python, ML and RAG things and ship them live.\nCurrently: open to freelance and contract work.'),
        projects: () => pr([...D.featured.map(f => f.id.padEnd(13) + f.short), ...D.more.map(m => m.t.toLowerCase().slice(0, 12).padEnd(13) + m.s.toLowerCase())].join('\n')),
        skills: () => pr(D.skills.map(s => s[0]).join(' · ')),
        experience: () => pr(D.journey.slice(0, 6).map(j => `${j[0]}\n  ${j[1]}`).join('\n')),
        paper: () => pr(`"${D.paper.title}"\nIEEE CISCT 2026 · co-author (2 of 4)\ndoi:${D.paper.doi}`),
        hire: () => pr('RAG chatbots over your documents · ML models with honest evaluation · Streamlit data apps.\nType "contact", or "open hire".', 'g'),
        contact: () => pr(`email     ${D.email}\nlinkedin  linkedin.com/in/shireen-ansari\ngithub    github.com/shireenaqeel`),
        clear: () => { out.textContent = '' }, exit: () => close(), ls: () => CMD.projects(),
        sudo: a => pr(a.join(' ') === 'hire shireen' ? 'Permission granted. Scroll down, the email is waiting.' : 'Nice try. Only A0 can sudo, and you are a visitor.', 'g')
      };
      const run = line => {
        const [c, ...a] = line.trim().split(/\s+/); pr('$ ' + line, 'c'); if (!c) return; const k = c.toLowerCase();
        if (k === 'open' || k === 'cd') { const id = IDS[(a[0] || '').toLowerCase()]; if (id) { pr('opening ' + a[0] + '…', 'g'); close(); (opts.open || go)(id) } else pr('open what? try: open pitchsense'); return }
        if (CMD[k]) CMD[k](a); else pr(`${c}: command not found. Type "help".`);
      };
      const open = () => { box.hidden = false; if (!greeted) { pr(opts.greet || 'Hi! You found the terminal. Type "help" to look around.', 'g'); greeted = true; opts.onOpen && opts.onOpen() } inp.focus() };
      const close = () => { box.hidden = true };
      $('.bar button', box).addEventListener('click', close);
      $('form', box).addEventListener('submit', e => { e.preventDefault(); const v = inp.value; inp.value = ''; if (v.trim()) { hist.push(v); hi = hist.length } run(v) });
      inp.addEventListener('keydown', e => {
        if (e.key === 'ArrowUp' && hi > 0) { hi--; inp.value = hist[hi]; e.preventDefault() }
        else if (e.key === 'ArrowDown') { hi = Math.min(hist.length, hi + 1); inp.value = hist[hi] || ''; e.preventDefault() }
        else if (e.key === 'Escape') close();
      });
      document.addEventListener('keydown', e => {
        const typing = /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName);
        if (e.key === '`' && !typing) { e.preventDefault(); box.hidden ? open() : close() }
        else if (e.key === 'Escape' && !box.hidden) close();
      });
      return { open, close, toggle: () => box.hidden ? open() : close() };
    }
  };
  window.SAR = R;
})();
