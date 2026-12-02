(() => {
  'use strict';

  const $ = (s, root = document) => root.querySelector(s);
  const A = $('#app');
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const uid = () => (crypto.randomUUID ? crypto.randomUUID() : String(Math.random()).slice(2) + Date.now());
  const params = new URLSearchParams(location.search);
  const audio = globalThis.MasaSfx;
  const sfx = name => audio?.play(name);
  const TEXT = globalThis.MasaText;
  const BLANK = 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

  const AV = ['🦊', '🐼', '🐸', '🦁', '🐙', '🦄', '🐵', '🐧', '🐯', '🐨', '🦉', '🐝'];
  const COL = ['#ff7a59', '#7bd389', '#4cc9f0', '#ffbe0b', '#f15bb5', '#9b5de5', '#00bbf9', '#fb5607', '#06d6a0', '#ef476f', '#8ac926', '#ffca3a'];
  const FOCUS = ['guess', 'rather', 'truth', 'scale'];
  const ABOUT = [...FOCUS, 'picture', 'draw', 'word', 'caption', 'sketch', 'label'];
  const TEXTS = ['word', 'caption', 'write'];

  // ---------- storage, language ----------
  const store = {
    get: k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } },
    set: (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch {} }
  };
  const browserLang = (navigator.language || 'tr').slice(0, 2);
  const prefLang = () => store.get('masa.lang') || (TEXT[browserLang] ? browserLang : 'tr');
  const lang = () => (R?.lang && TEXT[R.lang] ? R.lang : prefLang());
  const t = () => TEXT[lang()];
  const fmt = (n, d = 3) => new Intl.NumberFormat(t().locale, { maximumFractionDigits: d }).format(n);

  // ---------- server ----------
  const isLan = h => h === 'localhost' || h === '127.0.0.1' || h.endsWith('.local') || /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(h);
  const packaged = location.protocol === 'file:' || location.hostname === 'appassets.androidplatform.net' || typeof globalThis.tizen !== 'undefined';

  function apiBase() {
    const saved = (store.get('masa.api') || '').trim();
    if (saved) return saved.replace(/\/$/, '');
    if (location.protocol === 'http:' && isLan(location.hostname)) return './api';
    return (globalThis.COUCHFUN_API || './api').replace(/\/$/, '');
  }

  function joinUrl() {
    let base;
    const apiIsLocal = (() => { try { return isLan(new URL(apiBase(), location.href).hostname); } catch { return false; } })();
    if (packaged) base = apiIsLocal && S.joinBase ? S.joinBase + '/' : globalThis.COUCHFUN_WEB_URL || '';
    else if (['localhost', '127.0.0.1'].includes(location.hostname) && S.joinBase) base = S.joinBase + '/';
    else base = location.origin + location.pathname;
    return base + '?room=' + S.code;
  }

  let S = store.get('masa.session') || {};
  let R = null;
  let rev = 0;
  let offset = 0;
  let busy = false;
  let pollTimer = 0;
  let fails = 0;
  let screen = null; // re-renders the current pre-room screen after a language change

  async function call(path, body, token = S.token) {
    let res;
    try {
      res = await fetch(apiBase() + path, {
        method: body ? 'POST' : 'GET',
        headers: { ...(body ? { 'Content-Type': 'application/json' } : {}), ...(token ? { Authorization: 'Bearer ' + token } : {}) },
        body: body ? JSON.stringify(body) : undefined,
        cache: 'no-store'
      });
    } catch {
      throw Object.assign(new Error('network'), { status: 0 });
    }
    if (res.status === 204) return null;
    const j = await res.json().catch(() => ({ error: 'server' }));
    if (!res.ok) throw Object.assign(new Error(j.error || 'server'), { status: res.status });
    return j;
  }

  const errText = e => t().err[e.message] || t().err.other(esc(e.message));

  function apply(j) {
    if (!j?.state) return;
    R = j.state;
    rev = j.rev;
    offset = R.now - Date.now();
    if (j.joinBase) S.joinBase = j.joinBase;
    screen = null;
    draw();
  }

  async function poll() {
    clearTimeout(pollTimer);
    if (!S.code) return;
    try {
      apply(await call('/rooms/' + S.code + '?rev=' + rev));
      fails = 0;
      $('#net').classList.add('hidden');
    } catch (e) {
      if (e.status === 403 || e.status === 404) return leave(e.status === 404 ? t().roomGone : t().sessionGone);
      if (++fails > 2) { $('#net').textContent = t().net; $('#net').classList.remove('hidden'); }
    }
    pollTimer = setTimeout(poll, document.hidden ? 3000 : 800);
  }

  async function act(type, extra = {}, quiet = false) {
    if (busy && !quiet) return;
    busy = true;
    try {
      const j = await call('/rooms/' + S.code + '/action', { type, ...extra, turn: R.turn, op: uid() });
      if (j?.closed) { leave(t().wiped); return true; }
      apply(j);
      return true;
    } catch (e) {
      if (!quiet) toast(errText(e));
      if (e.message === 'stale') poll();
      return e;
    } finally {
      busy = false;
    }
  }

  function leave(msg) {
    clearTimeout(pollTimer);
    const wasTv = S.tv;
    S = {};
    store.set('masa.session', null);
    R = null;
    lastKey = '';
    clearMedia();
    closeContrib();
    audio?.music(null);
    if (msg) toast(msg);
    if (wasTv && msg) return createRoom(); // a TV whose room expired just opens a fresh one
    history.replaceState(null, '', location.pathname);
    home();
  }

  // ---------- media: fetched with the room token, never from a public address ----------
  const mediaCache = new Map(); // "m:<id>" -> object URL (or a pending promise)
  const mediaUrl = ref => { const v = mediaCache.get(ref); return typeof v === 'string' ? v : ''; };
  function loadMedia(ref) {
    if (!ref || !ref.startsWith('m:')) return Promise.resolve(ref || '');
    const v = mediaCache.get(ref);
    if (typeof v === 'string') return Promise.resolve(v);
    if (v) return v;
    const p = fetch(apiBase() + '/rooms/' + S.code + '/media/' + ref.slice(2), { headers: { Authorization: 'Bearer ' + S.token }, cache: 'no-store' })
      .then(res => { if (!res.ok) throw new Error(res.status); return res.blob(); })
      .then(b => { const u = URL.createObjectURL(b); mediaCache.set(ref, u); return u; })
      .catch(() => { mediaCache.delete(ref); return ''; });
    mediaCache.set(ref, p);
    return p;
  }
  function clearMedia(keep = []) {
    for (const [ref, v] of mediaCache) if (typeof v === 'string' && !keep.includes(ref)) { URL.revokeObjectURL(v); mediaCache.delete(ref); }
  }
  const pic = (ref, cls = '', alt = '') => ref && ref.startsWith('m:')
    ? `<img class="${cls}" data-m="${esc(ref)}" src="${mediaUrl(ref) || BLANK}" alt="${esc(alt)}">`
    : `<img class="${cls}" src="${esc(ref || BLANK)}" alt="${esc(alt)}">`;
  function hydrate(root = document) {
    for (const el of root.querySelectorAll('img[data-m]')) {
      const ref = el.dataset.m;
      if (mediaUrl(ref)) { if (el.src !== mediaUrl(ref)) el.src = mediaUrl(ref); continue; }
      loadMedia(ref).then(u => { if (u) for (const x of document.querySelectorAll(`img[data-m="${CSS.escape(ref)}"]`)) x.src = u; });
    }
  }

  // ---------- helpers ----------
  function toast(msg) {
    const el = $('#toast');
    el.textContent = msg;
    el.classList.remove('hidden');
    clearTimeout(el._t);
    el._t = setTimeout(() => el.classList.add('hidden'), 3200);
  }

  const pl = id => R?.players.find(p => p.id === id);
  const live = () => R.players.filter(p => !p.left);
  const face = (p, cls = '') => !p ? '' : p.image
    ? pic(p.image, 'face ' + cls, p.name)
    : `<span class="face ${cls}" style="background:${COL[p.avatar % COL.length]}" role="img" aria-label="${esc(p.name)}">${AV[p.avatar % AV.length]}</span>`;
  const chip = p => p ? `<span class="chip">${face(p, 'xs')}<span class="nm">${esc(p.name)}</span></span>` : '';
  const nm = id => esc(pl(id)?.name);
  const timer = () => R?.deadline ? '<div class="timer" aria-hidden="true"><i></i><b></b></div>' : '';
  const isMe = id => R && R.me === id;
  const focusName = () => isMe(R.data.focus) ? t().you : nm(R.data.focus);
  const now = () => Date.now() + offset;
  const remaining = () => Math.max(0, (R?.deadline || 0) - now());
  const isEmoji = s => !/[a-zA-Z0-9ğüşöçıİĞÜŞÖÇâîû]/.test(s); // plain ranges: older TV browsers lack \p{…}
  const media = g => g.img ? pic(g.img, 'shot') : `<blockquote>${esc(g.text)}</blockquote>`;

  let lastSec = -1;
  function updateTimers() {
    if (!R?.deadline) return;
    const ms = remaining();
    const span = (R.timer || 1) * 1000;
    for (const el of document.querySelectorAll('.timer')) {
      el.querySelector('b').textContent = Math.ceil(Math.min(ms, span) / 1000);
      el.querySelector('i').style.width = Math.min(100, (ms / span) * 100) + '%';
      el.classList.toggle('low', ms < 5500);
    }
    if (R.phase === 'fast') fastTick();
    autoSend(ms);
    const sec = Math.ceil(ms / 1000);
    if (S.tv && sec !== lastSec && sec > 0 && sec <= 5 && R.needed.length) sfx('tick');
    lastSec = sec;
  }
  setInterval(updateTimers, 200);

  // When time is nearly up, hand in whatever the player has made instead of losing it.
  let autoSentTurn = -1;
  function autoSend(ms) {
    if (S.tv || !R || R.mine || autoSentTurn === R.turn || !R.needed.includes(R.me)) return;
    if (ms > (R.phase === 'fast' ? 350 : 2500)) return;
    let value = null;
    if (canvasApi?.dirty()) value = canvasApi.export();
    else if ([...TEXTS, 'alibi', 'fast'].includes(R.phase)) value = $('#text')?.value.trim() || null;
    else if (['selfie', 'mimic', 'snap'].includes(R.phase)) value = photo || null;
    else if (R.phase === 'closest') { const p = readNumber($('#num')?.value, R.data.decimals); value = p.ok ? $('#num').value : null; }
    else if (R.phase === 'band') value = take?.wav || null;
    else if (R.phase === 'fastcheck') value = [...flags];
    if (value == null) return;
    autoSentTurn = R.turn;
    submit(value);
  }

  // Avatar as a picture, so people without a photo still get drawn on.
  function avatarImage(p) {
    const c = document.createElement('canvas');
    c.width = c.height = 360;
    const x = c.getContext('2d');
    x.fillStyle = COL[p.avatar % COL.length];
    x.fillRect(0, 0, 360, 360);
    x.font = '230px serif';
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    x.fillText(AV[p.avatar % AV.length], 180, 195);
    return c.toDataURL('image/png');
  }
  const picture = p => p?.image || (p ? avatarImage(p) : '');

  function exportCanvas(c, max = 85000) {
    let q = 0.85;
    let out = c.toDataURL('image/jpeg', q);
    while (out.length > max && q > 0.25) out = c.toDataURL('image/jpeg', (q -= 0.1));
    let s = c;
    while (out.length > max && s.width > 160) { // still too big: shrink the picture, keep its shape
      const n = document.createElement('canvas');
      n.width = Math.round(s.width * 0.8); n.height = Math.round(s.height * 0.8);
      n.getContext('2d').drawImage(s, 0, 0, n.width, n.height);
      s = n;
      out = s.toDataURL('image/jpeg', 0.6);
    }
    return out;
  }

  const loadImg = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });

  // Photos keep their own shape (portrait or landscape). Re-encoding drops EXIF, GPS and the file name.
  async function fileToImage(file, long = 640) {
    const url = URL.createObjectURL(file);
    try {
      const img = await loadImg(url);
      const s = Math.min(1, long / Math.max(img.naturalWidth, img.naturalHeight));
      const c = document.createElement('canvas');
      c.width = Math.max(1, Math.round(img.naturalWidth * s));
      c.height = Math.max(1, Math.round(img.naturalHeight * s));
      const x = c.getContext('2d');
      x.fillStyle = '#fff';
      x.fillRect(0, 0, c.width, c.height);
      x.drawImage(img, 0, 0, c.width, c.height);
      return exportCanvas(c, 80000);
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  // Mirrors the server's number rules for instant feedback; the server has the final say.
  function readNumber(raw, decimals) {
    const T = t();
    const s = String(raw ?? '').replace(/[\s '’]/g, '');
    const no = code => ({ ok: false, msg: T.err[code] });
    if (!s) return no('numEmpty');
    if (!/^-?[\d.,]+$/.test(s) || !/\d/.test(s)) return no('numFormat');
    const neg = s.startsWith('-');
    const parts = (neg ? s.slice(1) : s).split(T.dec);
    if (parts.length > 2 || parts.some(p => p === '') || (parts[1] || '').includes(T.grp)) return no('numFormat');
    let [int, frac = ''] = parts;
    if (int.includes(T.grp)) {
      const groups = int.split(T.grp);
      const grouped = /^\d{1,3}$/.test(groups[0]) && groups.slice(1).every(x => /^\d{3}$/.test(x));
      if (!grouped) return no(groups.length === 2 && !frac ? 'numSeparator' : 'numFormat');
      if (groups.length === 2 && !frac && decimals > 0) return no('numAmbiguous');
      int = groups.join('');
    }
    if (frac && !decimals) return no('numInteger');
    const value = Number(int + (frac ? '.' + frac : '')) * (neg ? -1 : 1);
    if (!Number.isFinite(value)) return no('numFormat');
    return { ok: true, value, msg: T.numOk(fmt(value, 6)) };
  }

  // ---------- narrator (TV only, browser speech) ----------
  const speakOn = () => store.get('masa.speak') !== false;
  function say(text) {
    if (!S.tv || !speakOn() || !globalThis.speechSynthesis || !text) return;
    try {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text.replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, ''));
      u.lang = t().voice;
      u.voice = speechSynthesis.getVoices().find(v => v.lang?.startsWith(lang())) || null;
      u.rate = 1.02;
      speechSynthesis.speak(u);
    } catch {}
  }

  let lastTurn = -1;
  let lastPlayers = 0;
  let fresh = false; // true on the first render of a new turn: animations run only then
  const prevScores = {};
  function onStateChange() {
    if (R.players.length > lastPlayers && R.phase === 'lobby' && lastPlayers) sfx('join');
    lastPlayers = R.players.length;
    fresh = R.turn !== lastTurn;
    if (!fresh) return;
    lastTurn = R.turn;
    jokerOn = false;
    photo = '';
    flags = new Set();
    take = null;
    sketchMode = false;
    const d = R.data;
    const k = R.phase;
    const T = t();
    if (k === 'lobby' || k === 'end') clearMedia(R.players.map(p => p.image).filter(Boolean));
    if (S.tv) audio?.music(k === 'lobby' || k === 'standings' ? 'lobby' : k === 'end' ? 'end' : k === 'reveal' && d.kind === 'band' ? null : 'play');
    if (k === 'reveal') sfx(S.tv ? 'reveal' : (d.points?.[R.me] ? 'points' : 'sad'));
    else if (k === 'end') sfx('win');
    else if (k !== 'lobby') sfx('whoosh');
    if (k === 'intro') say(T.sayIntro(d.zone.name, d.zone.blurb, pl(d.focus)?.name));
    else if (k === 'vote') say(T.sayVote);
    else if (k === 'author') say(T.sayAuthor(d.text));
    else if (k === 'standings') say(T.sayStandings(d.round));
    else if (k === 'end') say(T.sayEnd(d.winners.map(id => pl(id)?.name).join(T.and)));
    else if (k === 'buy') say(d.product.name + '. ' + d.product.desc);
    else if (d.prompt && k !== 'lobby' && k !== 'reveal' && k !== 'fast') say(d.prompt);
  }

  // ---------- render dispatch ----------
  let lastKey = '';
  function draw() {
    if (!R) return;
    onStateChange();
    document.documentElement.lang = lang();
    document.body.classList.toggle('is-tv', !!S.tv);
    $('#room-mark').textContent = R.code ? t().room(R.code) : '';
    paintHeader();
    if (S.tv) {
      const focusKey = document.activeElement?.dataset?.k;
      A.innerHTML = tvView();
      if (fresh) A.firstElementChild?.classList.add('enter');
      const again = focusKey && A.querySelector(`[data-k="${focusKey}"]`);
      (again || A.querySelector('[data-auto]'))?.focus();
      if (R.phase === 'reveal' && R.data.kind === 'band') bandPlayer();
    } else {
      const key = phoneKey();
      if (key !== lastKey) {
        lastKey = key;
        A.innerHTML = phoneView();
        if (fresh) A.querySelector('section')?.classList.add('enter');
        setupPhone();
      } else {
        const el = $('.live');
        if (el) el.textContent = liveText();
      }
      contribButton();
    }
    hydrate(A);
    countUp();
    updateTimers();
    for (const p of R.players) prevScores[p.id] = p.score;
  }

  // Scores roll up to their new value on the first render of a result.
  function countUp() {
    if (!fresh || reduced()) return;
    for (const el of A.querySelectorAll('[data-score]')) {
      const to = Number(el.dataset.score), from = Number(el.dataset.from ?? to);
      if (from === to) continue;
      const t0 = performance.now();
      const step = n => { const k = Math.min(1, (n - t0) / 900); el.textContent = Math.round(from + (to - from) * (1 - (1 - k) ** 3)); if (k < 1) requestAnimationFrame(step); };
      el.textContent = from;
      requestAnimationFrame(step);
    }
  }

  const liveText = () => t().answered(R.answered.length, R.needed.length);
  function header() {
    const d = R.data;
    const T = t();
    if (d.zone) return `<div class="stage-head" style="--theme:${d.zone.color}"><span>${d.zone.emoji} ${esc(d.zone.name)}</span><span>${T.roundOf(d.round, d.rounds)}${d.slot ? ' · ' + T.cardOf(d.slot, d.slots) : ''}</span></div>`;
    if (R.mode === 'relay' && d.round) return `<div class="stage-head final"><span>${T.relayHead(d.round, d.rounds)}</span></div>`;
    return d.round ? `<div class="stage-head final"><span>${T.finalHead}</span></div>` : '';
  }
  const themeStyle = () => R.data.zone ? `style="--theme:${R.data.zone.color}"` : '';

  // ================= TV =================
  function scoreboard(points = {}, big = false) {
    const list = live().sort((a, b) => b.score - a.score);
    return `<ol class="scores ${big ? 'big' : ''}">${list.map((p, i) => `<li style="--i:${i}">${big ? `<span class="rk">${i + 1}</span>` : ''}${face(p, big ? 'md' : 'sm')}<span class="nm">${esc(p.name)}${p.id === R.leader ? ' 👑' : ''}</span>` +
      `${points[p.id] ? `<span class="plus">+${points[p.id]}</span>` : ''}<b data-score="${p.score}" data-from="${prevScores[p.id] ?? p.score}">${p.score}</b></li>`).join('')}</ol>`;
  }

  function waiting() {
    return `<div class="waiting">${live().map(p => `<div class="w ${R.answered.includes(p.id) ? 'done' : ''} ${R.needed.includes(p.id) ? '' : 'skip'}">${face(p, 'sm')}<span>${esc(p.name)}</span></div>`).join('')}</div>`;
  }

  const optionGrid = (opts, extra = () => '', cls = '') =>
    `<div class="grid opts ${opts.length > 4 ? 'six' : ''} ${cls}">${opts.map((o, i) => `<div class="opt c${i % 6} ${isEmoji(o) ? 'emoji' : ''} ${extra(i)}" style="--i:${i}"><span class="ot">${esc(o)}</span>${extra.voters ? extra.voters(i) : ''}</div>`).join('')}</div>`;

  const productCard = p => `<div class="product"><div class="pe">${esc(p.emoji)}</div><div><h2>${esc(p.name)}</h2><p>${esc(p.desc)}</p><span class="price">${esc(p.price)}</span></div></div>`;

  function tvView() {
    const d = R.data;
    const k = R.phase;
    const T = t();
    if (k === 'lobby') return tvLobby();
    if (k === 'end') return tvEnd();
    if (k === 'intro') {
      const f = pl(d.focus);
      return `<section class="tv intro" ${themeStyle()}><div class="wipe" aria-hidden="true"></div>
        <div class="intro-card"><p class="eyebrow">${T.zoneNext} · ${T.roundOf(d.round, d.rounds)}</p><div class="big-emoji">${d.zone.emoji}</div>
        <h1>${esc(d.zone.name)}</h1><p class="lead">${esc(d.zone.blurb)}</p></div>
        <div class="spot">${face(f, 'xl')}<p>${T.star}</p><h2>${esc(f?.name)}</h2></div>
        ${R.canControl ? `<button class="btn primary" data-act="next" data-k="next" data-auto>${T.begin}</button>` : ''}${timer()}</section>`;
    }
    if (k === 'standings') {
      return `<section class="tv standings">${header()}<h1>${T.roundEnd(d.round)}</h1>${scoreboard({}, true)}
        ${R.canControl ? `<button class="btn primary" data-act="next" data-k="next" data-auto>${T.next}</button>` : ''}${timer()}</section>`;
    }
    if (k === 'reveal') {
      const title = d.kind === 'buy' ? T.buyQ : d.kind === 'culprit' ? d.prompt : d.prompt;
      return `<section class="tv reveal" ${themeStyle()}>${header()}<p class="eyebrow">${T.phase[d.kind] || ''}</p><h2 class="prompt sm">${esc(title)}</h2>
        <div class="split"><div class="main">${revealBody()}</div><aside>${scoreboard(d.points)}</aside></div>
        ${R.canControl ? `<button class="btn primary" data-act="next" data-k="next" data-auto>${T.next}</button>` : ''}${timer()}</section>`;
    }
    const focus = pl(d.focus);
    const card = `<div class="focus-card">${face(focus, 'lg')}<b>${nm(d.focus)}</b></div>`;
    const playersGrid = (list = live()) => `<div class="grid players">${list.map(p => `<div class="pcard">${face(p, 'lg')}<span class="nm">${esc(p.name)}</span></div>`).join('')}</div>`;
    let body = '';
    let prompt = d.prompt;
    if (k === 'who' || k === 'author') body = `${k === 'author' ? `<blockquote class="quote">“${esc(d.text)}”</blockquote>` : ''}${d.img ? `<div class="center">${pic(d.img, 'photo-big')}</div>` : ''}${playersGrid()}`;
    if (k === 'guess' || k === 'picture' || k === 'truth' || (k === 'label' && d.mode === 'focus')) body = `<div class="focus-row">${card}${optionGrid(d.options)}</div>`;
    if (k === 'label' && d.mode !== 'focus') body = optionGrid(d.options);
    if (k === 'rather') body = `<div class="focus-row">${card}${optionGrid(d.options, () => '', 'two')}</div>`;
    if (k === 'sketch') body = `<div class="focus-row">${card}<p class="hint">${T.tvSketch}</p></div>`;
    if (k === 'scale') body = `<div class="focus-row">${card}<div class="scale">${Array.from({ length: 10 }, (_, i) => `<span>${i + 1}</span>`).join('')}</div></div>`;
    if (k === 'draw') body = `<div class="center">${focus?.image ? pic(focus.image, 'photo-big') : face(focus, 'xl')}<p class="hint">${T.tvDraw(nm(d.focus))}</p></div>`;
    if (k === 'caption') body = `<div class="center">${pic(picture(focus), 'photo-big')}<p class="hint">${T.tvCaption}</p></div>`;
    if (k === 'word') body = `<p class="hint">${T.tvWord}</p>`;
    if (k === 'write') body = `<p class="hint big-emoji">🤫</p><p class="hint">${T.tvWrite}</p>`;
    if (k === 'selfie') body = `<p class="hint big-emoji">📸</p><p class="hint">${T.tvSelfie}</p>`;
    if (k === 'mimic') body = `<p class="hint giant">${esc(d.target)}</p><p class="hint">${T.tvMimic}</p>`;
    if (k === 'final') body = `<p class="hint big-emoji">🖌️</p><p class="hint">${T.tvFinal(d.leg, d.legs)}</p>`;
    if (k === 'vote') body = `<div class="grid gallery">${d.gallery.map((g, i) => `<figure style="--i:${i}">${media(g)}<figcaption>${String.fromCharCode(65 + i)}${g.subject ? ' · ' + nm(g.subject) : ''}</figcaption></figure>`).join('')}</div>`;
    if (k === 'band') {
      prompt = '🎼 ' + d.prompt;
      body = `<p class="hint">${T.bandTv}</p><p class="tiny center-t">${T.bandTempo(d.bpm)}</p><div class="band-grid">${Object.entries(d.roles).map(([id, i]) =>
        `<div class="band-row ${R.answered.includes(id) ? 'done' : ''}">${face(pl(id), 'sm')}<span class="nm">${nm(id)}</span><span class="inst">${d.instruments[i][1]} ${esc(d.instruments[i][0])}</span></div>`).join('')}</div>`;
    }
    if (k === 'fast') body = `<p class="hint">${T.fastTv}</p><div class="fast-clock" data-fast></div>`;
    if (k === 'fastcheck') body = `<p class="hint">${T.fastTvCheck}</p><div class="answers">${d.answers.map((a, i) => `<span class="ans" style="--i:${i}">${esc(a.text)}</span>`).join('')}</div>`;
    if (k === 'snap') { prompt = T.snapTv; body = '<p class="hint big-emoji">🕵️📷</p>'; }
    if (k === 'snapvote') { prompt = T.snapVoteQ; body = `<div class="center">${pic(d.img, 'photo-big')}<p class="hint">“${esc(d.task)}”</p></div>`; }
    if (k === 'alibi') body = `<div class="case"><p class="clue"><b>🔎 ${T.culpritClue}:</b> ${esc(d.clue)}</p></div><p class="hint">${T.culpritTv}</p>`;
    if (k === 'accuse') body = `<div class="case"><p class="clue"><b>🔎 ${T.culpritClue}:</b> ${esc(d.clue)}</p></div><p class="hint">${T.accuseTv}</p>
      <div class="defenses">${d.defenses.map((x, i) => `<div class="def" style="--i:${i}">${face(pl(x.id), 'sm')}<b class="nm">${nm(x.id)}</b><span>${x.text ? '“' + esc(x.text) + '”' : T.noDefense}</span></div>`).join('')}</div>`;
    if (k === 'buy') { prompt = T.buyQ; body = productCard(d.product) + `<p class="hint">${T.buyTv}</p>`; }
    if (k === 'closest') body = `${d.unit ? `<p class="unit-tag">${esc(d.unit)}</p>` : ''}<p class="hint">${T.closestTv}</p>`;
    const by = d.by ? `<p class="tiny center-t">${T.customBy(nm(d.by))}</p>` : '';
    return `<section class="tv play card-in" ${themeStyle()}>${header()}<p class="eyebrow">${T.phase[k]}</p><h1 class="prompt">${esc(prompt)}</h1>${by}
      ${body}${k === 'author' && d.left ? `<p class="tiny center-t">${T.left(d.left)}</p>` : ''}${k === 'snap' ? '' : waiting()}${timer()}</section>`;
  }

  // Who picked what: a photo + name chip per voter, so the room can read it from the sofa.
  const pickers = (picks, match) => Object.entries(picks || {}).filter(([, v]) => v === match)
    .map(([id]) => `<span class="vchip">${face(pl(id), 'xs')}${nm(id)}${R.data.jokers?.includes(id) ? ' 🃏' : ''}</span>`).join('');

  function bars(counts, picks, highlight = []) {
    const ranked = live().map(p => ({ p, n: counts[p.id] || 0 })).sort((a, b) => b.n - a.n);
    const max = Math.max(1, ...ranked.map(x => x.n));
    return `<div class="bars">${ranked.map(({ p, n }, i) => `<div class="bar ${highlight.includes(p.id) ? 'hl' : ''}" style="--i:${i}">${face(p, 'sm')}<span class="nm">${esc(p.name)}</span>
      <div class="track"><i style="width:${(n / max) * 100}%"></i></div><b>${n}</b><span class="voters">${pickers(picks, p.id)}</span></div>`).join('')}</div>`;
  }

  function revealBody() {
    const d = R.data;
    const T = t();
    if (d.kind === 'who') return `${d.img ? `<div class="center">${pic(d.img, 'photo-mid')}</div>` : ''}${bars(d.counts, d.picks)}`;
    if (d.kind === 'buy') {
      const top = Math.max(0, ...Object.values(d.counts));
      return productCard(d.product) + bars(d.counts, d.picks, Object.keys(d.counts).filter(id => d.counts[id] === top && top > 0));
    }
    if (d.kind === 'culprit') {
      const caught = Object.values(d.counts).length && (d.counts[d.culprit] || 0) === Math.max(...Object.values(d.counts));
      return `<div class="center reveal-hero">${face(pl(d.culprit), 'lg')}<h2>${T.culpritWas(nm(d.culprit))}</h2><p class="hint">${caught ? T.culpritCaught : T.culpritEscaped}</p></div>${bars(d.counts, d.picks, [d.culprit])}`;
    }
    if (d.kind === 'snap') {
      const right = Object.entries(d.picks).filter(([, v]) => v === d.author).map(([id]) => chip(pl(id))).join('');
      return `<div class="center">${pic(d.img, 'photo-mid')}<div class="reveal-hero">${face(pl(d.author), 'lg')}<h2>${T.snapBy(nm(d.author))}</h2></div><div class="guesses">${right || '😈'}</div></div>`;
    }
    if (d.kind === 'scale') {
      const others = Object.entries(d.picks).filter(([id]) => id !== d.focus).sort((a, b) => Math.abs(a[1] - d.truth) - Math.abs(b[1] - d.truth));
      return `<div class="center">${d.truth === null ? `<p class="hint">${T.silentFocus(nm(d.focus))}</p>` : `<p class="hint">${T.focusSaid(nm(d.focus))}</p><div class="giant num">${d.truth}</div>`}
        <div class="guesses">${others.map(([id, v]) => `<span class="chip">${face(pl(id), 'xs')}${nm(id)} <b>${v}</b>${d.points[id] ? ' ✅' : ''}</span>`).join('')}</div></div>`;
    }
    if (d.kind === 'author') {
      const right = Object.entries(d.picks).filter(([, v]) => v === d.author).map(([id]) => chip(pl(id))).join('');
      return `<blockquote class="quote">“${esc(d.text)}”</blockquote><div class="center">${face(pl(d.author), 'lg')}<h2>${T.wroteBy(nm(d.author))}</h2>
        <div class="guesses">${right || '😈'}</div>${d.left ? `<p class="tiny">${T.left(d.left)}</p>` : ''}</div>`;
    }
    if (d.kind === 'closest') {
      const host = (() => { try { return new URL(d.source).hostname.replace(/^www\./, ''); } catch { return d.source; } })();
      return `<div class="center"><p class="eyebrow">${T.closestAnswer}</p><div class="giant num">${fmt(d.answer, 6)}</div>${d.unit ? `<p class="unit-tag">${esc(d.unit)}</p>` : ''}</div>
        ${d.guesses.length ? `<ol class="guess-list">${d.guesses.map((g, i) => `<li class="${d.winners.includes(g.id) ? 'win' : ''}" style="--i:${i}">${face(pl(g.id), 'sm')}<span class="nm">${nm(g.id)}</span><b>${fmt(g.value, 6)}</b><small>${g.diff === 0 ? T.closestExact : T.closestDiff(fmt(g.diff, 6))}</small></li>`).join('')}</ol>` : `<p class="hint">${T.closestNone}</p>`}
        <p class="tiny center-t">${T.closestSource}: <a href="${esc(d.source)}" target="_blank" rel="noopener noreferrer">${esc(host)}</a></p>`;
    }
    if (d.kind === 'fast') {
      return `<div class="answers">${d.answers.map((a, i) => `<span class="ans ${a.ok ? 'ok' : 'no'}" style="--i:${i}">${face(pl(a.id), 'xs')}<b>${esc(a.text)}</b>${a.ok ? (a.unique ? ' ⭐' : '') : ' ❌'}</span>`).join('')}</div>`;
    }
    if (d.kind === 'band') {
      return `<div class="band-grid">${d.tracks.map(tr => `<div class="band-row done" data-track="${esc(tr.id)}">${face(pl(tr.id), 'sm')}<span class="nm">${nm(tr.id)}</span><span class="inst">${d.instruments[tr.inst][1]} ${esc(d.instruments[tr.inst][0])}</span><i class="meter"></i></div>`).join('')}</div>
        <div class="center"><button class="btn primary" data-act="band-play" data-k="band">${T.bandPlay}</button></div>`;
    }
    if (d.options) {
      const focusKind = FOCUS.includes(d.kind) || (d.kind === 'label' && d.mode === 'focus');
      const counts = {};
      for (const [id, v] of Object.entries(d.picks)) if (!focusKind || id !== d.focus) counts[v] = (counts[v] || 0) + 1;
      const top = Math.max(0, ...Object.values(counts));
      const win = i => focusKind && d.truth !== null ? i === d.truth : counts[i] === top && top > 0;
      const extra = i => (win(i) ? 'win' : 'dim');
      extra.voters = i => `<span class="voters">${pickers(Object.fromEntries(Object.entries(d.picks).filter(([id]) => !focusKind || id !== d.focus)), i)}</span>`;
      const note = focusKind ? `<p class="hint">${d.truth === null ? T.silentFocus(nm(d.focus)) : T.focusChose(nm(d.focus))}</p>` : '';
      return note + optionGrid(d.options, extra, d.kind === 'rather' ? 'two' : '');
    }
    const top = Math.max(0, ...d.gallery.map(g => g.votes));
    return `<div class="grid gallery">${d.gallery.map((g, i) => `<figure class="${g.votes && g.votes === top ? 'win' : ''}" style="--i:${i}">${media(g)}
      <figcaption>${g.authors.map(a => nm(a)).join(' + ')} · ${'❤️'.repeat(Math.min(g.votes, 8)) || '—'}</figcaption><div class="voters">${pickers(d.picks, g.key)}</div></figure>`).join('')}</div>`;
  }

  function langButtons(on) {
    return `<div class="seg langs">${Object.keys(TEXT).filter(l => R.langs.includes(l)).map(l => `<button class="btn sm ${R.lang === l ? 'on' : ''}" data-act="lang" data-v="${l}" data-k="lang-${l}" ${on ? '' : 'disabled'}>${TEXT[l].langName}</button>`).join('')}</div>`;
  }

  // Same rule as the server: about one zone per player, adjusted by the chosen length.
  const zonePreview = () => {
    const n = Math.max(2, live().length);
    const base = { 2: 3, 3: 3, 4: 4, 5: 5, 6: 6, 7: 6, 8: 6 }[Math.min(8, n)];
    return Math.max(2, Math.min(R.zones.length, base + (R.length === 'long' ? 1 : R.length === 'short' ? -1 : 0)));
  };

  function tvLobby() {
    const T = t();
    const url = joinUrl();
    const enough = live().length >= 2;
    return `<section class="tv lobby">
      <div class="join-box">
        <h1 class="logo">MASA<span>!</span></h1>
        <p class="lead">${T.scan(esc(url.replace(/^https?:\/\//, '').replace(/\?room=.*/, '')))}</p>
        <div class="qr">${globalThis.roomQR ? roomQR(url) : ''}</div>
        <div class="code" aria-label="${T.room(R.code)}">${esc(R.code)}</div>
      </div>
      <div class="lobby-side">
        <h2>${T.players} <small>${live().length}/8</small></h2>
        <div class="grid players">${live().map(p => `<div class="pcard pop">${face(p, 'lg')}<span class="nm">${esc(p.name)}${p.id === R.leader ? ' 👑' : ''}</span>
          <button class="kick" data-act="kick" data-id="${p.id}" data-k="kick-${p.id}" aria-label="${T.kick(esc(p.name))}">✕</button></div>`).join('') || `<p class="hint">${T.nobody}</p>`}</div>
        ${langButtons(true)}
        <div class="seg">${Object.entries(T.modes).map(([v, [n, s]]) => `<button class="btn ${R.mode === v ? 'on' : ''}" data-act="mode" data-v="${v}" data-k="mode-${v}">${n}<small>${s}</small></button>`).join('')}</div>
        ${R.mode === 'classic' ? `<div class="seg">${Object.entries(T.lengths).map(([v, [n, s]]) => `<button class="btn ${R.length === v ? 'on' : ''}" data-act="len" data-v="${v}" data-k="len-${v}">${n}<small>${s}</small></button>`).join('')}</div>
          ${enough ? `<p class="tiny">${T.zonesFor(zonePreview(), live().length)}</p>` : ''}` : ''}
        <button class="btn primary" data-act="start" data-k="start" ${enough ? 'data-auto' : 'disabled'}>${enough ? T.start : T.needTwo}</button>
        <p class="tiny">${T.tiny}${R.customCount ? ' · ' + T.customs(R.customCount) : ''}${!navigator.userActivation?.hasBeenActive ? T.clickForSound : ''}</p>
      </div></section>`;
  }

  function tvEnd() {
    const T = t();
    const d = R.data;
    const ranked = d.ranking.map(x => pl(x.id)).filter(Boolean);
    const podium = [ranked[1], ranked[0], ranked[2]].map((p, i) => p ? `<div class="pod p${[2, 1, 3][i]}">${face(p, i === 1 ? 'xl' : 'lg')}<span class="nm">${esc(p.name)}</span><b>${p.score}</b><div class="step">${[2, 1, 3][i]}</div></div>` : '<div></div>').join('');
    return `<section class="tv end"><div class="confetti" aria-hidden="true">${'<i></i>'.repeat(40)}</div><p class="eyebrow">${T.gameOver}</p>
      <h1>${T.won(d.winners.map(id => nm(id)).join(T.and))}</h1>
      <div class="podium">${podium}</div>
      <div class="awards">${d.awards.map(a => `<div class="award"><span class="ae">${awardEmoji[a.key] || '🏅'}</span><div><b>${esc(a.title)}</b><small>${esc(a.why)}</small></div>${chip(pl(a.id))}</div>`).join('')}</div>
      ${R.canControl ? `<button class="btn primary" data-act="again" data-k="again" data-auto>${T.again}</button><button class="btn" data-act="close" data-k="close">${T.close}</button>` : ''}<p class="tiny">${T.privacy}</p></section>`;
  }
  const awardEmoji = { star: '⭐', mind: '🔮', artist: '🎨', writer: '✍️', poser: '📸', sly: '🦊', sync: '🤝', sharp: '🎯' };

  // ---------- orchestra: play every take together on the shared screen ----------
  let band = null; // { turn, ctx, playing }
  async function bandPlayer(force = false) {
    const d = R.data;
    if (band?.turn === R.turn && !force) return markBand();
    if (band?.ctx) try { band.ctx.close(); } catch {}
    const Ctx = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!Ctx) return;
    const ctx = new Ctx();
    band = { turn: R.turn, ctx, playing: false, meters: {} };
    try { await ctx.resume(); } catch {}
    if (ctx.state !== 'running') return markBand(); // the browser wants a tap first: the Play button stays visible
    try {
      const bufs = await Promise.all(d.tracks.map(async tr => {
        const u = await loadMedia(tr.clip);
        return ctx.decodeAudioData(await (await fetch(u)).arrayBuffer());
      }));
      const bar = d.beats * 60 / d.bpm;
      const master = ctx.createDynamicsCompressor();
      master.connect(ctx.destination);
      const t0 = ctx.currentTime + 0.25;
      d.tracks.forEach((tr, i) => {
        const g = ctx.createGain();
        g.gain.value = tr.gain / Math.sqrt(d.tracks.length);
        const an = ctx.createAnalyser();
        an.fftSize = 512;
        g.connect(an); an.connect(master);
        band.meters[tr.id] = an;
        for (let l = 0; l < d.loops; l++) {
          const s = ctx.createBufferSource();
          s.buffer = bufs[i];
          s.connect(g);
          s.start(t0 + l * bar, 0, bar); // every take starts on the same downbeat and lasts exactly one phrase
        }
      });
      // A soft shared beat glues the takes together.
      for (let b = 0; b < d.beats * d.loops; b++) {
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.frequency.value = b % 4 ? 1400 : 1900;
        g.gain.setValueAtTime(0.0001, t0 + b * 60 / d.bpm);
        g.gain.exponentialRampToValueAtTime(0.05, t0 + b * 60 / d.bpm + 0.005);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + b * 60 / d.bpm + 0.06);
        o.connect(g); g.connect(master);
        o.start(t0 + b * 60 / d.bpm); o.stop(t0 + b * 60 / d.bpm + 0.08);
      }
      band.playing = true;
      band.end = t0 + bar * d.loops;
      markBand();
      const buf = new Float32Array(512);
      const meter = () => {
        if (!band || band.ctx !== ctx) return;
        for (const [id, an] of Object.entries(band.meters)) {
          an.getFloatTimeDomainData(buf);
          let s = 0; for (const v of buf) s += v * v;
          const lvl = Math.min(1, Math.sqrt(s / buf.length) * 6);
          const row = document.querySelector(`[data-track="${CSS.escape(id)}"]`);
          if (row) { row.style.setProperty('--lvl', lvl.toFixed(2)); row.classList.toggle('on', lvl > 0.08); }
        }
        if (ctx.currentTime < band.end + 0.2) requestAnimationFrame(meter);
        else { band.playing = false; markBand(); }
      };
      requestAnimationFrame(meter);
    } catch { toast(t().bandNoAudio); }
  }
  function markBand() {
    const b = A.querySelector('[data-act="band-play"]');
    if (b) b.textContent = band?.playing ? '🎶' : band?.end ? t().bandReplay : t().bandPlay;
  }

  // ================= PHONE =================
  let jokerOn = false;
  let canvasApi = null;
  let photo = '';
  let flags = new Set();
  let take = null; // orchestra recording { wav, url }
  let sketchMode = false;

  function phoneKey() {
    const base = [R.phase, R.turn, R.mine ? 1 : 0, R.canControl, R.lang, sketchMode, !!take].join(':');
    return R.phase === 'lobby' ? base + live().map(p => p.id).join() + R.length + R.mode + R.leader : base;
  }

  const me = () => pl(R.me);

  function jokerButton() {
    const p = me();
    if (!p || p.jokers < 1) return '';
    return `<button class="btn joker ${jokerOn ? 'on' : ''}" data-act="joker" aria-pressed="${jokerOn}">${t().joker(p.jokers)}</button>`;
  }

  function done(text = t().sent, emoji = '✅') {
    return `<div class="done"><div class="big-emoji">${emoji}</div><h2>${text}</h2><p>${t().waitOthers}</p><p class="live">${liveText()}</p></div>`;
  }

  function phoneLobby(top) {
    const T = t();
    return `${top}<section class="phone center"><div class="big-emoji">🛋️</div><h1>${T.inside}</h1><p>${T.onTv}</p>
      <div class="waiting">${live().map(x => `<div class="w done">${face(x, 'sm')}<span>${esc(x.name)}</span></div>`).join('')}</div>
      ${R.canControl
        ? `<p class="eyebrow">${T.captain}</p>${langButtons(true)}
           <div class="seg">${Object.entries(T.modes).map(([v, [n]]) => `<button class="btn ${R.mode === v ? 'on' : ''}" data-act="mode" data-v="${v}">${n}</button>`).join('')}</div>
           ${R.mode === 'classic' ? `<div class="seg">${Object.entries(T.lengths).map(([v, [n]]) => `<button class="btn ${R.length === v ? 'on' : ''}" data-act="len" data-v="${v}">${n}</button>`).join('')}</div>
             ${live().length >= 2 ? `<p class="tiny">${T.zonesFor(zonePreview(), live().length)}</p>` : ''}` : ''}
           <button class="btn primary" data-act="start" ${live().length < 2 ? 'disabled' : ''}>${live().length < 2 ? T.needTwoP : T.startNow}</button>`
        : `<p class="hint">${T.willStart(chip(pl(R.leader)))}</p>`}
      <button class="btn" data-act="contrib">${T.addQ}</button>
      <button class="link" data-act="leave">${T.leave}</button></section>`;
  }

  function phoneView() {
    const d = R.data;
    const k = R.phase;
    const T = t();
    const p = me();
    const top = `<div class="me-bar">${face(p, 'sm')}<b class="nm">${esc(p?.name)}</b><span>${p?.score ?? 0} ${T.pts}</span></div>`;
    if (k === 'lobby') return phoneLobby(top);
    if (k === 'intro') {
      return `${top}<section class="phone center intro-ph" ${themeStyle()}><p class="eyebrow">${T.zoneNext} · ${T.roundOf(d.round, d.rounds)}</p><div class="big-emoji">${d.zone.emoji}</div><h1>${esc(d.zone.name)}</h1>
        <p>${esc(d.zone.blurb)}</p><p>${T.starIs(focusName())}${isMe(d.focus) ? T.youStar : ''}</p>${R.canControl ? `<button class="btn primary" data-act="next">${T.begin}</button>` : ''}</section>`;
    }
    if (k === 'standings') {
      const rank = live().sort((a, b) => b.score - a.score).findIndex(x => x.id === R.me) + 1;
      return `${top}<section class="phone center"><div class="big-emoji">📊</div><h1>${T.roundEnd(d.round)}</h1><p>${T.yourRank(rank, live().length)}</p>
        ${R.canControl ? `<button class="btn primary" data-act="next">${T.next}</button>` : ''}</section>`;
    }
    if (k === 'reveal') return top + phoneReveal();
    if (k === 'end') {
      const rank = d.ranking.findIndex(x => x.id === R.me) + 1;
      const mine = d.awards.filter(a => a.id === R.me);
      return `${top}<section class="phone center"><div class="big-emoji">${d.winners.includes(R.me) ? '🏆' : rank === 2 ? '🥈' : rank === 3 ? '🥉' : '🎈'}</div>
        <h1>${d.winners.includes(R.me) ? T.youWon : T.rank(rank)}</h1>
        ${mine.map(a => `<div class="award"><span class="ae">${awardEmoji[a.key] || '🏅'}</span><div><b>${esc(a.title)}</b><small>${esc(a.why)}</small></div></div>`).join('')}
        ${R.canControl ? `<button class="btn primary" data-act="again">${T.again}</button><button class="btn" data-act="close">${T.close}</button>` : `<p class="hint">${T.captainCan}</p>`}
        <button class="link" data-act="leave">${T.leave}</button></section>`;
    }
    if (k === 'snap' && !d.uploader) return `${top}<section class="phone center">${header()}<div class="big-emoji">🕵️</div><h2>${T.snapWait}</h2>${timer()}</section>`;
    if (k === 'snapvote' && d.uploader) return `${top}<section class="phone center">${header()}${pic(d.img, 'photo-mid')}<h2>${T.snapYours}</h2><p class="live">${liveText()}</p></section>`;
    if (k === 'author' && !R.needed.includes(R.me)) return `${top}<section class="phone">${header()}<blockquote class="quote">“${esc(d.text)}”</blockquote>${done(T.yourAnswer, '🤫')}</section>`;
    if (k === 'fast' && R.mine) return `${top}<section class="phone">${header()}${done(T.fastLocked, '🔒')}</section>`;
    if (!R.needed.includes(R.me)) return `${top}<section class="phone">${header()}${done(k === 'band' || ['selfie', 'mimic'].includes(k) ? T.resultsTv : T.noneToVote, k === 'band' ? '🎧' : '👀')}</section>`;
    if (R.mine) return `${top}<section class="phone">${header()}${done()}</section>`;

    const selfFocus = isMe(d.focus);
    // Questions about one player say clearly who they are about; the star gets told it's about them.
    const aboutKind = ABOUT.includes(k) && !(k === 'label' && d.mode !== 'focus');
    const about = d.focus && aboutKind
      ? `<div class="about ${selfFocus ? 'me' : ''}">${face(pl(d.focus), 'sm')}<span>${selfFocus ? (FOCUS.includes(k) || k === 'label' ? T.aboutYou : T.aboutYouTask) : T.about(nm(d.focus))}</span></div>` : '';
    const promptText = { snap: d.task, buy: T.buyQ, snapvote: T.snapVoteQ, accuse: T.accuseQ }[k] ?? d.prompt;
    const head = `${top}<section class="phone card-in" ${themeStyle()}>${header()}${timer()}<p class="eyebrow">${T.phase[k]}</p>${about}<h2 class="prompt">${esc(promptText)}</h2>`;
    const options = (cls = 'list') => `<div class="grid ${cls}">${d.options.map((o, i) => `<button class="pick opt c${i % 6} ${isEmoji(o) ? 'emoji' : ''}" data-act="ans" data-v="${i}" data-int>${esc(o)}</button>`).join('')}</div>`;
    const focusHint = other => `<p class="hint">${selfFocus ? T.guessSelf : other}</p>`;
    const textForm = (extra = '', ph = T.wordPh, max = 80) => `${extra}<form class="stack" data-form="text"><textarea id="text" maxlength="${max}" rows="2" autocomplete="off" placeholder="${ph}" required></textarea>
        <button class="btn primary">${T.send}</button></form></section>`;
    const camera = (extra, facing = 'user', alt = true) => sketchMode
      ? `${extra}${painterHtml()}<button class="btn primary" data-act="send-canvas">${T.send}</button><button class="btn sm" data-act="sketch-off">${T.camInstead}</button></section>`
      : `${extra}<div class="photo">${photo ? `<img src="${photo}" alt="">` : '<span>📷</span>'}</div>
        <label class="btn">${photo ? T.retake : T.openCam}<input id="cam" type="file" accept="image/*" capture="${facing}" hidden></label>
        <button class="btn primary" data-act="send-photo" ${photo ? '' : 'disabled'}>${T.send}</button>
        ${alt ? `<button class="btn sm" data-act="sketch-on">${T.drawInstead}</button>` : ''}<button class="link" data-act="skip">${T.noCam}</button></section>`;
    const playerPick = (list, extra = '') => `${extra}<div class="grid choose">${list.map(x => `<button class="pick" data-act="ans" data-v="${x.id}">${face(x, 'md')}<span class="nm">${esc(x.name)}${x.id === R.me ? T.youTag : ''}</span></button>`).join('')}</div>`;

    if (k === 'who' || k === 'author') {
      const list = k === 'author' ? live().filter(x => x.id !== R.me) : live();
      return head + `${k === 'author' ? `<blockquote class="quote">“${esc(d.text)}”</blockquote>` : ''}${d.img ? pic(d.img, 'photo-mid') : ''}
        ${playerPick(list)}${jokerButton()}</section>`;
    }
    if (k === 'guess') return head + focusHint(T.guessOther(focusName())) + options() + (selfFocus ? '' : jokerButton()) + '</section>';
    if (k === 'label') return head + (d.mode === 'focus' ? focusHint(T.labelOther(focusName())) : `<p class="hint">${T.consensus}</p>`) + options('two-col') + (d.mode === 'focus' && selfFocus ? '' : jokerButton()) + '</section>';
    if (k === 'truth') return head + focusHint(T.truthOther(focusName())) + options('two-col') + (selfFocus ? '' : jokerButton()) + '</section>';
    if (k === 'scale') {
      return head + focusHint(T.scaleOther(focusName())) + `<div class="grid nums">${Array.from({ length: 10 }, (_, i) => `<button class="pick" data-act="ans" data-v="${i + 1}" data-int>${i + 1}</button>`).join('')}</div>` + (selfFocus ? '' : jokerButton()) + '</section>';
    }
    if (k === 'rather') return head + focusHint(T.ratherOther(focusName())) + options() + (selfFocus ? '' : jokerButton()) + '</section>';
    if (k === 'picture') return head + `<p class="hint">${T.consensus}</p>` + options('emojis') + jokerButton() + '</section>';
    if (k === 'word') return head + textForm();
    if (k === 'write') return head + textForm(`<p class="hint">${T.writeHint}</p>`);
    if (k === 'caption') return head + textForm(pic(picture(pl(d.focus)), 'photo-mid'));
    if (k === 'draw' || k === 'final' || k === 'sketch') {
      return head + `${k === 'final' ? `<p class="hint">${T.portrait(nm(d.subject), d.leg, d.legs)}</p>` : ''}${painterHtml()}
        <button class="btn primary" data-act="send-canvas">${T.send}</button><p class="tiny center-t">${T.autoSend}</p></section>`;
    }
    if (k === 'selfie') return head + camera('');
    if (k === 'mimic') return head + camera(`<p class="giant center-t">${esc(d.target)}</p><p class="hint">${T.mimicHint}</p>`);
    if (k === 'vote') {
      return head + `<p class="hint">${T.pickBest}</p><div class="grid gallery choose">${d.gallery.filter(g => !d.mine.includes(g.key)).map(g =>
        `<button class="pick" data-act="ans" data-v="${g.key}">${media(g)}${g.subject ? `<span class="nm">${nm(g.subject)}</span>` : ''}</button>`).join('')}</div>${jokerButton()}</section>`;
    }
    if (k === 'band') {
      const [inst, emoji, hint] = d.instruments[d.roles[R.me]];
      return head + `<div class="role-card"><div class="big-emoji">${emoji}</div><h2>${T.bandRole(esc(inst), '')}</h2><p>${T.bandHint(esc(hint))}</p><p class="tiny">${T.bandTempo(d.bpm)}</p></div>
        <div class="beats" aria-hidden="true">${'<i></i>'.repeat(4)}</div><p class="hint center-t" id="band-status"></p>
        ${take ? `<button class="btn" data-act="band-listen">${T.bandListen}</button><button class="btn primary" data-act="band-send">${T.send}</button><button class="btn sm" data-act="band-rec">${T.bandRedo}</button>`
          : `<button class="btn primary" data-act="band-rec">${T.bandStart}</button>`}
        <button class="link" data-act="skip">${T.bandNoMic}</button></section>`;
    }
    if (k === 'fast') {
      return head + `<div class="fast-clock" data-fast></div><form class="stack" data-form="text"><input id="text" maxlength="40" autocomplete="off" autocapitalize="off" placeholder="${T.fastPh}" disabled>
        <button class="btn primary" disabled>${T.send}</button></form></section>`;
    }
    if (k === 'fastcheck') {
      return head + `<p class="hint">${T.fastCheck}</p><div class="check-list">${d.answers.map(a => a.id === R.me
        ? `<div class="check mine"><span>${esc(a.text)}</span><small>${T.fastMine}</small></div>`
        : `<button class="check ${flags.has(a.id) ? 'flagged' : ''}" data-act="flag" data-v="${a.id}" aria-pressed="${flags.has(a.id)}"><span>${esc(a.text)}</span><small>${flags.has(a.id) ? T.fastFlag : '✓'}</small></button>`).join('')}</div>
        <button class="btn primary" data-act="flags-send">${T.fastOk}</button></section>`;
    }
    if (k === 'snap') return head + `<p class="hint">${T.snapYou}</p>` + camera('', 'environment', false);
    if (k === 'snapvote') return head + pic(d.img, 'photo-mid') + playerPick(live().filter(x => x.id !== R.me)) + jokerButton() + '</section>';
    if (k === 'alibi') {
      return head + `<div class="role-card ${d.role}"><h2>${T.culpritRole[d.role]}</h2>${d.hint ? `<p>${esc(d.hint)}</p>` : ''}</div>
        <p class="clue"><b>🔎 ${T.culpritClue}:</b> ${esc(d.clue)}</p>` + textForm('', T.culpritDefense);
    }
    if (k === 'accuse') {
      return head + `<div class="role-card ${d.role} slim"><b>${T.culpritRole[d.role]}</b></div>` + playerPick(live().filter(x => x.id !== R.me)) + (d.role === 'culprit' ? '' : jokerButton()) + '</section>';
    }
    if (k === 'buy') return head + productCard(d.product) + playerPick(live()) + jokerButton() + '</section>';
    if (k === 'closest') {
      return head + `<form class="stack" data-form="num"><div class="num-row"><input id="num" inputmode="decimal" autocomplete="off" placeholder="${T.closestPh}" aria-describedby="num-msg">${d.unit ? `<span class="unit-tag">${esc(d.unit)}</span>` : ''}</div>
        <p id="num-msg" class="tiny">${d.decimals ? T.closestDec : T.closestInt}</p><button class="btn primary">${T.send}</button></form></section>`;
    }
    return head + '</section>';
  }

  function phoneReveal() {
    const d = R.data;
    const T = t();
    const got = d.points[R.me] || 0;
    const mine = d.picks?.[R.me];
    let pickLabel = '';
    if (mine !== undefined) {
      if (['who', 'author', 'snap', 'culprit', 'buy'].includes(d.kind)) pickLabel = nm(mine);
      else if (d.options) pickLabel = esc(d.options[mine]);
      else if (d.kind === 'scale') pickLabel = mine;
      else { const i = (d.gallery || []).findIndex(g => g.key === mine); pickLabel = i < 0 ? '' : String.fromCharCode(65 + i); }
    }
    let extra = '';
    if (d.kind === 'closest') {
      const g = d.guesses.find(x => x.id === R.me);
      extra = `<p class="your-pick">${T.closestAnswer}: <b>${fmt(d.answer, 6)} ${esc(d.unit)}</b></p>${g ? `<p>${T.closestYour(fmt(g.value, 6))} · ${g.diff === 0 ? T.closestExact : T.closestDiff(fmt(g.diff, 6))}</p>` : ''}
        <p class="tiny">${T.closestSource}: <a href="${esc(d.source)}" target="_blank" rel="noopener noreferrer">${esc(d.source)}</a></p>`;
    }
    if (d.kind === 'culprit') extra = `<p class="your-pick">${T.culpritWas(nm(d.culprit))}</p>`;
    if (d.kind === 'snap') extra = `<p class="your-pick">${T.snapBy(nm(d.author))}</p>`;
    if (d.kind === 'band') extra = `<p>${T.bandPhone}</p>`;
    if (d.kind === 'fast') {
      const a = d.answers.find(x => x.id === R.me);
      if (a) extra = `<p class="your-pick">“${esc(a.text)}” ${a.ok ? (a.unique ? '· ' + T.fastUnique : '✅') : '· ' + T.fastRejected}</p>`;
    }
    return `<section class="phone center">${header()}<div class="big-emoji pop">${got ? '🎉' : '🙈'}</div><h1>${got ? T.plus(got) : T.noLuck}</h1>
      ${pickLabel !== '' ? `<p class="your-pick">${T.yourPick(pickLabel)}</p>` : ''}${extra}<p>${d.jokers?.includes(R.me) ? T.usedJoker : ''}${T.resultsTv}</p>${R.canControl ? `<button class="btn primary" data-act="next">${T.next}</button>` : ''}</section>`;
  }

  function setupPhone() {
    canvasApi = null;
    const k = R.phase;
    if (k === 'snapvote' && R.data.uploader) return R.mine ? undefined : decoy();
    if (R.mine || !R.needed.includes(R.me)) return;
    if (['draw', 'final', 'sketch'].includes(k) || sketchMode) {
      const base = sketchMode ? '' : k === 'final' ? R.data.base || picture(pl(R.data.subject)) : k === 'draw' ? picture(pl(R.data.focus)) : '';
      canvasApi = paint($('.painter-wrap', A), base);
      // On a phone held sideways the canvas is the point: bring it fully into view.
      if (matchMedia('(orientation: landscape) and (max-height: 540px)').matches) setTimeout(() => $('.painter-wrap', A)?.scrollIntoView({ block: 'end' }), 60);
    }
    const cam = $('#cam');
    if (cam) cam.onchange = async () => {
      if (!cam.files[0]) return;
      try { photo = await fileToImage(cam.files[0]); lastKey = ''; draw(); } catch { toast(t().photoFail); }
    };
    const num = $('#num');
    if (num) num.oninput = () => { const r = readNumber(num.value, R.data.decimals); const m = $('#num-msg'); m.textContent = num.value ? r.msg : (R.data.decimals ? t().closestDec : t().closestInt); m.classList.toggle('bad', !!num.value && !r.ok); };
    if (k === 'fast') fastTick();
  }

  // The photographer's phone casts an invisible "vote" so nobody can tell who stayed out.
  let decoyTurn = -1;
  function decoy() {
    if (decoyTurn === R.turn) return;
    decoyTurn = R.turn;
    const turn = R.turn;
    setTimeout(() => { if (R?.turn === turn && R.phase === 'snapvote' && !R.mine) act('answer', { value: null }, true); }, 2000 + Math.random() * 4000);
  }

  // Five-second write: the field opens at the same server time on every phone.
  function fastTick() {
    const d = R.data;
    const n = now();
    const open = n >= d.opensAt;
    for (const el of document.querySelectorAll('[data-fast]')) {
      el.textContent = open ? (remaining() > 0 ? Math.ceil(remaining() / 1000) : '🔒') : t().fastReady + ' ' + Math.ceil((d.opensAt - n) / 1000);
      el.classList.toggle('go', open && remaining() > 0);
    }
    const input = S.tv ? null : $('#text');
    if (input && open && input.disabled && remaining() > 0) {
      input.disabled = false;
      input.form.querySelector('button').disabled = false;
      input.focus();
      navigator.vibrate?.(40);
    }
  }

  // ---------- orchestra recording: count-in, then exactly one phrase cut on the shared beat ----------
  async function recordTake() {
    const d = R.data;
    const T = t();
    const status = $('#band-status');
    let stream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: true } });
    } catch {
      toast(T.bandDenied);
      return submitSkip(); // the server also marks this phone as having no microphone
    }
    const Ctx = globalThis.AudioContext || globalThis.webkitAudioContext;
    const ctx = new Ctx();
    await ctx.resume();
    const src = ctx.createMediaStreamSource(stream);
    const proc = ctx.createScriptProcessor(2048, 1, 1);
    const chunks = [];
    let start = null;
    proc.onaudioprocess = e => {
      const data = e.inputBuffer.getChannelData(0);
      if (start === null) start = ctx.currentTime - data.length / ctx.sampleRate;
      chunks.push(new Float32Array(data));
    };
    const mute = ctx.createGain();
    mute.gain.value = 0;
    src.connect(proc); proc.connect(mute); mute.connect(ctx.destination);
    const beat = 60 / d.bpm;
    const t0 = ctx.currentTime + 0.4;
    const down = t0 + 4 * beat;
    const end = down + d.beats * beat;
    for (let i = 0; i < 4; i++) { // audible count-in only, so the click isn't recorded on top of the take
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.frequency.value = i ? 1000 : 1500;
      g.gain.setValueAtTime(0.0001, t0 + i * beat);
      g.gain.exponentialRampToValueAtTime(0.3, t0 + i * beat + 0.005);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + i * beat + 0.08);
      o.connect(g); g.connect(ctx.destination);
      o.start(t0 + i * beat); o.stop(t0 + i * beat + 0.1);
    }
    const dots = [...document.querySelectorAll('.beats i')];
    status.textContent = T.bandCount;
    await new Promise(done => {
      const frame = () => {
        const tm = ctx.currentTime;
        const b = Math.floor((tm - t0) / beat);
        dots.forEach((x, i) => x.classList.toggle('on', b >= 0 && i === b % 4));
        if (tm >= down && status.dataset.rec !== '1') { status.dataset.rec = '1'; status.textContent = T.bandRec; status.classList.add('rec'); }
        if (tm < end + 0.35) requestAnimationFrame(frame); else done();
      };
      requestAnimationFrame(frame);
    });
    proc.disconnect(); src.disconnect();
    stream.getTracks().forEach(x => x.stop());
    const sr = ctx.sampleRate;
    const lat = (ctx.outputLatency || 0) + (ctx.baseLatency || 0); // players react to what they hear, a little late
    ctx.close();
    const all = new Float32Array(chunks.reduce((n, c) => n + c.length, 0));
    let o = 0; for (const c of chunks) { all.set(c, o); o += c.length; }
    const from = Math.max(0, Math.round((down + lat - start) * sr));
    const wav = encodeWav(all, sr, from, d.beats * beat);
    take = { wav, url: wav };
    lastKey = '';
    draw();
  }

  // 8-bit mono WAV at 11 025 Hz: small enough to send, plenty for mouth-made instruments.
  function encodeWav(src, sr, from, seconds) {
    const rate = 11025, n = Math.round(seconds * rate);
    const buf = new Uint8Array(44 + n);
    const v = new DataView(buf.buffer);
    const str = (o, s) => [...s].forEach((c, i) => buf[o + i] = c.charCodeAt(0));
    str(0, 'RIFF'); v.setUint32(4, 36 + n, true); str(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
    v.setUint32(24, rate, true); v.setUint32(28, rate, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true); str(36, 'data'); v.setUint32(40, n, true);
    for (let i = 0; i < n; i++) {
      const x = from + i * sr / rate, a = Math.floor(x), f = x - a;
      const s = (src[a] || 0) * (1 - f) + (src[a + 1] || 0) * f;
      buf[44 + i] = Math.max(0, Math.min(255, Math.round(s * 127 + 128)));
    }
    let bin = '';
    for (let i = 0; i < buf.length; i += 0x8000) bin += String.fromCharCode(...buf.subarray(i, i + 0x8000));
    return 'data:audio/wav;base64,' + btoa(bin);
  }

  // ---------- drawing ----------
  const PALETTE = ['#000000', '#ffffff', '#7f7f7f', '#c3c3c3', '#8d5524', '#f1c27d', '#880015', '#ed1c24', '#ff7f27', '#ffc90e',
    '#fff200', '#b5e61d', '#22b14c', '#99d9ea', '#00a2e8', '#3f48cc', '#7092be', '#a349a4', '#c8bfe7', '#ffaec9'];
  const SIZES = [4, 9, 18, 32];

  function painterHtml() {
    const T = t();
    const tool = (v, icon, label, on) => `<button type="button" class="tl ${on ? 'on' : ''}" data-tool="${v}" title="${label}" aria-label="${label}">${icon}</button>`;
    return `<div class="painter-wrap"><div class="painter">
      <div class="toolbar">
        ${tool('pen', '✏️', T.pen, true)}${tool('eraser', '🧽', T.eraser)}${tool('fill', '🪣', T.fill)}
        <button type="button" class="tl" data-cmd="undo" title="${T.undo}" aria-label="${T.undo}">↶</button>
        <button type="button" class="tl" data-cmd="redo" title="${T.redo}" aria-label="${T.redo}">↷</button>
        <button type="button" class="tl" data-cmd="clear" title="${T.clear}" aria-label="${T.clear}">🗑️</button>
      </div>
      <div class="canvas-slot"><div class="canvas-box loading"><canvas class="bg"></canvas><canvas class="ink" aria-label="${T.canvas}"></canvas></div></div>
    </div>
    <div class="sizes">${SIZES.map((s, i) => `<button type="button" class="size-dot ${i === 1 ? 'on' : ''}" data-size="${s}" aria-label="${s}px"><i style="width:${Math.max(6, s * 0.7)}px;height:${Math.max(6, s * 0.7)}px"></i></button>`).join('')}</div>
    <div class="palette">${PALETTE.map((c, i) => `<button type="button" class="sw ${i ? '' : 'on'}" style="background:${c}" data-color="${c}" aria-label="${c}"></button>`).join('')}
      <label class="sw custom" title="${T.customColor}">🎨<input class="custom-color" type="color" value="#ff5d8f"></label></div></div>`;
  }

  // Two stacked canvases sized to the photo itself: the photo (or blank paper) below, the player's ink above.
  // Ink is stored in the photo's own pixels, so resizing or rotating the phone never moves a stroke.
  function paint(root, baseSrc) {
    const box = root.querySelector('.canvas-box');
    const bg = box.querySelector('.bg'), cv = box.querySelector('.ink');
    const b = bg.getContext('2d'), x = cv.getContext('2d', { willReadFrequently: true });
    let W = 600, H = 600, ready = false;
    let tool = 'pen', color = '#000000', size = 9, last = null, dirty = false;
    const undos = [], redos = [];
    const setup = img => {
      if (img) { const s = Math.min(1, 720 / Math.max(img.naturalWidth, img.naturalHeight)); W = Math.round(img.naturalWidth * s); H = Math.round(img.naturalHeight * s); }
      for (const c of [bg, cv]) { c.width = W; c.height = H; }
      box.style.setProperty('--ar', W / H);
      b.fillStyle = '#fff';
      b.fillRect(0, 0, W, H);
      if (img) b.drawImage(img, 0, 0, W, H);
      box.classList.remove('loading');
      ready = true;
    };
    if (baseSrc) loadMedia(baseSrc).then(loadImg).then(setup, () => setup(null)); else setup(null);
    const scale = () => size * Math.max(W, H) / 600; // brush sizes feel the same on any photo size
    const snap = () => { undos.push(x.getImageData(0, 0, W, H)); if (undos.length > 30) undos.shift(); redos.length = 0; };
    const pos = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; };
    const line = (a, c) => {
      x.globalCompositeOperation = tool === 'eraser' ? 'destination-out' : 'source-over';
      x.strokeStyle = color;
      x.lineWidth = tool === 'eraser' ? scale() * 2 : scale();
      x.lineCap = x.lineJoin = 'round';
      x.beginPath(); x.moveTo(...a); x.lineTo(...c); x.stroke();
      dirty = true;
    };
    function fill([px, py]) {
      const seen = document.createElement('canvas');
      seen.width = W; seen.height = H;
      const s = seen.getContext('2d');
      s.drawImage(bg, 0, 0); s.drawImage(cv, 0, 0);
      const src = s.getImageData(0, 0, W, H).data;
      const ink = x.getImageData(0, 0, W, H), d = ink.data;
      const start = (py | 0) * W + (px | 0), i0 = start * 4;
      const [r0, g0, b0] = [src[i0], src[i0 + 1], src[i0 + 2]];
      const [fr, fg, fb] = [1, 3, 5].map(i => parseInt(color.slice(i, i + 2), 16));
      const doneMap = new Uint8Array(W * H), stack = [start];
      while (stack.length) {
        const p = stack.pop();
        if (doneMap[p]) continue;
        doneMap[p] = 1;
        const i = p * 4;
        if (Math.abs(src[i] - r0) + Math.abs(src[i + 1] - g0) + Math.abs(src[i + 2] - b0) > 60) continue;
        d[i] = fr; d[i + 1] = fg; d[i + 2] = fb; d[i + 3] = 255;
        const px2 = p % W;
        if (px2 > 0) stack.push(p - 1);
        if (px2 < W - 1) stack.push(p + 1);
        if (p >= W) stack.push(p - W);
        if (p < W * H - W) stack.push(p + W);
      }
      x.putImageData(ink, 0, 0);
      dirty = true;
    }
    cv.onpointerdown = e => {
      if (!ready) return;
      try { cv.setPointerCapture(e.pointerId); } catch {} // some browsers refuse capture for stylus/synthetic pointers
      snap();
      const p = pos(e);
      if (tool === 'fill') return fill(p);
      last = p;
      line(p, p);
    };
    cv.onpointermove = e => { if (!last) return; const p = pos(e); line(last, p); last = p; };
    cv.onpointerup = cv.onpointercancel = () => { last = null; };
    const mark = (sel, el) => root.querySelectorAll(sel).forEach(z => z.classList.toggle('on', z === el));
    root.addEventListener('click', e => {
      const btn = e.target.closest('button');
      if (!btn || !root.contains(btn)) return;
      if (btn.dataset.tool) { tool = btn.dataset.tool; mark('[data-tool]', btn); }
      else if (btn.dataset.size) { size = Number(btn.dataset.size); mark('[data-size]', btn); }
      else if (btn.dataset.color) { color = btn.dataset.color; mark('.sw', btn); if (tool === 'eraser') { tool = 'pen'; mark('[data-tool]', root.querySelector('[data-tool=pen]')); } }
      else if (btn.dataset.cmd === 'undo' && undos.length) { redos.push(x.getImageData(0, 0, W, H)); x.putImageData(undos.pop(), 0, 0); }
      else if (btn.dataset.cmd === 'redo' && redos.length) { undos.push(x.getImageData(0, 0, W, H)); x.putImageData(redos.pop(), 0, 0); }
      else if (btn.dataset.cmd === 'clear') { snap(); x.clearRect(0, 0, W, H); }
    });
    const custom = root.querySelector('.custom-color');
    if (custom) custom.oninput = () => { color = custom.value; mark('.sw', custom.parentNode); };
    return {
      dirty: () => dirty,
      size: () => [W, H],
      export: () => {
        const out = document.createElement('canvas');
        out.width = W; out.height = H;
        const o = out.getContext('2d');
        o.drawImage(bg, 0, 0); o.drawImage(cv, 0, 0);
        return exportCanvas(out);
      }
    };
  }

  // ================= PLAYER QUESTIONS (opens over the game, never interrupts the round) =================
  let contribKind = 'who', contribCanvas = null;
  function contribButton() {
    let b = $('#contrib-fab');
    const show = R && !S.tv && R.phase !== 'end';
    document.body.classList.toggle('has-fab', !!show);
    if (!show) { b?.remove(); return; }
    if (!b) {
      b = document.createElement('button');
      b.id = 'contrib-fab';
      b.className = 'fab';
      b.onclick = openContrib;
      document.body.append(b);
    }
    b.textContent = t().addQ;
  }
  function closeContrib() { $('#contrib')?.remove(); contribCanvas = null; }
  function openContrib() {
    const T = t();
    closeContrib();
    const el = document.createElement('div');
    el.id = 'contrib';
    el.className = 'sheet';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    el.setAttribute('aria-label', T.addQTitle);
    document.body.append(el);
    renderContrib();
  }
  function renderContrib() {
    const el = $('#contrib');
    if (!el || !R) return;
    const T = t();
    const keep = { text: $('#c-text')?.value || '', zone: $('#c-zone')?.value ?? '', opts: [...el.querySelectorAll('.c-opt')].map(i => i.value) };
    el.innerHTML = `<div class="sheet-body"><div class="sheet-head"><h2>${T.addQTitle}</h2><button class="icon-button" data-c="close" aria-label="${T.cClose}">✕</button></div>
      <p class="tiny">${T.addQNote}</p>
      <div class="seg">${Object.entries(T.cKinds).map(([k, n]) => `<button class="btn sm ${contribKind === k ? 'on' : ''}" data-c="kind" data-v="${k}">${n}</button>`).join('')}</div>
      <form class="stack" data-cform>
        <label class="field"><span>${T.cZone}</span><select id="c-zone"><option value="">${T.cAny}</option>${R.zones.map(z => `<option value="${z.id}" ${keep.zone === z.id ? 'selected' : ''}>${z.emoji} ${esc(z.name)}</option>`).join('')}</select></label>
        <textarea id="c-text" maxlength="160" rows="2" placeholder="${{ who: T.cWhoPh, choice: T.cChoicePh, draw: T.cDrawPh }[contribKind]}">${esc(keep.text)}</textarea><small id="c-left" class="tiny"></small>
        ${contribKind === 'choice' ? [0, 1, 2, 3].map(i => `<input class="c-opt" maxlength="60" placeholder="${T.cOption(i + 1)}" value="${esc(keep.opts[i] || '')}">`).join('') : ''}
        ${contribKind === 'draw' ? `<label class="field"><span>${T.cBase}</span><select id="c-base"><option value="">${T.cBlank}</option>${live().map(p => `<option value="${p.id}">${esc(T.cPhotoOf(p.name))}</option>`).join('')}</select></label>
          <div id="c-painter">${painterHtml()}</div><p class="tiny">${T.cDerived}</p>` : ''}
        <p id="c-msg" class="tiny bad" role="alert"></p>
        <button class="btn primary">${T.cSave}</button>
      </form>
      ${R.myCustom.length ? `<details><summary>${T.cMine(R.myCustom.length)}</summary>${R.myCustom.map(q => `<p class="tiny">• ${esc(q)}</p>`).join('')}</details>` : ''}</div>`;
    const text = $('#c-text');
    const left = () => { $('#c-left').textContent = T.cLeft(120 - text.value.length); $('#c-left').classList.toggle('bad', text.value.length > 120); };
    text.oninput = left; left();
    if (contribKind === 'draw') {
      const setBase = () => {
        const id = $('#c-base').value;
        $('#c-painter').innerHTML = painterHtml();
        contribCanvas = paint($('#c-painter .painter-wrap'), id ? picture(pl(id)) : '');
      };
      $('#c-base').onchange = setBase;
      setBase();
    } else contribCanvas = null;
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('#contrib [data-c]');
    if (!b) return;
    e.preventDefault();
    if (b.dataset.c === 'close') closeContrib();
    if (b.dataset.c === 'kind') { contribKind = b.dataset.v; renderContrib(); }
  });
  document.addEventListener('submit', async e => {
    if (!e.target.matches('[data-cform]')) return;
    e.preventDefault();
    const T = t();
    const msg = $('#c-msg');
    const textValue = $('#c-text').value.replace(/\s+/g, ' ').trim();
    const body = { kind: contribKind, zone: $('#c-zone').value || null, text: textValue };
    // Checked here for a quick answer, and again on the server.
    if (!textValue) return (msg.textContent = T.err.cEmpty);
    if (textValue.length > 120) return (msg.textContent = T.err.cLong);
    if (contribKind === 'choice') {
      body.options = [...document.querySelectorAll('.c-opt')].map(i => i.value.replace(/\s+/g, ' ').trim()).filter(Boolean);
      if (body.options.length < 2 || new Set(body.options.map(o => o.toLocaleLowerCase(lang()))).size !== body.options.length) return (msg.textContent = T.err.cOptions);
      if (body.options.some(o => o.length > 40)) return (msg.textContent = T.err.cLong);
    }
    if (contribKind === 'draw') {
      if (!contribCanvas?.dirty()) return (msg.textContent = T.cDrawEmpty);
      body.image = contribCanvas.export();
      body.from = $('#c-base').value || null;
    }
    const res = await act('custom', body, true);
    if (res === true) { toast(T.cAdded); closeContrib(); }
    else msg.textContent = errText(res);
  });

  // ================= HOME & JOIN =================
  let joinAvatar = Math.floor(Math.random() * AV.length);
  let joinImage = '';

  function home() {
    if (packaged && !params.has('room')) return createRoom();
    screen = home;
    document.body.classList.remove('is-tv');
    contribButton();
    const T = t();
    $('#room-mark').textContent = '';
    paintHeader();
    A.innerHTML = `<section class="home">
      <h1 class="logo">MASA<span>!</span></h1>
      <p class="lead">${T.tagline}</p>
      <div class="cards">
        <button class="card-btn" data-act="tv" data-auto>📺<b>${T.tvBtn}</b><small>${T.tvBtnSub}</small></button>
        <form class="card-btn" data-form="code">📱<b>${T.joinBtn}</b>
          <input id="code" maxlength="5" placeholder="${T.codePh}" autocomplete="off" autocapitalize="characters" value="${esc(params.get('room') || '')}" aria-label="${T.codePh}">
          <button class="btn primary">${T.cont}</button></form>
      </div>
      <details class="adv"><summary>${T.adv}</summary>
        <form data-form="api" class="stack"><input id="api" placeholder="http://192.168.1.20:4173/api" value="${esc(store.get('masa.api') || '')}"><button class="btn sm">${T.save}</button></form>
        <p class="tiny">${T.advNote(esc(apiBase()))}</p></details>
    </section>`;
    A.querySelector('[data-auto]')?.focus();
  }

  function joinForm(code) {
    screen = () => { const n = $('#name')?.value; joinForm(code); if (n) $('#name').value = n; };
    const T = t();
    paintHeader();
    A.innerHTML = `<section class="phone join">
      <p class="eyebrow">${T.room(esc(code))}</p><h1>${T.whoPlaying}</h1>
      <form class="stack" data-form="join" data-code="${esc(code)}">
        <label class="photo-add ${joinImage ? 'has' : ''}">${joinImage ? `<img src="${joinImage}" alt="">` : `<span class="cam">📷</span><b>${T.tapPhoto}</b>`}<input id="jcam" type="file" accept="image/*" hidden></label>
        ${joinImage ? `<button type="button" class="link" data-act="photo">${T.selfieRetake}</button>` : ''}
        <p class="tiny">${T.selfieNote}</p>
        <input id="name" maxlength="16" placeholder="${T.namePh}" autocomplete="nickname" required value="${esc(store.get('masa.name') || '')}">
        ${joinImage ? `<button class="btn primary">${T.sit}</button>` : `<button type="button" class="btn primary" data-act="photo">${T.selfieNew}</button><button class="link">${T.noPhoto}</button>`}
      </form></section>`;
    $('#jcam').onchange = async e => {
      if (!e.target.files[0]) return;
      try { joinImage = await fileToImage(e.target.files[0], 560); } catch { toast(t().photoFail); }
      screen();
    };
  }

  async function createRoom() {
    screen = createRoom;
    const T = t();
    document.body.classList.add('is-tv');
    A.innerHTML = `<section class="home"><h1 class="logo">MASA<span>!</span></h1><p class="lead">${T.preparing}</p></section>`;
    try {
      const j = await call('/rooms', { length: 'normal', lang: prefLang() }, '');
      S = { code: j.code, token: j.token, tv: true, joinBase: j.joinBase };
      store.set('masa.session', S);
      history.replaceState(null, '', location.pathname + '?tv=1');
      apply(j);
      poll();
    } catch (e) {
      A.innerHTML = `<section class="home"><h1 class="logo">MASA<span>!</span></h1><p class="lead">${errText(e)}</p>
        <button class="btn primary" data-act="retry" data-auto>${T.retry}</button><button class="btn" data-act="home">${T.homeBtn}</button></section>`;
      A.querySelector('[data-auto]')?.focus();
    }
  }

  // What this device can do; the round picker uses it to avoid camera/microphone rounds nobody can play.
  async function deviceCaps() {
    const caps = { cam: true, mic: !!navigator.mediaDevices?.getUserMedia };
    try { if ((await navigator.permissions?.query({ name: 'microphone' }))?.state === 'denied') caps.mic = false; } catch {}
    return caps;
  }

  // ---------- header controls ----------
  function paintHeader() {
    const T = t();
    const langs = Object.keys(TEXT);
    $('#lang-button').textContent = langs[(langs.indexOf(lang()) + 1) % langs.length].toUpperCase();
    $('#lang-button').title = $('#lang-button').ariaLabel = TEXT[langs[(langs.indexOf(lang()) + 1) % langs.length]].langName;
    $('#sfx-button').textContent = audio?.enabled() ? '🔊' : '🔇';
    $('#music-button').setAttribute('aria-pressed', !!audio?.musicEnabled());
    $('#speak-button').setAttribute('aria-pressed', speakOn());
    $('#sfx-button').title = T.sfx;
    $('#music-button').title = T.music;
    $('#speak-button').title = T.speak;
    // TV and captain can close the room from any screen.
    const close = $('#close-button');
    close.classList.toggle('hidden', !(R && R.canControl));
    if (!close.classList.contains('armed')) { close.textContent = '🗑️'; close.title = close.ariaLabel = T.closeRoom; }
  }

  $('#lang-button').onclick = () => {
    const langs = Object.keys(TEXT);
    const nextLang = langs[(langs.indexOf(lang()) + 1) % langs.length];
    if (R) {
      if (R.phase === 'lobby' && R.canControl) act('settings', { lang: nextLang });
      else toast(t().langCaptain);
      return;
    }
    store.set('masa.lang', nextLang);
    document.documentElement.lang = nextLang;
    paintHeader();
    screen?.();
  };
  $('#sfx-button').onclick = () => { audio?.setEnabled(!audio.enabled()); paintHeader(); };
  // Two taps: the first arms the button for 4 seconds, the second wipes the room.
  $('#close-button').onclick = () => {
    const b = $('#close-button');
    if (!b.classList.contains('armed')) {
      b.classList.add('armed');
      b.textContent = t().closeSure;
      clearTimeout(b._t);
      b._t = setTimeout(() => { b.classList.remove('armed'); paintHeader(); }, 4000);
      return;
    }
    clearTimeout(b._t);
    b.classList.remove('armed');
    act('close');
  };
  $('#music-button').onclick = () => { audio?.setMusicEnabled(!audio.musicEnabled()); paintHeader(); };
  $('#speak-button').onclick = () => {
    store.set('masa.speak', !speakOn());
    if (!speakOn()) globalThis.speechSynthesis?.cancel();
    paintHeader();
  };

  // ---------- events ----------
  const submitSkip = () => act('answer', { skip: true, value: null });
  const handlers = {
    tv: () => { store.set('masa.session', null); S = {}; createRoom(); },
    retry: () => createRoom(),
    home: () => { history.replaceState(null, '', location.pathname); home(); },
    photo: () => $('#jcam')?.click(),
    start: () => act('start'),
    next: () => act('next'),
    again: () => act('again'),
    close: () => act('close'),
    len: b => act('settings', { length: b.dataset.v }),
    mode: b => act('settings', { mode: b.dataset.v }),
    lang: b => act('settings', { lang: b.dataset.v }),
    kick: b => act('remove', { id: b.dataset.id }),
    leave: async () => { if (!confirm(t().leaveSure)) return; await act('leave', {}, true); leave(); },
    contrib: () => openContrib(),
    joker: b => { jokerOn = !jokerOn; b.classList.toggle('on', jokerOn); b.setAttribute('aria-pressed', jokerOn); },
    ans: b => submit(b.hasAttribute('data-int') ? Number(b.dataset.v) : b.dataset.v),
    skip: () => submitSkip(),
    'sketch-on': () => { sketchMode = true; lastKey = ''; draw(); },
    'sketch-off': () => { sketchMode = false; lastKey = ''; draw(); },
    'send-canvas': () => canvasApi && submit(canvasApi.export()),
    'send-photo': () => photo && submit(photo),
    'band-rec': b => { b.disabled = true; take = null; recordTake().catch(() => toast(t().bandNoAudio)); },
    'band-listen': () => take && new Audio(take.url).play().catch(() => {}),
    'band-send': () => take && submit(take.wav),
    'band-play': () => bandPlayer(true),
    flag: b => { const id = b.dataset.v; flags.has(id) ? flags.delete(id) : flags.add(id); lastKey = ''; draw(); },
    'flags-send': () => submit([...flags])
  };

  async function submit(value) {
    if (await act('answer', { value, joker: jokerOn }) === true) {
      sfx('submit');
      navigator.vibrate?.(30);
    }
  }

  A.addEventListener('click', e => {
    const b = e.target.closest('[data-act]');
    if (!b || b.disabled) return;
    e.preventDefault();
    handlers[b.dataset.act]?.(b);
  });

  A.addEventListener('submit', async e => {
    e.preventDefault();
    const f = e.target;
    const T = t();
    if (f.dataset.form === 'code') {
      const code = $('#code').value.trim().toUpperCase();
      if (!/^[A-Z2-9]{5}$/.test(code)) return toast(T.codeLen);
      history.replaceState(null, '', location.pathname + '?room=' + code);
      joinForm(code);
    } else if (f.dataset.form === 'api') {
      store.set('masa.api', $('#api').value.trim() || null);
      toast(T.saved);
      home();
    } else if (f.dataset.form === 'text') {
      const v = $('#text').value.trim();
      if (v) submit(v);
    } else if (f.dataset.form === 'num') {
      const r = readNumber($('#num').value, R.data.decimals);
      if (!r.ok) { $('#num-msg').textContent = r.msg; $('#num-msg').classList.add('bad'); return; }
      submit($('#num').value);
    } else if (f.dataset.form === 'join') {
      if (busy) return;
      const name = $('#name').value.trim();
      if (!name) return toast(T.err.name);
      busy = true;
      try {
        const code = f.dataset.code;
        const j = await call('/rooms/' + code + '/join', { name, avatar: joinAvatar, image: joinImage || undefined, caps: await deviceCaps() }, '');
        store.set('masa.name', name);
        S = { code, token: j.token, tv: false };
        store.set('masa.session', S);
        sfx('join');
        apply(j);
        poll();
      } catch (err) {
        toast(errText(err));
      } finally {
        busy = false;
      }
    }
  });

  // TV remotes send arrow keys: move focus to the nearest button in that direction.
  document.addEventListener('keydown', e => {
    const dir = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.key];
    if (!dir || /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName)) return;
    const items = [...document.querySelectorAll('button:not([disabled]), input, summary')].filter(x => x.offsetParent);
    const cur = document.activeElement;
    if (!items.includes(cur)) { items[0]?.focus(); return e.preventDefault(); }
    const c = cur.getBoundingClientRect();
    const cx = c.left + c.width / 2, cy = c.top + c.height / 2;
    let best = null, bestScore = Infinity;
    for (const it of items) {
      if (it === cur) continue;
      const r = it.getBoundingClientRect();
      const dx = r.left + r.width / 2 - cx, dy = r.top + r.height / 2 - cy;
      const along = dx * dir[0] + dy * dir[1];
      if (along <= 0) continue;
      const score = along + Math.abs(dx * dir[1] + dy * dir[0]) * 2;
      if (score < bestScore) { bestScore = score; best = it; }
    }
    if (best) { best.focus(); e.preventDefault(); }
  });

  document.addEventListener('visibilitychange', () => { if (!document.hidden && S.code) poll(); });
  // Keep phone and TV screens awake while a room is open.
  const wake = () => navigator.wakeLock?.request('screen').catch(() => {});
  document.addEventListener('visibilitychange', () => { if (!document.hidden) wake(); });
  wake();

  // ---------- boot ----------
  const roomParam = (params.get('room') || '').toUpperCase();
  const wantsTv = params.has('tv') || (packaged && !roomParam);
  paintHeader();
  if (S.code && !!S.tv === wantsTv && (!roomParam || roomParam === S.code)) poll();
  else if (wantsTv) createRoom();
  else if (/^[A-Z2-9]{5}$/.test(roomParam)) joinForm(roomParam);
  else home();
})();
