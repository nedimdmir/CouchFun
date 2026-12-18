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

  // The MASA! mark: the word standing on a round wooden table, drawn here so it uses the bundled Baloo 2 font.
  const LOGO = `<svg class="mark" viewBox="0 0 400 170" role="img" aria-label="MASA!"><defs>
    <linearGradient id="mk-wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c8864a"/><stop offset=".45" stop-color="#8a5228"/><stop offset="1" stop-color="#5a3216"/></linearGradient>
    <linearGradient id="mk-leg" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#4a2a12"/><stop offset=".5" stop-color="#7a4520"/><stop offset="1" stop-color="#4a2a12"/></linearGradient></defs>
    <rect x="96" y="128" width="16" height="38" rx="5" fill="url(#mk-leg)"/><rect x="288" y="128" width="16" height="38" rx="5" fill="url(#mk-leg)"/>
    <ellipse cx="200" cy="134" rx="186" ry="16" fill="#2a1608" opacity=".55"/>
    <ellipse cx="200" cy="126" rx="186" ry="20" fill="url(#mk-wood)"/><ellipse cx="200" cy="121" rx="170" ry="10" fill="#e3a465" opacity=".45"/>
    <g font-family="'Baloo 2', system-ui, sans-serif" font-weight="800" font-size="118" text-anchor="middle">
      <text x="204" y="122" fill="#1b1433" opacity=".45">MASA<tspan>!</tspan></text>
      <text x="200" y="116" fill="#fff8ec" stroke="#2a1f4d" stroke-width="11" stroke-linejoin="round" paint-order="stroke">MASA<tspan fill="#ffbe0b">!</tspan></text></g>
    <g opacity=".95"><rect x="24" y="22" width="12" height="7" rx="2" fill="#ff5d8f" transform="rotate(-24 30 25)"/><rect x="360" y="34" width="12" height="7" rx="2" fill="#06d6a0" transform="rotate(30 366 37)"/>
    <circle cx="372" cy="92" r="5" fill="#4cc9f0"/><circle cx="20" cy="84" r="4" fill="#ffbe0b"/></g></svg>`;
  const brand = $('.brand');
  if (brand) brand.innerHTML = LOGO;
  const AV = ['🦊', '🐼', '🐸', '🦁', '🐙', '🦄', '🐵', '🐧', '🐯', '🐨', '🦉', '🐝'];
  const COL = ['#ff7a59', '#7bd389', '#4cc9f0', '#ffbe0b', '#f15bb5', '#9b5de5', '#00bbf9', '#fb5607', '#06d6a0', '#ef476f', '#8ac926', '#ffca3a'];
  const FOCUS = ['guess', 'rather', 'truth', 'scale'];
  const ABOUT = [...FOCUS, 'label', 'picture', 'draw', 'word', 'caption', 'sketch'];
  // A "label" card is a focus question or a consensus one; the card decides.
  const PICK_PLAYER = ['who', 'author', 'buyer', 'zoom', 'impostor'];
  const num = n => Number(n).toLocaleString(lang(), { maximumFractionDigits: 3 });
  const story = lines => `<div class="story"><b>${t().storyTitle}</b>${lines.map(l => `<p>${esc(l)}</p>`).join('')}</div>`;
  const product = p => `<div class="product"><div class="p-emoji">${p.emoji}</div><div><h2>${esc(p.name)}</h2><p>${esc(p.desc)}</p><span class="price">🏷️ ${esc(p.price)}</span></div></div>`;
  const elapsed = () => Math.max(0, R.timer - remaining() / 1000);
  // Reads a typed number the way the room's language writes it: "1234,5" in Turkish, "1234.5" in English.
  function parseGuess(raw, decimals) {
    const T = t(), comma = ['tr', 'de', 'es', 'fr'].includes(lang());
    // Arabic-Indic digits and the Arabic decimal mark (٫) count like 0-9 and the dot.
    const s = String(raw).replace(/\s/g, '').replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/٫/g, '.').replace(/٬/g, ',');
    const sep = comma ? ',' : '.', other = comma ? '.' : ',';
    if (!s) return { error: T.numBad };
    if (s.includes(other)) return { error: T.numSep };
    if (!(comma ? /^-?\d+(,\d+)?$/ : /^-?\d+(\.\d+)?$/).test(s)) return { error: T.numBad };
    const n = Number(s.replace(sep, '.'));
    if (decimals === 0 && !Number.isInteger(n)) return { error: T.numWhole };
    return { value: n };
  }
  const isFocusQ = (k, d) => FOCUS.includes(k) || (k === 'label' && d?.mode === 'focus');
  const CAMERA = ['selfie', 'mimic'];
  const GALLERY = ['word', 'caption', 'write', 'draw', 'selfie', 'mimic', 'final'];

  // ---------- storage, language ----------
  const store = {
    get: k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } },
    set: (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch {} }
  };
  const browserLang = (navigator.language || 'tr').slice(0, 2);
  // Arabic reads right to left; everything else here left to right.
  const setDocLang = l => { document.documentElement.lang = l; document.documentElement.dir = l === 'ar' ? 'rtl' : 'ltr'; };
  const prefLang = () => store.get('masa.lang') || (TEXT[browserLang] ? browserLang : 'tr');
  const lang = () => (R?.lang && TEXT[R.lang] ? R.lang : prefLang());
  const t = () => TEXT[lang()];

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
  let PR = null, pRev = 0;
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

  // Pictures arrive as ids; each is fetched once with this player's token and kept in memory for this room only.
  const pics = new Map(), ready = new Map();
  const isPic = v => typeof v === 'string' && v.startsWith('m_');
  function pic(id) {
    if (!isPic(id)) return Promise.resolve(id || '');
    if (!pics.has(id)) {
      pics.set(id, fetch(apiBase() + '/rooms/' + S.code + '/media/' + id, { headers: { Authorization: 'Bearer ' + S.token }, cache: 'no-store' })
        .then(r => r.ok ? r.text() : Promise.reject())
        .then(u => { ready.set(id, u); return u; })
        .catch(() => { pics.delete(id); return ''; })); // retried on the next render
    }
    return pics.get(id);
  }
  const srcOf = v => isPic(v) ? `data-pic="${esc(v)}"${ready.has(v) ? ` src="${ready.get(v)}"` : ''}` : `src="${esc(v)}"`;
  const hydrate = () => document.querySelectorAll('img[data-pic]:not([src])').forEach(el => pic(el.dataset.pic).then(u => { if (u) el.src = u; }));

  // Long names first shrink (down to 70%), then wrap anywhere, so they never spill out of their box.
  function fitNames() {
    for (const el of document.querySelectorAll('.nm')) {
      el.style.fontSize = '';
      el.classList.remove('wrap');
      for (let f = 0.94; el.scrollWidth > el.clientWidth + 1 && f >= 0.7; f -= 0.06) el.style.fontSize = f + 'em';
      if (el.scrollWidth > el.clientWidth + 1) el.classList.add('wrap');
    }
  }
  let fitTimer;
  addEventListener('resize', () => { clearTimeout(fitTimer); fitTimer = setTimeout(fitNames, 150); });

  function apply(j) {
    if (!j?.state) return;
    if (j.rev != null && rev && j.rev < rev) return;
    R = j.state;
    R.players.forEach(p => pic(p.image));
    rev = j.rev;
    offset = R.now - Date.now();
    if (j.joinBase) S.joinBase = j.joinBase;
    screen = null;
    draw();
  }

  function applyPlayer(j) {
    if (!j?.state) return;
    if (j.rev != null && pRev && j.rev < pRev) return;
    PR = j.state;
    PR.players.forEach(p => pic(p.image));
    pRev = j.rev;
    offset = PR.now - Date.now();
    drawDock();
  }

  async function poll() {
    clearTimeout(pollTimer);
    if (!S.code) return;
    try {
      const reqs = [call('/rooms/' + S.code + '?rev=' + rev)];
      if (S.tv && S.playerToken) {
        reqs.push(
          call('/rooms/' + S.code + '?rev=' + pRev, undefined, S.playerToken)
            .catch(e => {
              if (e.status === 403) {
                S.playerToken = null; PR = null; pRev = 0; dockJoin = false; dockOpen = false;
                store.set('masa.session', S);
                drawDock();
              }
              return null;
            })
        );
      }
      const [tvRes, pRes] = await Promise.all(reqs);
      if (pRes) applyPlayer(pRes);
      apply(tvRes);
      fails = 0;
      $('#net').classList.add('hidden');
    } catch (e) {
      if (e.status === 403 || e.status === 404) return leave(e.status === 404 ? t().roomGone : t().sessionGone);
      if (++fails > 2) { $('#net').textContent = t().net; $('#net').classList.remove('hidden'); }
    }
    pollTimer = setTimeout(poll, document.hidden ? 3000 : 500);
  }

  async function act(type, extra = {}, asPlayer = false) {
    const usePlayer = !!(asPlayer && S.tv && S.playerToken && PR);
    const state = usePlayer ? PR : R;
    const tok = usePlayer ? S.playerToken : S.token;
    if (busy || !state || !tok) return false;
    busy = true;
    try {
      const j = await call('/rooms/' + S.code + '/action', { type, ...extra, turn: state.turn, op: uid() }, tok);
      if (j?.closed) { leave(t().wiped); return true; }
      if (usePlayer) { applyPlayer(j); setTimeout(poll, 10); }
      else apply(j);
      return true;
    } catch (e) {
      if (e.message === 'stale' || e.message === 'submitted') { poll(); return false; }
      toast(errText(e));
      return false;
    } finally {
      busy = false;
    }
  }

  function leave(msg) {
    clearTimeout(pollTimer);
    S = {};
    rev = 0;
    PR = null; pRev = 0;
    store.set('masa.session', null);
    R = null;
    closeSheet();
    hideDock();
    globalThis.MasaStorm?.reset();
    globalThis.MasaOkey?.reset();
    pics.clear();
    ready.clear();
    lastKey = '';
    tvKey = '';
    tvSceneKey = '';
    audio?.music(null);
    if (msg) toast(msg);
    history.replaceState(null, '', location.pathname);
    home();
  }

  // ---------- helpers ----------
  function toast(msg) {
    const el = $('#toast');
    el.textContent = msg;
    el.classList.remove('hidden');
    clearTimeout(el._t);
    el._t = setTimeout(() => el.classList.add('hidden'), 2800);
  }

  const pl = id => R?.players.find(p => p.id === id);
  const face = (p, cls = '') => !p ? '' : p.image
    ? `<img class="face ${cls}" ${srcOf(p.image)} alt="${esc(p.name)}">`
    : `<span class="face ${cls}" style="background:${COL[p.avatar % COL.length]}" role="img" aria-label="${esc(p.name)}">${AV[p.avatar % AV.length]}</span>`;
  const chip = p => p ? `<span class="chip">${face(p, 'xs')}<span class="nm">${esc(p.name)}</span></span>` : '';
  const nm = id => esc(pl(id)?.name);
  const timer = () => R?.deadline ? '<div class="timer" aria-hidden="true"><i></i><b></b></div>' : '';
  const isMe = id => R && R.me === id;
  const focusName = () => isMe(R.data.focus) ? t().you : nm(R.data.focus);
  const remaining = () => Math.max(0, (R?.deadline || 0) - (Date.now() + offset));
  const isEmoji = s => !/[a-zA-ZğüşöçıİĞÜŞÖÇ]/.test(s);
  // Funhouse-mirror effects for selfies on the TV reveal; each photo gets one, picked from its key so re-renders keep it.
  // The wave needs an SVG filter, which weak TVs can't afford, so low-power mode only gets the stretches.
  const media = g => g.img ? `<img ${srcOf(g.img)} alt="">` : `<blockquote>${esc(g.text)}</blockquote>`;

  let lastSec = -1;
  function updateTimers() {
    if (!R?.deadline) return;
    const ms = remaining();
    for (const el of document.querySelectorAll('.timer')) {
      el.querySelector('b').textContent = Math.ceil(ms / 1000);
      el.querySelector('i').style.width = Math.min(100, (ms / (R.timer * 1000)) * 100) + '%';
      el.classList.toggle('low', ms < 5500);
    }
    if (R.game === 'storm' || R.game === 'okey') return;
    autoSend(ms);
    const sec = Math.ceil(ms / 1000);
    if (S.tv && sec !== lastSec && sec > 0 && sec <= 5 && R.needed?.length) sfx('tick');
    lastSec = sec;
  }
  setInterval(updateTimers, 250);

  // When time is nearly up, hand in whatever the player has made instead of losing it.
  let autoSentTurn = -1;
  function autoSend(ms) {
    const asDock = !!(S.tv && S.playerToken && PR);
    const st = asDock ? PR : R;
    const api = asDock ? dockCanvasApi : canvasApi;
    const root = asDock ? dockBody : A;
    if (busy || (!asDock && S.tv) || !st || st.game === 'storm' || st.game === 'okey' || st.mine || ms > (st.phase === 'fast' ? 1200 : 2500) || autoSentTurn === st.turn || !st.needed?.includes(st.me)) return;
    let value = null;
    if (api?.dirty()) value = api.export();
    else if (['word', 'caption', 'write', 'fast', 'story'].includes(st.phase)) value = $('#text', root)?.value.trim() || null;
    else if (st.phase === 'estimate') value = parseGuess($('#num', root)?.value || '', st.data.decimals).value ?? null;
    else if (['selfie', 'mimic'].includes(st.phase)) value = photo || null;
    if (value == null) return;
    autoSentTurn = st.turn;
    submit(value, asDock);
  }

  // Avatar as a picture, so people without a selfie still get drawn on.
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
    let cur = c;
    for (let step = 0; step < 4; step++) {
      let q = 0.85;
      let out = cur.toDataURL('image/jpeg', q);
      while (out.length > max && q > 0.25) out = cur.toDataURL('image/jpeg', (q -= 0.1));
      if (out.length <= max || Math.max(cur.width, cur.height) <= 96) return out;
      const next = document.createElement('canvas');
      next.width = Math.max(1, Math.round(cur.width * 0.75));
      next.height = Math.max(1, Math.round(cur.height * 0.75));
      next.getContext('2d').drawImage(cur, 0, 0, next.width, next.height);
      cur = next;
    }
    return cur.toDataURL('image/jpeg', 0.25);
  }

  // Keeps the photo's own shape (no crop); only the long side is scaled down.
  // A front-camera shot is saved the way others see you, the opposite of the mirrored preview you posed in:
  // flip it back so a selfie looks the way it did on screen.
  async function fileToImage(file, max = 512, mirror = false) {
    const url = URL.createObjectURL(file);
    try {
      const img = await loadImg(url);
      const k = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
      const c = document.createElement('canvas');
      c.width = Math.max(1, Math.round(img.naturalWidth * k));
      c.height = Math.max(1, Math.round(img.naturalHeight * k));
      const g = c.getContext('2d');
      if (mirror) { g.translate(c.width, 0); g.scale(-1, 1); }
      g.drawImage(img, 0, 0, c.width, c.height);
      return exportCanvas(c, 60000);
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  const loadImg = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
  // a selfie taken on a phone with the front camera (desktop "capture" opens a file picker: leave those alone)
  const selfieInput = input => input.hasAttribute('capture') && matchMedia('(pointer: coarse)').matches;

  // On a PC (the host who also plays) a camera button would only open a file picker: open the webcam instead.
  // The shot goes back through the same file input, so filters and props work exactly as on a phone.
  document.addEventListener('click', e => {
    const input = e.target;
    if (!(input instanceof HTMLInputElement) || input.type !== 'file' || !input.hasAttribute('capture') || input.dataset.picker) return;
    if (matchMedia('(pointer: coarse)').matches || !navigator.mediaDevices?.getUserMedia) return;
    e.preventDefault();
    webcam(input);
  }, true);
  async function webcam(input) {
    const T = t();
    let stream;
    try { stream = await navigator.mediaDevices.getUserMedia({ video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: 'user' }, audio: false }); }
    catch { input.dataset.picker = '1'; input.click(); delete input.dataset.picker; return; } // no camera or no permission: the file picker
    const box = document.createElement('div');
    box.className = 'webcam';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-label', T.openCam);
    box.innerHTML = `<div class="webcam-card"><video autoplay playsinline muted></video><b class="webcam-count" aria-live="polite"></b>
      <div class="webcam-bar"><button type="button" class="btn" data-w="x">✕</button><button type="button" class="btn primary webcam-shot" data-w="shot">📸 ${T.snap}</button>
      <button type="button" class="btn" data-w="file">${T.fromGallery}</button></div></div>`;
    document.body.append(box);
    const video = box.querySelector('video');
    video.srcObject = stream;
    const close = () => { stream.getTracks().forEach(tr => tr.stop()); box.remove(); removeEventListener('keydown', key); };
    const shoot = async () => {
      // a 3-2-1 so the player can pose, then the frame as seen in the mirror-like preview
      const count = box.querySelector('.webcam-count');
      for (const n of [3, 2, 1]) { count.textContent = n; await new Promise(r => setTimeout(r, 700)); }
      count.textContent = '';
      box.classList.add('flash');
      const c = document.createElement('canvas');
      c.width = video.videoWidth; c.height = video.videoHeight;
      const g = c.getContext('2d');
      g.translate(c.width, 0); g.scale(-1, 1);
      g.drawImage(video, 0, 0);
      const blob = await new Promise(r => c.toBlob(r, 'image/jpeg', .92));
      close();
      const dt = new DataTransfer();
      dt.items.add(new File([blob], 'webcam.jpg', { type: 'image/jpeg' }));
      input.files = dt.files;
      input.dispatchEvent(new Event('change', { bubbles: true }));
    };
    const key = e => { if (e.key === 'Escape') close(); if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); shoot(); } };
    addEventListener('keydown', key);
    box.onclick = e => {
      const w = e.target.closest('[data-w]')?.dataset.w;
      if (w === 'x') close();
      if (w === 'shot') { e.target.disabled = true; shoot(); }
      if (w === 'file') { close(); input.dataset.picker = '1'; input.click(); delete input.dataset.picker; }
    };
    box.querySelector('.webcam-shot').focus();
  }

  // Photo filters and props the player picks on the phone; baked into the picture so TV and phone show the exact same shot.
  const PHOTO_FX = ['none', 'pop', 'bw', 'old', 'cool', 'bulge', 'pinch', 'swirl', 'mirror', 'tall', 'wide', 'wave', 'comic', 'pixel'];
  const PHOTO_PROPS = ['none', 'polaroid', 'crown', 'shades', 'hat', 'hearts', 'fire', 'stars'];
  const PROP_ICON = { none: '∅', polaroid: '🖼️', crown: '👑', shades: '🕶️', hat: '🎩', hearts: '💖', fire: '🔥', stars: '✨' };

  function warpPixels(g, w, h, fn) {
    const src = g.getImageData(0, 0, w, h), out = g.createImageData(w, h);
    const s = src.data, o = out.data;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const [sx, sy] = fn(x, y, w, h);
        const ix = Math.min(w - 1, Math.max(0, Math.round(sx)));
        const iy = Math.min(h - 1, Math.max(0, Math.round(sy)));
        const dst = (y * w + x) * 4, srcIdx = (iy * w + ix) * 4;
        o[dst] = s[srcIdx]; o[dst + 1] = s[srcIdx + 1]; o[dst + 2] = s[srcIdx + 2]; o[dst + 3] = 255;
      }
    }
    g.putImageData(out, 0, 0);
  }

  function drawStar(g, cx, cy, r, spikes = 4, inner = 0.42) {
    g.beginPath();
    for (let i = 0; i < spikes * 2; i++) {
      const rad = i % 2 ? r * inner : r;
      const a = (i * Math.PI) / spikes - Math.PI / 2;
      g[i ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * rad, cy + Math.sin(a) * rad);
    }
    g.closePath();
    g.fill();
  }

  function drawHeart(g, cx, cy, s) {
    g.beginPath();
    g.moveTo(cx, cy + s * 0.35);
    g.bezierCurveTo(cx - s * 0.9, cy - s * 0.2, cx - s * 0.55, cy - s * 0.95, cx, cy - s * 0.32);
    g.bezierCurveTo(cx + s * 0.55, cy - s * 0.95, cx + s * 0.9, cy - s * 0.2, cx, cy + s * 0.35);
    g.fill();
  }

  function drawProp(g, w, h, prop) {
    if (!prop || prop === 'none') return;
    const s = Math.min(w, h);
    g.save();
    if (prop === 'polaroid') {
      const snap = document.createElement('canvas');
      snap.width = w; snap.height = h;
      snap.getContext('2d').drawImage(g.canvas, 0, 0);
      g.fillStyle = '#f8f5ec';
      g.fillRect(0, 0, w, h);
      const pad = Math.round(s * 0.065), bot = Math.round(s * 0.2);
      const iw = w - pad * 2, ih = h - pad - bot;
      g.fillStyle = '#14172a';
      g.fillRect(pad - 2, pad - 2, iw + 4, ih + 4);
      g.drawImage(snap, pad, pad, iw, ih);
      g.fillStyle = 'rgba(255, 224, 130, 0.72)';
      g.save();
      g.translate(w * 0.5, pad * 0.45);
      g.rotate(-0.04);
      g.fillRect(-w * 0.14, -pad * 0.36, w * 0.28, pad * 0.72);
      g.restore();
      g.fillStyle = '#ff5d8f';
      drawHeart(g, w * 0.5, h - bot * 0.48, s * 0.032);
    } else if (prop === 'crown') {
      g.translate(w * 0.5, h * 0.13);
      g.rotate(-0.07);
      const cw = s * 0.34, ch = s * 0.18;
      g.fillStyle = '#ffd166';
      g.strokeStyle = '#6b3e00';
      g.lineWidth = Math.max(2, s * 0.014);
      g.beginPath();
      g.moveTo(-cw * 0.5, ch * 0.45);
      g.lineTo(-cw * 0.55, -ch * 0.35);
      g.lineTo(-cw * 0.22, ch * 0.05);
      g.lineTo(0, -ch * 0.55);
      g.lineTo(cw * 0.22, ch * 0.05);
      g.lineTo(cw * 0.55, -ch * 0.35);
      g.lineTo(cw * 0.5, ch * 0.45);
      g.closePath();
      g.fill();
      g.stroke();
      for (const [gx, gy, col] of [[-cw * 0.3, ch * 0.2, '#ff5d8f'], [0, ch * 0.12, '#00bbf9'], [cw * 0.3, ch * 0.2, '#2ec4b6']]) {
        g.fillStyle = col;
        g.beginPath(); g.arc(gx, gy, s * 0.022, 0, Math.PI * 2); g.fill();
      }
    } else if (prop === 'shades') {
      const y = h * 0.36, gw = s * 0.24, gh = s * 0.12, gap = s * 0.045;
      g.fillStyle = '#111422';
      g.strokeStyle = '#ffffff';
      g.lineWidth = Math.max(2, s * 0.012);
      for (const sx of [w * 0.5 - gap - gw, w * 0.5 + gap]) {
        g.beginPath();
        g.roundRect ? g.roundRect(sx, y, gw, gh, s * 0.028) : g.rect(sx, y, gw, gh);
        g.fill();
        g.stroke();
        g.fillStyle = 'rgba(255,255,255,0.42)';
        g.fillRect(sx + gw * 0.18, y + gh * 0.18, gw * 0.22, gh * 0.22);
        g.fillStyle = '#111422';
      }
      g.fillRect(w * 0.5 - gap, y + gh * 0.22, gap * 2, s * 0.025);
    } else if (prop === 'hat') {
      g.translate(w * 0.5, h * 0.14);
      g.rotate(0.06);
      g.fillStyle = '#181a2a';
      g.strokeStyle = '#090a12';
      g.lineWidth = Math.max(2, s * 0.012);
      g.fillRect(-s * 0.16, -s * 0.12, s * 0.32, s * 0.18);
      g.strokeRect(-s * 0.16, -s * 0.12, s * 0.32, s * 0.18);
      g.fillStyle = '#ff5d8f';
      g.fillRect(-s * 0.16, s * 0.01, s * 0.32, s * 0.045);
      g.fillStyle = '#181a2a';
      g.beginPath(); g.ellipse(0, s * 0.065, s * 0.27, s * 0.036, 0, 0, Math.PI * 2); g.fill(); g.stroke();
    } else if (prop === 'hearts') {
      for (const [hx, hy, hs, col, rot] of [
        [w * 0.16, h * 0.2, s * 0.09, '#ff5d8f', -0.25],
        [w * 0.84, h * 0.18, s * 0.075, '#ff85a1', 0.22],
        [w * 0.14, h * 0.8, s * 0.07, '#ff70a6', 0.18],
        [w * 0.85, h * 0.82, s * 0.095, '#ff477e', -0.2],
        [w * 0.5, h * 0.1, s * 0.055, '#ffd166', 0]
      ]) {
        g.save(); g.translate(hx, hy); g.rotate(rot); g.fillStyle = col;
        drawHeart(g, 0, 0, hs); g.restore();
      }
    } else if (prop === 'fire') {
      const grad = g.createLinearGradient(0, h * 0.62, 0, h);
      grad.addColorStop(0, 'rgba(255,90,30,0)');
      grad.addColorStop(1, 'rgba(255,60,20,0.45)');
      g.fillStyle = grad; g.fillRect(0, h * 0.62, w, h * 0.38);
      for (let i = 0; i < 9; i++) {
        const fx = (i + 0.5) * (w / 9), fh = s * (0.14 + (i % 3) * 0.045);
        g.fillStyle = i % 2 ? '#ff6b2b' : '#ff9f1c';
        g.beginPath();
        g.moveTo(fx - s * 0.08, h);
        g.quadraticCurveTo(fx - s * 0.04, h - fh * 0.7, fx, h - fh);
        g.quadraticCurveTo(fx + s * 0.04, h - fh * 0.7, fx + s * 0.08, h);
        g.fill();
        g.fillStyle = '#ffe066';
        g.beginPath();
        g.moveTo(fx - s * 0.04, h);
        g.quadraticCurveTo(fx, h - fh * 0.55, fx + s * 0.04, h);
        g.fill();
      }
    } else if (prop === 'stars') {
      for (const [sx, sy, sr, col] of [
        [w * 0.15, h * 0.16, s * 0.075, '#ffd166'],
        [w * 0.85, h * 0.18, s * 0.085, '#00bbf9'],
        [w * 0.24, h * 0.28, s * 0.04, '#ffffff'],
        [w * 0.78, h * 0.78, s * 0.075, '#ffd166'],
        [w * 0.16, h * 0.82, s * 0.065, '#ff5d8f'],
        [w * 0.5, h * 0.09, s * 0.055, '#ffe66d']
      ]) {
        g.fillStyle = col;
        drawStar(g, sx, sy, sr, 4, 0.36);
      }
    }
    g.restore();
  }

  function photoFx(img, key, max = 512, prop = 'none') {
    const k = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
    const w = Math.max(1, Math.round(img.naturalWidth * k)), h = Math.max(1, Math.round(img.naturalHeight * k));
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const g = c.getContext('2d');
    const W = img.naturalWidth, H = img.naturalHeight;
    if (key === 'tall') g.drawImage(img, 0, H * .17, W, H * .66, 0, 0, w, h); // the middle band stretched: a long face
    else if (key === 'wide') g.drawImage(img, W * .17, 0, W * .66, H, 0, 0, w, h); // a wide face
    else if (key === 'mirror') {
      const hw = Math.floor(w / 2);
      g.drawImage(img, 0, 0, W / 2, H, 0, 0, hw, h);
      g.save();
      g.translate(w, 0);
      g.scale(-1, 1);
      g.drawImage(img, 0, 0, W / 2, H, 0, 0, w - hw, h);
      g.restore();
    } else if (key === 'pixel') {
      const pw = Math.max(12, Math.round(w / 14)), ph = Math.max(12, Math.round(h / 14));
      const tmp = document.createElement('canvas');
      tmp.width = pw; tmp.height = ph;
      tmp.getContext('2d').drawImage(img, 0, 0, pw, ph);
      g.imageSmoothingEnabled = false;
      g.drawImage(tmp, 0, 0, w, h);
      g.imageSmoothingEnabled = true;
    } else if (key === 'wave') {
      g.drawImage(img, 0, 0, w, h);
      warpPixels(g, w, h, (x, y) => [x + Math.sin(y / h * Math.PI * 3) * w * .06, y]);
    } else if (key === 'bulge' || key === 'pinch' || key === 'swirl') {
      g.drawImage(img, 0, 0, w, h);
      const cx = w * 0.5, cy = h * 0.5, R = Math.min(w, h) * 0.48;
      warpPixels(g, w, h, (x, y) => {
        const dx = x - cx, dy = y - cy, r = Math.hypot(dx, dy);
        if (r >= R || r < 1e-3) return [x, y];
        const t = r / R;
        if (key === 'bulge') {
          const factor = 1 - 0.52 * (1 - t * t);
          return [cx + dx * factor, cy + dy * factor];
        }
        if (key === 'pinch') {
          const factor = 1 + 0.62 * (1 - t);
          return [cx + dx * factor, cy + dy * factor];
        }
        const a = (1 - t) * 2.5, ca = Math.cos(a), sa = Math.sin(a);
        return [cx + dx * ca - dy * sa, cy + dx * sa + dy * ca];
      });
    } else {
      g.drawImage(img, 0, 0, w, h);
      if (key === 'comic') {
        const d = g.getImageData(0, 0, w, h), p = d.data;
        const copy = new Uint8ClampedArray(p);
        for (let y = 0; y < h; y++) {
          for (let x = 0; x < w; x++) {
            const i = (y * w + x) * 4;
            const r = copy[i], gr = copy[i + 1], b = copy[i + 2];
            const rx = copy[(y * w + Math.min(w - 1, x + 2)) * 4 + 1];
            const ry = copy[(Math.min(h - 1, y + 2) * w + x) * 4 + 1];
            const edge = Math.abs(gr - rx) + Math.abs(gr - ry) > 46;
            if (edge) {
              p[i] = 18; p[i + 1] = 20; p[i + 2] = 36;
            } else {
              const l = .3 * r + .59 * gr + .11 * b;
              p[i] = Math.round(((l + (r - l) * 1.65)) / 52) * 52;
              p[i + 1] = Math.round(((l + (gr - l) * 1.65)) / 52) * 52;
              p[i + 2] = Math.round(((l + (b - l) * 1.65)) / 52) * 52;
            }
          }
        }
        g.putImageData(d, 0, 0);
      } else if (key !== 'none') {
        const d = g.getImageData(0, 0, w, h), p = d.data;
        for (let i = 0; i < p.length; i += 4) {
          const r = p[i], gr = p[i + 1], b = p[i + 2], l = .3 * r + .59 * gr + .11 * b;
          let v;
          if (key === 'bw') v = [l, l, l].map(x => (x - 128) * 1.15 + 128);
          else if (key === 'old') v = [l * 1.07 + 30, l * .95 + 14, l * .75];
          else if (key === 'pop') v = [r, gr, b].map(x => ((l + (x - l) * 1.6) - 128) * 1.18 + 128);
          else v = [r * .85, gr * .98 + 6, b * 1.12 + 22]; // cool
          p[i] = v[0]; p[i + 1] = v[1]; p[i + 2] = v[2]; // Uint8ClampedArray clamps for us
        }
        g.putImageData(d, 0, 0);
      }
    }
    drawProp(g, w, h, prop);
    return c;
  }

  function fxThumbsOf(img) {
    return Object.fromEntries(PHOTO_FX.map(key => [key, photoFx(img, key, 96).toDataURL('image/jpeg', .72)]));
  }
  function fxStudioHtml(T, thumbs, fxKey, propKey, fxAct, propAct) {
    return `<div class="fx-studio">
      <div class="fx-head"><span class="tiny">${T.filters}</span></div>
      <div class="fx-strip" role="radiogroup" aria-label="${T.filters}">${PHOTO_FX.map(key => `<button type="button" class="fx-chip ${key === fxKey ? 'on' : ''}" data-act="${fxAct}" data-v="${key}" role="radio" aria-checked="${key === fxKey}"><img src="${thumbs[key]}" alt=""><small>${T.fx[key]}</small></button>`).join('')}</div>
      <div class="fx-head"><span class="tiny">${T.propsLabel}</span></div>
      <div class="fx-strip prop-strip" role="radiogroup" aria-label="${T.propsLabel}">${PHOTO_PROPS.map(key => `<button type="button" class="fx-chip prop-chip ${key === propKey ? 'on' : ''}" data-act="${propAct}" data-v="${key}" role="radio" aria-checked="${key === propKey}"><span class="prop-ico">${PROP_ICON[key]}</span><small>${T.props[key]}</small></button>`).join('')}</div>
    </div>`;
  }
  // a fresh photo: keep the original so filters & props can be swapped, and make a small preview for every filter
  async function takePhoto(dataUrl) {
    photoSrc = await loadImg(dataUrl);
    photoKey = 'none';
    photoProp = 'none';
    photo = dataUrl;
    photoThumbs = fxThumbsOf(photoSrc);
  }

  // ---------- narrator (TV only) ----------
  // A part is plain text (browser speech) or { clip, text }: a recorded line in public/voice/<lang>/, spoken by the browser if it won't play.
  const speakOn = () => store.get('masa.speak') !== false;
  let sayRun = 0;
  let sayClip = null;
  function speak(text, done) {
    if (!globalThis.speechSynthesis || !text) return done();
    // Only on-device voices: network voices (e.g. Chrome's "Google …") send the text, player names included, to a server.
    const voice = speechSynthesis.getVoices().find(v => v.localService && v.lang?.startsWith(lang()));
    if (!voice) return done();
    try {
      const u = new SpeechSynthesisUtterance(text.replace(/[🌀-🫿☀-➿]/gu, ''));
      u.lang = t().voice;
      u.voice = voice;
      u.rate = 1.02;
      u.onend = u.onerror = done;
      speechSynthesis.speak(u);
    } catch { done(); }
  }
  function say(...parts) {
    const run = ++sayRun;
    sayClip?.pause();
    try { globalThis.speechSynthesis?.cancel(); } catch {}
    if (!S.tv || !speakOn()) return;
    const step = i => {
      if (run !== sayRun || i >= parts.length) return;
      const p = parts[i], done = () => step(i + 1);
      if (!p) return done();
      if (typeof p === 'string') return speak(p, done);
      let fell = false;
      const fallback = () => { if (!fell && run === sayRun) { fell = true; speak(p.text, done); } };
      sayClip = new Audio('voice/' + lang() + '/' + p.clip + '.mp3');
      sayClip.onended = done;
      sayClip.onerror = fallback;
      sayClip.play().catch(fallback);
    };
    step(0);
  }

  let lastTurn = -1;
  let lastPlayers = 0;
  function onStateChange() {
    if (R.players.length > lastPlayers && R.phase === 'lobby' && lastPlayers) sfx('join');
    lastPlayers = R.players.length;
    if (R.turn === lastTurn) return;
    lastTurn = R.turn;
    jokerOn = false;
    photo = ''; photoSrc = null; photoKey = 'none'; photoProp = 'none';
    const d = R.data;
    const k = R.phase;
    const T = t();
    if (S.tv) audio?.music(k === 'lobby' || k === 'standings' ? 'lobby' : k === 'end' ? 'end' : 'play');
    if (k === 'reveal') sfx(S.tv ? 'reveal' : (d.points?.[R.me] ? 'points' : 'sad'));
    else if (k === 'end') sfx('win');
    else if (k !== 'lobby') sfx('whoosh');
    const fixed = { fastready: 'ui-fastReady', buyer: 'ui-buyer', zoom: 'ui-zoom', impostor: 'ui-impostor', mimic: 'ui-mimic' };
    const star = pl(d.focus)?.name;
    if (k === 'intro') say({ clip: 'theme-' + d.theme.id, text: d.theme.name + '. ' + d.theme.blurb }, star && T.sayStar(star));
    else if (k === 'vote') say(d.story?.join(' '), { clip: 'vote', text: T.sayVote });
    else if (k === 'fast') { /* eight seconds: no time to read anything out */ }
    else if (k === 'author') say({ clip: 'who', text: T.sayWho }, d.text);
    else if (k === 'standings') say({ clip: 'scores', text: T.sayScores });
    else if (k === 'end') say({ clip: 'over', text: T.sayOver }, T.sayWinner(d.winners.map(id => pl(id)?.name).join(T.and)));
    else if (d.prompt && k !== 'lobby' && k !== 'reveal') say(fixed[k] ? { clip: fixed[k], text: d.prompt } : d.card ? { clip: 'c/' + d.card, text: d.prompt } : d.prompt);
  }

  // Last line of defence against overflow on the shared screen: a TV page never scrolls, so if a moment is
  // taller than the screen (many players, long answers, a small 720p set) it is scaled down to fit, not cut off.
  function fitTv() {
    const sec = S.tv && A.querySelector('section.tv:not(.st-table):not(.ok-table)'); // card & tile tables size themselves to the screen
    if (!sec) return;
    sec.style.zoom = '';
    const avail = innerHeight - sec.getBoundingClientRect().top - 12;
    if (sec.scrollHeight > avail + 8) sec.style.zoom = Math.max(0.72, avail / sec.scrollHeight).toFixed(3);
    if (scrollY) scrollTo(0, 0);
  }
  // Phones: shrink the drawing canvas until the whole screen (tools, colours, Send) fits without scrolling.
  // Other answer screens get a compact style, then a light zoom, so no option or button hides below the fold.
  function fitPhone() {
    const sec = !S.tv && R && !['lobby', 'end'].includes(R.phase) && A.querySelector('section.phone');
    if (!sec) return;
    const over = () => document.documentElement.scrollHeight - innerHeight;
    const box = sec.querySelector('.canvas-box');
    if (box) {
      box.style.width = '';
      if (box.closest('.full')) return;
      if (over() > 0 && box.offsetHeight) box.style.width = Math.max(180, (box.offsetHeight - over()) * box.offsetWidth / box.offsetHeight) + 'px';
      return;
    }
    sec.classList.remove('tight'); sec.style.zoom = '';
    if (over() <= 0) return;
    sec.classList.add('tight');
    if (over() > 0) sec.style.zoom = Math.max(0.8, 1 - over() / sec.offsetHeight).toFixed(3);
  }
  addEventListener('resize', () => { fitTv(); fitPhone(); });
  A.addEventListener('load', () => fitTv(), true); // photos arrive after the render and change the height

  // ---------- render dispatch ----------
  let lastKey = '', tvKey = '', tvSceneKey = '';
  // the card game (Ters Yüz) has its own screens in storm.js and borrows these helpers
  const stormHelp = {
    A, D: null, R: () => R, PR: () => PR, tv: () => !!S.tv, hasPlayer: () => !!S.playerToken, esc, face, act, sfx, joinUrl, setDocLang, music: k => { if (S.tv) audio?.music(k); }, // music plays on the TV only
    header: () => { $('#room-mark').textContent = R.code ? t().room(R.code) : ''; paintHeader(); },
    after: () => { $('#sheet-open')?.classList.add('hidden'); hydrate(); fitNames(); updateTimers(); }
  };
  function draw() {
    if (!R) return;
    document.body.classList.remove('at-home');
    document.body.classList.toggle('at-lobby', !!(S.tv && R.phase === 'lobby'));
    if (R.game === 'storm') {
      document.body.classList.remove('okey-on');
      globalThis.MasaStorm.draw(stormHelp);
      drawDock();
      return;
    }
    if (R.game === 'okey') {
      document.body.classList.remove('storm-on');
      globalThis.MasaOkey.draw(stormHelp);
      drawDock();
      return;
    }
    document.body.classList.remove('storm-on', 'okey-on');
    globalThis.MasaTable3D?.hide();
    onStateChange();
    setDocLang(lang());
    document.body.classList.toggle('is-tv', !!S.tv);
    // The TV gets the cinematic set; it keeps the last theme through phases that have none (final, end).
    if (S.tv) globalThis.MasaStage?.update({ theme: R.data.theme?.id || (['lobby', 'end'].includes(R.phase) ? 'lobby' : null), phase: R.phase, turn: R.turn, route: R.map });
    else globalThis.MasaStage?.hide();
    $('#room-mark').textContent = R.code ? t().room(R.code) : '';
    paintHeader();
    if (S.tv) {
      const sceneKey = [R.phase, R.turn, R.lang].join(':');
      const fullKey = R.phase === 'lobby'
        ? JSON.stringify([sceneKey, R.mode, R.length, R.leader, R.themes, R.customCount, R.players.map(p => [p.id, p.name, p.image, p.avatar]), joinUrl(), !!S.playerToken])
        : sceneKey;
      if (fullKey !== tvKey) {
        const isNewScene = sceneKey !== tvSceneKey;
        const focusKey = document.activeElement?.dataset?.k;
        A.innerHTML = tvView();
        if (isNewScene) A.querySelector('section.tv')?.classList.add('tv-enter');
        tvKey = fullKey;
        tvSceneKey = sceneKey;
        const again = focusKey && A.querySelector(`[data-k="${focusKey}"]`);
        (again || A.querySelector('[data-auto]'))?.focus();
      } else {
        for (const el of A.querySelectorAll('.waiting .w[data-pid]')) {
          const id = el.dataset.pid;
          el.classList.toggle('done', R.answered.includes(id));
          el.classList.toggle('skip', !R.needed.includes(id));
        }
        const badge = A.querySelector('.tv-ready-badge');
        if (badge) {
          const n = (R.ready || []).length;
          badge.textContent = `${n}/${R.players.length}`;
          badge.classList.toggle('hidden', !n);
        }
      }
    } else {
      const key = phoneKey();
      if (key !== lastKey) {
        lastKey = key;
        A.innerHTML = phoneView();
        setupPhone();
      } else {
        const live = $('.live');
        if (live) live.textContent = liveText();
      }
    }
    // Phones get a floating "add a question" button while they wait (the lobby has its own).
    const fabEl = $('#sheet-open');
    if (fabEl) { fabEl.textContent = t().cOpen; fabEl.classList.toggle('hidden', !!S.tv || ['lobby', 'end'].includes(R.phase) || (R.needed?.includes(R.me) && !R.mine)); } // never over an open question
    hydrate();
    fitNames();
    fitTv();
    fitPhone();
    updateTimers();
    drawDock();
  }

  const liveText = () => t().answered(R.answered.length, R.needed.length);
  function header() {
    const d = R.data;
    const T = t();
    // theme name, round number and a pip per round, so everyone sees how far the game has come
    const pips = d.rounds ? route(d.round, d.rounds) : '';
    if (d.theme) return `<div class="ep-head" style="--theme:${d.theme.color}"><div class="stage-head"><span>${d.theme.emoji} ${esc(d.theme.name)}</span><span>${T.roundOf(d.round, d.rounds)}</span></div>${pips}</div>`;
    if (R.mode === 'relay' && d.round) return `<div class="stage-head final"><span>${T.relayHead(d.round, d.rounds)}</span></div>`;
    return d.round ? `<div class="stage-head final"><span>${T.finalHead}</span></div>` : '';
  }

  // The game's route: one stop per round, the episode's emoji where the room has one (relay mode has none).
  const themeOf = id => R.themeList?.find(x => x.id === id);
  function route(round, rounds, big = false) {
    return `<div class="progress ${R.map?.length ? 'route' : ''} ${big ? 'big' : ''}">${Array.from({ length: rounds }, (_, i) => {
      const th = themeOf(R.map?.[i]);
      return `<b class="${i + 1 < round ? 'done' : i + 1 === round ? 'now' : ''}" ${th ? `style="--c:${th.color};--img:url(scenes/${th.id}/thumb.webp)" title="${esc(th.name)}"` : ''}></b>`;
    }).join('')}</div>`;
  }

  // Episode picker for the captain: tap episodes in the order to play them; none picked means random.
  function themePicker() {
    if (R.mode !== 'classic' || !R.themeList) return '';
    const T = t();
    const on = R.themes || [];
    return `<div class="episodes">
      <div class="episodes-head"><p class="eyebrow">${T.episodes}</p>
        <button class="btn sm ep-rand ${on.length ? '' : 'on'}" data-act="eprandom" data-k="ep-any" aria-pressed="${!on.length}">${icon('dice')}<span>${T.epRandom}</span></button>
      </div>
      <div class="ep-grid">
        ${R.themeList.map(x => { const n = on.indexOf(x.id) + 1; return `<button class="btn ep ${n ? 'on' : ''}" style="--c:${x.color}" data-act="ep" data-v="${x.id}" data-k="ep-${x.id}" aria-pressed="${!!n}"><span class="ep-pic" style="--img:url(scenes/${x.id}/thumb.webp)" aria-hidden="true"></span><small>${esc(x.name)}</small>${n ? `<i>${n}</i>` : ''}</button>`; }).join('')}
      </div></div>`;
  }

  // ================= TV =================
  function scoreboard(points = {}, big = false) {
    const list = [...R.players].sort((a, b) => b.score - a.score);
    return `<ol class="scores ${big ? 'big' : ''}">${list.map((p, i) => `<li style="--i:${i}">${big ? `<span class="rk">${i + 1}</span>` : ''}${face(p, big ? 'md' : 'sm')}<span class="nm">${esc(p.name)}${p.id === R.leader ? ' 👑' : ''}</span>` +
      `${points[p.id] ? `<span class="plus">+${points[p.id]}</span>` : ''}<b>${p.score}</b></li>`).join('')}</ol>`;
  }

  // the episode's end on the TV: the top three on a gold, silver and bronze podium, everyone else on a shelf below
  function podium() {
    const list = [...R.players].sort((a, b) => b.score - a.score);
    const step = (p, i) => !p ? '' : `<div class="pod p${i + 1}" style="--i:${i}">${face(p, 'lg')}<span class="nm">${esc(p.name)}${p.id === R.leader ? ' 👑' : ''}</span>
      <div class="block"><b class="rk">${i + 1}</b><span class="pts">${p.score}</span></div></div>`;
    return `<div class="podium">${step(list[1], 1)}${step(list[0], 0)}${step(list[2], 2)}</div>` +
      (list.length > 3 ? `<ol class="shelf" start="4">${list.slice(3).map((p, i) => `<li style="--i:${i}"><span class="rk">${i + 4}</span>${face(p, 'sm')}<span class="nm">${esc(p.name)}</span><b>${p.score}</b></li>`).join('')}</ol>` : '');
  }

  function waiting() {
    return `<div class="waiting">${R.players.map(p => `<div data-pid="${p.id}" class="w ${R.answered.includes(p.id) ? 'done' : ''} ${R.needed.includes(p.id) ? '' : 'skip'}">${face(p, 'sm')}<span class="nm">${esc(p.name)}</span></div>`).join('')}</div>`;
  }

  const optionGrid = (opts, extra = i => '', cls = '') =>
    `<div class="grid opts ${opts.length > 4 ? 'six' : ''} ${cls}">${opts.map((o, i) => `<div class="opt c${i % 6} ${isEmoji(o) ? 'emoji' : ''} ${extra(i)}">${esc(o)}${extra.voters ? extra.voters(i) : ''}${extra.stamp ? extra.stamp(i) : ''}</div>`).join('')}</div>`;

  function tvView() {
    const d = R.data;
    const k = R.phase;
    const T = t();
    if (k === 'lobby') return tvLobby();
    if (k === 'end') return tvEnd();
    const readyCount = (R.ready || []).length;
    const readyBadge = `<span class="tv-ready-badge${readyCount ? '' : ' hidden'}">${readyCount}/${R.players.length}</span>`;
    if (k === 'intro') {
      const f = pl(d.focus);
      return `<section class="tv intro" style="--theme:${d.theme.color}">
        ${R.map?.length ? route(d.round, d.rounds, true) : ''}<div class="intro-stage"><div class="intro-card"><div class="big-emoji medal">${themePic(d.theme)}</div><p class="eyebrow">${T.roundOf(d.round, d.rounds)}</p>
        <h1>${esc(d.theme.name)}</h1><p class="lead">${esc(d.theme.blurb)}</p></div>
        <div class="spot"><div class="easel">${face(f, 'xl')}</div><p>${T.star}</p><h2 class="nm">${esc(f?.name)}</h2></div></div>
        <div class="tv-foot">${readyBadge}${R.canControl ? `<button class="btn primary" data-act="next" data-k="next" data-auto>${T.begin}</button>` : ''}</div>${timer()}</section>`;
    }
    if (k === 'standings') {
      return `<section class="tv standings">${header()}<h1>${T.roundEnd(d.round)}</h1>${podium()}
        <div class="tv-foot">${readyBadge}${R.canControl ? `<button class="btn primary" data-act="next" data-k="next" data-auto>${T.next}</button>` : ''}</div>${timer()}</section>`;
    }
    if (k === 'reveal') {
      const banner = revealBanner(d, T);
      return `<section class="tv reveal">${header()}<p class="eyebrow">${T.phase[d.kind] || ''}</p><h2 class="prompt sm">${esc(d.prompt)}</h2>${banner}
        <div class="split"><div class="main">${revealBody()}</div><aside>${scoreboard(d.points)}</aside></div>
        <div class="tv-foot">${readyBadge}${R.canControl ? `<button class="btn primary" data-act="next" data-k="next" data-auto>${T.next}</button>` : ''}</div>${timer()}</section>`;
    }
    const focus = pl(d.focus);
    let body = '';
    const ownPic = d.image ? `<img class="photo-big own-pic" ${srcOf(d.image)} alt="">` : '';
    if (k === 'who' || k === 'author') body = `${ownPic}${k === 'author' ? `<blockquote class="quote">“${esc(d.text)}”</blockquote>` : ''}<div class="grid players">${R.players.map((p, i) => `<div class="pcard" style="--tilt:${tiltDeg(i)}">${face(p, 'lg')}<span class="nm">${esc(p.name)}</span></div>`).join('')}</div>`;
    const card = `<div class="focus-card">${face(focus, 'lg')}<b>${nm(d.focus)}</b></div>`;
    if (k === 'guess' || k === 'picture' || k === 'truth') body = `<div class="focus-row">${card}${optionGrid(d.options)}</div>`;
    if (k === 'rather') body = `<div class="focus-row">${card}${optionGrid(d.options, () => '', 'two')}</div>`;
    if (k === 'label') body = d.mode === 'focus' ? `<div class="focus-row">${card}${optionGrid(d.options)}</div>` : optionGrid(d.options);
    if (k === 'sketch') body = `<div class="focus-row">${card}<p class="hint">${T.tvSketch}</p></div>`;
    if (k === 'scale') body = `<div class="focus-row">${card}<div class="scale">${Array.from({ length: 10 }, (_, i) => `<span>${i + 1}</span>`).join('')}</div></div>`;
    if (k === 'draw') body = `<div class="center">${face(focus, 'xl')}<p class="hint">${T.tvDraw(nm(d.focus))}</p></div>`;
    if (k === 'caption') body = `<div class="center"><img class="photo-big" ${srcOf(picture(focus))} alt=""><p class="hint">${T.tvCaption}</p></div>`;
    if (k === 'word') body = `<p class="hint">${T.tvWord}</p>`;
    if (k === 'write') body = `<p class="hint big-emoji">${icon('secret')}</p><p class="hint">${T.tvWrite}</p>`;
    if (k === 'selfie') body = `<p class="hint big-emoji">${icon('poser')}</p><p class="hint">${T.tvSelfie}</p>`;
    if (k === 'mimic') body = `<div class="mimic-wrap">${mimicPic(d.target)}</div><p class="hint">${T.tvMimic}</p>`;
    if (k === 'final') body = `<p class="hint big-emoji">${icon('brush')}</p><p class="hint">${T.tvFinal(d.leg, d.legs)}</p>`;
    if (k === 'vote') body = `<div class="grid gallery">${d.gallery.map((g, i) => `<figure style="--tilt:${tiltDeg(i)}">${media(g)}<figcaption>${String.fromCharCode(65 + i)}${g.subject ? ' · ' + nm(g.subject) : ''}</figcaption></figure>`).join('')}</div>`;
    if (k === 'fastready') body = `<p class="hint big-emoji">${icon('timer')}</p><p class="hint">${T.tvFastReady}</p>`;
    if (k === 'fast') body = `<p class="hint">${T.tvFast}</p>`;
    if (k === 'buyer') body = `${product(d.product)}<div class="grid players">${R.players.map((p, i) => `<div class="pcard" style="--tilt:${tiltDeg(i)}">${face(p, 'md')}<span class="nm">${esc(p.name)}</span></div>`).join('')}</div>`;
    if (k === 'estimate') body = `<p class="hint">${T.tvEstimate(esc(d.unit))}</p>`;
    if (k === 'quiz') body = `<p class="eyebrow">${T.levels[d.level - 1]}</p>${optionGrid(d.options)}`;
    if (k === 'impostor') body = `<div class="giant-word">${esc(d.category)}</div><p class="hint">${T.tvImpostor}</p>`;
    if (k === 'impostorvote') body = `<h2>${T.impostorWho}</h2><div class="grid gallery">${d.gallery.map((g, i) => `<figure style="--tilt:${tiltDeg(i)}">${media(g)}<figcaption>${nm(g.by)}</figcaption></figure>`).join('')}</div>`;
    if (k === 'zoom') body = `<div class="zoom-box"><img ${srcOf(d.image)} alt="" style="--cx:${d.cx * 100}%;--cy:${d.cy * 100}%;animation-duration:${R.timer}s;animation-delay:-${elapsed()}s"></div><p class="hint">${T.zoomHint}</p>`;
    if (k === 'story') body = `<p class="hint">${T.tvStory}</p><div class="center">${face(pl(d.writer), 'lg')}<h2>${T.storyWriting(nm(d.writer))}</h2><p class="tiny">${T.storyStep(d.step, d.steps)}</p></div>`;
    if (k === 'vote' && d.story) body = story(d.story) + body;
    const by = d.by ? `<p class="tiny center-t">${T.customBy(nm(d.by))}</p>` : '';
    return `<section class="tv play">${header()}<p class="eyebrow">${T.phase[k]}</p><h1 class="prompt">${esc(d.prompt)}</h1>${by}
      ${body}${k === 'author' && d.left ? `<p class="tiny center-t">${T.left(d.left)}</p>` : ''}${waiting()}${timer()}</section>`;
  }

  const tiltDeg = i => ((i % 2 ? 1 : -1) * (0.9 + (i * 7) % 13 * 0.12)).toFixed(1) + 'deg';
  function revealBanner(d, T) {
    if (!T.react) return '';
    let msg = '';
    if ((d.kind === 'who' || d.kind === 'buyer') && d.counts) {
      const total = Object.keys(d.picks || {}).length;
      const nonZero = Object.values(d.counts).filter(Boolean);
      const max = Math.max(0, ...nonZero);
      if (total >= 2 && max === total) msg = T.react.unanimous;
      else if (nonZero.length >= 3) msg = T.react.split;
    } else if (d.options && isFocusQ(d.kind, d) && d.truth !== null) {
      const others = Object.entries(d.picks || {}).filter(([id]) => id !== d.focus);
      if (others.length >= 2 && others.every(([, v]) => v === d.truth)) msg = T.react.mindRead;
    } else if ((d.kind === 'impostor' && !d.caught) || (d.kind === 'author' && Object.values(d.picks || {}).filter(v => v === d.author).length === 0)) {
      msg = T.react.fooled;
    }
    return msg ? `<div class="react-banner">${esc(msg)}</div>` : '';
  }

  // Who picked what: a photo + name chip per voter, so the room can read it from the sofa.
  const tok = (id, i, pts) => `<span class="token" style="--i:${i}" title="${nm(id)}">${face(pl(id), 'sm')}<b class="tag">${nm(id)}</b>${R.data.jokers?.includes(id) ? '<i class="joker">🃏</i>' : ''}${pts ? `<i class="pts">+${pts}</i>` : ''}</span>`;
  const pickers = (picks, match) => Object.entries(picks || {}).filter(([, v]) => v === match).map(([id], i) => tok(id, i)).join('');

  function revealBody() {
    const d = R.data;
    const T = t();
    if (d.kind === 'fast') {
      let n = 0; // tokens drop in one after another across all cards
      return `<div class="answers">${d.answers.map(g => { const out = d.rejected.includes(g.key); return `<div class="ans acard ${out ? 'struck' : g.ids.length > 1 ? 'win' : ''}"><b class="atext">${esc(g.text)}</b>${g.ids.length === 1 && !out ? `<small class="solo">${T.onlyYou}</small>` : ''}<div class="vtray">${g.ids.map(id => tok(id, n++, d.points[id])).join('')}</div></div>`; }).join('') || `<p class="hint">—</p>`}</div>`;
    }
    if (d.kind === 'estimate') {
      return `<div class="center"><p class="hint">${T.answerIs}</p><div class="giant num answer">${num(d.answer)} <small>${esc(d.unit)}</small></div>
        ${d.guesses.length ? `<div class="guess-row">${[...d.guesses].sort((a, b) => a.diff - b.diff).map((g, i) => `<div class="gcard ${d.winners.includes(g.id) ? 'win' : ''}" style="--i:${i}">${tok(g.id, i, d.points?.[g.id])}<b class="gval num">${num(g.value)}</b><small>${T.diffIs(num(g.diff))}</small></div>`).join('')}</div>` : `<p class="hint">${T.noGuess}</p>`}
        <p class="tiny">${T.source}: ${esc(d.source.replace(/^https?:\/\/(www\.)?/, '').split('/')[0])}${d.asOf ? ' (' + esc(d.asOf) + ')' : ''}</p></div>`;
    }
    if (d.kind === 'quiz') {
      const extra = i => (i === d.truth ? 'win' : 'dim');
      extra.voters = i => `<span class="voters">${pickers(d.picks, i)}</span>`;
      return `<p class="hint">${T.levels[d.level - 1]} · ${esc(d.explain)}</p>` + optionGrid(d.options, extra);
    }
    if (d.kind === 'impostor') {
      return `<div class="center">${face(pl(d.impostor), 'lg')}<h2>${d.caught ? T.caught(nm(d.impostor)) : T.escaped(nm(d.impostor))}</h2><p class="hint">${T.wordWas(esc(d.word))}</p></div>
        <div class="grid gallery">${d.gallery.map(g => `<figure class="${g.by === d.impostor ? 'win' : ''}">${media(g)}<figcaption>${nm(g.by)} · 🗳️ ${d.counts[g.by] || 0}</figcaption><div class="voters">${pickers(d.picks, g.by)}</div></figure>`).join('')}</div>`;
    }
    if (d.kind === 'zoom') {
      return `<div class="center"><img class="photo-big" ${srcOf(d.image)} alt=""><h2>${T.zoomWas(nm(d.subject))}</h2><div class="guesses">${pickers(d.picks, d.subject) || '🙈'}</div></div>`;
    }
    if (d.kind === 'who' || d.kind === 'buyer') {
      const ranked = R.players.map(p => ({ p, n: d.counts[p.id] || 0 })).sort((a, b) => b.n - a.n);
      const max = Math.max(1, ...ranked.map(x => x.n));
      return `<div class="vote-board ${ranked.length > 4 ? 'many' : ''}">${ranked.map(({ p, n }, i) => `<div class="vcard ${n && n === max ? 'win' : ''} ${n ? '' : 'none'}" style="--i:${i};--tilt:${tiltDeg(i)}">
        <div class="vwho">${face(p, 'lg')}<b class="vcount">${n}</b><span class="vname">${esc(p.name)}</span></div>
        <div class="vtray voters">${pickers(d.picks, p.id)}</div></div>`).join('')}</div>`;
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
    if (d.options) {
      const focusKind = isFocusQ(d.kind, d);
      const counts = {};
      for (const [id, v] of Object.entries(d.picks)) if (!focusKind || id !== d.focus) counts[v] = (counts[v] || 0) + 1;
      const top = Math.max(0, ...Object.values(counts));
      const win = i => focusKind && d.truth !== null ? i === d.truth : counts[i] === top && top > 0;
      const extra = i => (win(i) ? 'win' : 'dim');
      extra.voters = i => `<span class="voters">${pickers(Object.fromEntries(Object.entries(d.picks).filter(([id]) => !focusKind || id !== d.focus)), i)}</span>`;
      // the star's own answer gets their face stamped on it, so nobody mixes it up with the crowd's favourite
      if (focusKind && d.truth !== null) extra.stamp = i => i === d.truth ? `<span class="star-pick">${face(pl(d.focus), 'sm')}<b>${T.focusSaid(nm(d.focus))}</b></span>` : '';
      const note = focusKind && d.truth === null ? `<p class="hint">${T.silentFocus(nm(d.focus))}</p>` : '';
      return note + optionGrid(d.options, extra, d.kind === 'rather' ? 'two' : '');
    }
    const top = Math.max(0, ...d.gallery.map(g => g.votes));
    return (d.story ? story(d.story) : '') + `<div class="grid gallery">${d.gallery.map((g, i) => `<figure class="${g.votes && g.votes === top ? 'win' : ''}" style="--i:${i}">${media(g)}
      <figcaption class="vname">${g.authors.map(a => nm(a)).join(' + ')}</figcaption><b class="vcount">${g.votes}</b><div class="vtray voters">${pickers(d.picks, g.key)}</div></figure>`).join('')}</div>`;
  }

  function langButtons(on) {
    return `<div class="seg langs">${Object.keys(TEXT).filter(l => R.langs.includes(l)).map(l => `<button class="btn sm ${R.lang === l ? 'on' : ''}" data-act="lang" data-v="${l}" data-k="lang-${l}" ${on ? '' : 'disabled'}>${TEXT[l].langName}</button>`).join('')}</div>`;
  }

  function tvLobby() {
    const T = t();
    const url = joinUrl();
    const enough = R.players.length >= 2;
    return `<section class="tv lobby">
      <div class="join-box">
        <h1 class="logo"><img class="art-logo" src="scenes/logo.webp" alt="MASA!"></h1>
        <p class="eyebrow game-badge">${T.partyName}</p>
        <p class="lead">${T.scan(esc(url.replace(/^https?:\/\//, '').replace(/\?room=.*/, '')))}</p>
        <div class="qr">${globalThis.roomQR ? roomQR(url) : ''}</div>
        <div class="code" aria-label="${T.room(R.code)}">${esc(R.code)}</div>
        ${S.playerToken ? `<span class="dock-joined-pill">${T.dockJoined}</span>` : `<button class="btn play-here" data-act="play-here">${T.playHere}</button>`}
      </div>
      <div class="lobby-side">
        <h2>${T.players} <small>${R.players.length}/8</small></h2>
        <div class="grid players">${R.players.map(p => `<div class="pcard pop">${face(p, 'lg')}<span class="nm">${esc(p.name)}${p.id === R.leader ? ' 👑' : ''}</span>
          <button class="kick" data-act="kick" data-id="${p.id}" data-k="kick-${p.id}" aria-label="${T.kick(esc(p.name))}">✕</button></div>`).join('') || `<p class="hint">${T.nobody}</p>`}</div>
        <div class="lobby-controls">
          ${langButtons(true)}
          <div class="seg">${Object.entries(T.modes).map(([v, [n, s]]) => `<button class="btn ${R.mode === v ? 'on' : ''}" data-act="mode" data-v="${v}" data-k="mode-${v}">${n}<small>${s}</small></button>`).join('')}</div>
          ${R.mode === 'classic' ? `<div class="seg">${Object.entries(T.lengths).map(([v, [n, s]]) => `<button class="btn ${R.length === v ? 'on' : ''}" data-act="len" data-v="${v}" data-k="len-${v}">${n}<small>${s}</small></button>`).join('')}</div>` : ''}
        </div>
        ${themePicker()}
        <button class="btn primary" data-act="start" data-k="start" ${enough ? 'data-auto' : 'disabled'}>${enough ? T.start : T.needTwo}</button>
        <p class="tiny">${T.tiny}${R.customCount ? ' · ' + T.customs(R.customCount) : ''}${!navigator.userActivation?.hasBeenActive ? T.clickForSound : ''}</p>
      </div></section>`;
  }

  function tvEnd() {
    const T = t();
    const d = R.data;
    const ranked = d.ranking.map(x => pl(x.id)).filter(Boolean);
    const podium = [ranked[1], ranked[0], ranked[2]].map((p, i) => p ? `<div class="pod p${[2, 1, 3][i]}">${i === 1 ? '<img class="trophy" src="scenes/props/trophy.webp" alt="">' : ''}${face(p, i === 1 ? 'xl' : 'lg')}<span class="plate"><span class="nm">${esc(p.name)}</span><b>${p.score}</b></span><div class="step">${[2, 1, 3][i]}</div></div>` : '<div></div>').join('');
    return `<section class="tv end"><div class="confetti" aria-hidden="true">${'<i></i>'.repeat(40)}</div><p class="eyebrow">${T.gameOver}</p>
      <h1>${T.won(d.winners.map(id => nm(id)).join(T.and))}</h1>
      <div class="podium">${podium}</div>
      <div class="awards">${d.awards.map(a => `<div class="award"><span class="ae">${awardEmoji[a.key] ? icon(a.key) : '🏅'}</span><div><b>${esc(a.title)}</b><small>${esc(a.why)}</small></div><span class="token" style="--i:${0}">${face(pl(a.id), 'sm')}<b class="tag">${nm(a.id)}</b></span></div>`).join('')}</div>
      ${R.canControl ? `<button class="btn primary" data-act="again" data-k="again" data-auto>${T.again}</button><button class="btn" data-act="close" data-k="close">${T.close}</button>` : ''}<p class="tiny">${T.privacy}</p></section>`;
  }
  // Painted icons (public/scenes/icons) in place of emoji where the picture carries the moment
  const icon = name => `<img class="icon-pic" src="scenes/icons/${name}.webp" alt="">`;
  const themePic = th => `<img class="theme-pic" src="scenes/${th.id}/thumb.webp" alt="" style="--c:${th.color}">`;
  // The faces to copy in "mimic", painted (public/scenes/faces/<n>.webp), in the server's MIMIC order
  const MIMIC_FACES = '😱 😍 🤔 😤 🥺 😎 🤪 😴 🤢 🤯 😇 🥶 🥳 😬 🤨 😭'.split(' ');
  const mimicPic = e => MIMIC_FACES.includes(e) ? `<img class="mimic-face" src="scenes/faces/${MIMIC_FACES.indexOf(e)}.webp" alt="">` : `<p class="giant center-t">${esc(e)}</p>`;
  const awardEmoji = { star: '⭐', mind: '🔮', artist: '🎨', writer: '✍️', poser: '📸', sly: '🦊', sync: '🤝' };

  // ================= PHONE =================
  let jokerOn = false;
  let canvasApi = null;
  let photo = '', photoSrc = null, photoKey = 'none', photoProp = 'none', photoThumbs = {};
  let selfDraw = -1; // the turn in which this player chose to draw themselves instead of a selfie

  function phoneKey() {
    const base = [R.phase, R.turn, R.mine ? 1 : 0, R.canControl, R.lang, selfDraw === R.turn, (R.ready || []).includes(R.me)].join(':');
    return R.phase === 'lobby' ? base + R.players.map(p => p.id).join() + R.length + R.mode + R.leader + (R.themes || []).join() + R.myCustom.length : base;
  }

  const me = () => pl(R.me);

  function jokerButton() {
    const p = me();
    if (!p || p.jokers < 1) return '';
    return `<button class="btn joker ${jokerOn ? 'on' : ''}" data-act="joker" aria-pressed="${jokerOn}">${t().joker(p.jokers)}</button>`;
  }

  // everyone says when they've seen enough; the screen moves on once all have (or when time runs out)
  function readyBtn() {
    const T = t();
    const n = (R.ready || []).length, all = R.players.length;
    return (R.ready || []).includes(R.me) ? `<p class="hint ready-wait">${T.readyWait(`${n}/${all}`)}</p>` : `<button class="btn primary" data-act="ready">${T.readyBtn}</button>`;
  }
  function done(text = t().sent, emoji = '✅') {
    return `<div class="sent-card"><div class="big-emoji">${emoji}</div><h2>${text}</h2><p>${t().waitOthers}</p><p class="live">${liveText()}</p></div>`;
  }

  function phoneLobby(top) {
    const T = t();
    return `${top}<section class="phone center"><div class="big-emoji">${icon('sofa')}</div><h1>${T.inside}</h1>
      <div class="room-code-pill"><span>${esc(R.code)}</span>${globalThis.roomQR ? `<details class="qr-toggle"><summary>QR</summary><div class="qr sm">${roomQR(joinUrl())}</div></details>` : ''}</div>
      <p>${T.onTv}</p>
      <div class="waiting">${R.players.map(x => `<div class="w done">${face(x, 'sm')}<span class="nm">${esc(x.name)}</span></div>`).join('')}</div>
      ${R.canControl
        ? `<p class="eyebrow">${T.captain}</p>${langButtons(true)}
           <div class="seg">${Object.entries(T.modes).map(([v, [n]]) => `<button class="btn ${R.mode === v ? 'on' : ''}" data-act="mode" data-v="${v}">${n}</button>`).join('')}</div>
           ${R.mode === 'classic' ? `<div class="seg">${Object.entries(T.lengths).map(([v, [n]]) => `<button class="btn ${R.length === v ? 'on' : ''}" data-act="len" data-v="${v}">${n}</button>`).join('')}</div>` : ''}
           ${themePicker()}
           <button class="btn primary" data-act="start" ${R.players.length < 2 ? 'disabled' : ''}>${R.players.length < 2 ? T.needTwoP : T.startNow}</button>`
        : `<p class="hint">${T.willStart(chip(pl(R.leader)))}</p>`}
      <button class="btn" data-act="contrib-open">✍️ ${T.addQ}</button>
      ${R.myCustom.length ? `<p class="tiny">${T.cMine(R.myCustom.length)}: ${R.myCustom.map(q => esc(q.text)).join(' · ')}</p>` : ''}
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
      return `${top}<section class="phone center" style="--theme:${d.theme.color}"><div class="big-emoji">${themePic(d.theme)}</div><p class="eyebrow">${T.roundOf(d.round, d.rounds)}</p><h1>${esc(d.theme.name)}</h1>
        <p>${T.starIs(focusName())}${isMe(d.focus) ? T.youStar : ''}</p>${readyBtn()}</section>`;
    }
    if (k === 'standings') {
      const rank = [...R.players].sort((a, b) => b.score - a.score).findIndex(x => x.id === R.me) + 1;
      return `${top}<section class="phone center"><div class="score-coin rank r${rank}">${rank}</div><h1>${T.roundEnd(d.round)}</h1><p>${T.yourRank(rank, R.players.length)}</p>
        ${readyBtn()}</section>`;
    }
    if (k === 'reveal') {
      const got = d.points[R.me] || 0;
      const mine = d.picks?.[R.me];
      const pickLabel = mine == null ? '' : PICK_PLAYER.includes(d.kind) ? `${face(pl(mine), 'sm')}${nm(mine)}` : d.options ? esc(d.options[mine]) : d.kind === 'scale' ? mine
        : (() => { const g = (d.gallery || []).find(g => g.key === mine); return !g ? (typeof mine === 'object' || String(mine).length > 60 ? '' : esc(String(mine))) : g.img ? `<img class="pick-thumb" ${srcOf(g.img)} alt="">` : esc(g.text); })();
      return `${top}<section class="phone center"><div class="score-coin ${got ? 'hit' : 'miss'}">${got ? '+' + got : '0'}</div><h1>${got ? T.plus(got) : T.noLuck}</h1>
        ${pickLabel !== '' ? `<p class="your-pick">${T.yourPick(pickLabel)}</p>` : ''}<p>${d.jokers?.includes(R.me) ? T.usedJoker : ''}${T.resultsTv}</p>${readyBtn()}<div class="phone-reveal">${revealBody()}</div></section>`;
    }
    if (k === 'end') {
      const rank = d.ranking.findIndex(x => x.id === R.me) + 1;
      const mine = d.awards.filter(a => a.id === R.me);
      return `${top}<section class="phone center"><div class="big-emoji">${d.winners.includes(R.me) ? '🏆' : rank === 2 ? '🥈' : rank === 3 ? '🥉' : '🎈'}</div>
        <h1>${d.winners.includes(R.me) ? T.youWon : T.rank(rank)}</h1>
        ${mine.map(a => `<div class="award"><span class="ae">${awardEmoji[a.key] ? icon(a.key) : '🏅'}</span><div><b>${esc(a.title)}</b><small>${esc(a.why)}</small></div></div>`).join('')}
        ${R.canControl ? `<button class="btn primary" data-act="again">${T.again}</button><button class="btn" data-act="close">${T.close}</button>` : `<p class="hint">${T.captainCan}</p>`}
        <button class="link" data-act="leave">${T.leave}</button></section>`;
    }
    if (k === 'fastready') return `${top}<section class="phone">${header()}${timer()}<p class="eyebrow">${T.phase[k]}</p><h2 class="prompt">${esc(d.prompt)}</h2><input disabled placeholder="${T.fastPh}"></section>`;
    if (k === 'story' && d.writer !== R.me) return `${top}<section class="phone">${header()}${done(T.storyWriting(nm(d.writer)), '✍️')}<p class="tiny center-t">${T.storyStep(d.step, d.steps)}</p></section>`;
    if (k === 'zoom' && !R.needed.includes(R.me)) return `${top}<section class="phone">${header()}${done(T.zoomYou, '🔍')}</section>`;
    if (k === 'author' && !R.needed.includes(R.me)) return `${top}<section class="phone">${header()}<blockquote class="quote">“${esc(d.text)}”</blockquote>${done(T.yourAnswer, '🤫')}</section>`;
    if (!R.needed.includes(R.me)) return `${top}<section class="phone">${header()}${done(T.noneToVote)}</section>`;
    if (R.mine) return `${top}<section class="phone">${header()}${done()}</section>`;

    const selfFocus = isMe(d.focus);
    // Questions about one player say clearly who they are about; the star gets told it's about them.
    const about = d.focus && ABOUT.includes(k)
      ? `<div class="about ${selfFocus ? 'me' : ''}">${face(pl(d.focus), 'sm')}<span>${selfFocus ? (isFocusQ(k, d) ? T.aboutYou : T.aboutYouTask) : T.about(nm(d.focus))}</span></div>` : '';
    const head = `${top}<section class="phone">${header()}${timer()}<p class="eyebrow">${T.phase[k]}</p>${about}<h2 class="prompt">${esc(d.prompt)}</h2>`;
    const options = (cls = 'list') => `<div class="grid ${cls}">${d.options.map((o, i) => `<button class="pick opt c${i % 6} ${isEmoji(o) ? 'emoji' : ''}" data-act="ans" data-v="${i}" data-int>${esc(o)}</button>`).join('')}</div>`;
    const focusHint = other => `<p class="hint">${selfFocus ? T.guessSelf : other}</p>`;
    const textForm = (extra = '') => `${extra}<form class="stack" data-form="text"><input id="text" maxlength="80" autocomplete="off" placeholder="${T.wordPh}" required>
        <button class="btn primary">${T.send}</button></form></section>`;
    const camera = extra => `${extra}<div class="photo">${photo ? `<img src="${photo}" alt="">` : '<span>📷</span>'}</div>
        ${photoSrc ? fxStudioHtml(T, photoThumbs, photoKey, photoProp, 'fx', 'prop') : ''}
        <label class="btn">${photo ? T.retake : T.openCam}<input id="cam" class="pic-in" type="file" accept="image/*" capture="user" hidden></label>
        <button class="btn primary" data-act="send-photo" ${photo ? '' : 'disabled'}>${T.send}</button>
        <div class="no-cam"><p class="tiny">${T.cameraAlt}</p><div class="seg">
          <label class="btn sm">${T.fromGallery}<input class="pic-in" type="file" accept="image/*" hidden></label>
          <button class="btn sm" data-act="self-draw">${T.drawInstead}</button><button class="btn sm" data-act="skip">${T.skipRound}</button></div></div></section>`;

    if (k === 'fast') return head + `<form class="stack" data-form="text"><input id="text" maxlength="40" autocomplete="off" placeholder="${T.fastPh}" required><button class="btn primary">${T.send}</button></form></section>`;
    if (k === 'estimate') {
      return head + `<form class="stack" data-form="num" data-dec="${d.decimals}"><input id="num" inputmode="decimal" autocomplete="off" placeholder="${T.estimatePh}" required><p class="tiny">${T.unitIs(esc(d.unit))}</p>
        <button class="btn primary">${T.send}</button></form>${jokerButton()}</section>`;
    }
    if (k === 'quiz') return head + `<p class="eyebrow">${T.levels[d.level - 1]}</p>` + options() + jokerButton() + '</section>';
    if (k === 'impostor') {
      const task = d.word === null ? `<p class="impostor-note">${T.impostorYou} <b>${esc(d.category)}</b></p>` : `<p class="hint"><b>${T.impostorDraw(esc(d.word))}</b></p>`;
      return head + task + painterHtml() + `<button class="btn primary" data-act="send-canvas">${T.send}</button></section>`;
    }
    if (k === 'impostorvote') {
      return head + `<h2>${T.impostorWho}</h2><div class="grid gallery choose">${d.gallery.filter(g => g.by !== R.me).map(g => `<button class="pick" data-act="ans" data-v="${g.by}">${media(g)}<span class="nm">${nm(g.by)}</span></button>`).join('')}</div>${jokerButton()}</section>`;
    }
    if (k === 'story') {
      return head + `<p class="tiny">${T.storyStep(d.step, d.steps)} · ${T.storyPrev}</p><blockquote class="quote">“${esc(d.prev)}”</blockquote>
        <form class="stack" data-form="text"><input id="text" maxlength="120" autocomplete="off" placeholder="${T.storyPh}" required><button class="btn primary">${T.send}</button></form></section>`;
    }
    if (k === 'who' || k === 'author' || k === 'buyer' || k === 'zoom') {
      const list = k === 'author' || k === 'zoom' ? R.players.filter(x => x.id !== R.me) : R.players;
      return head + `${k === 'buyer' ? product(d.product) : ''}${d.image && k !== 'zoom' ? `<img class="photo-big" ${srcOf(d.image)} alt="">` : ''}${k === 'author' ? `<blockquote class="quote">“${esc(d.text)}”</blockquote>` : ''}${k === 'zoom' ? `<p class="hint">📺 ${T.zoomPhone}</p>` : ''}
        <div class="grid choose">${list.map(x => `<button class="pick" data-act="ans" data-v="${x.id}">${face(x, 'md')}<span class="nm">${esc(x.name)}${x.id === R.me ? T.youTag : ''}</span></button>`).join('')}</div>${jokerButton()}</section>`;
    }
    if (k === 'guess') return head + focusHint(T.guessOther(focusName())) + options() + (selfFocus ? '' : jokerButton()) + '</section>';
    if (k === 'truth') return head + focusHint(T.truthOther(focusName())) + options('two-col') + (selfFocus ? '' : jokerButton()) + '</section>';
    if (k === 'scale') {
      return head + focusHint(T.scaleOther(focusName())) + `<div class="grid nums">${Array.from({ length: 10 }, (_, i) => `<button class="pick" data-act="ans" data-v="${i + 1}" data-int>${i + 1}</button>`).join('')}</div>` + (selfFocus ? '' : jokerButton()) + '</section>';
    }
    if (k === 'rather') return head + focusHint(T.ratherOther(focusName())) + options() + (selfFocus ? '' : jokerButton()) + '</section>';
    if (k === 'label') {
      return head + (d.mode === 'focus' ? focusHint(T.guessOther(focusName())) : `<p class="hint">${T.consensus}</p>`) + options()
        + (d.mode === 'focus' && selfFocus ? '' : jokerButton()) + '</section>';
    }
    if (k === 'picture') return head + `<p class="hint">${T.consensus}</p>` + options('emojis') + jokerButton() + '</section>';
    if (k === 'word') return head + textForm();
    if (k === 'write') return head + textForm(`<p class="hint">${T.writeHint}</p>`);
    if (k === 'caption') return head + textForm(`<img class="photo-big" ${srcOf(picture(pl(d.focus)))} alt="">`);
    if (CAMERA.includes(k) && selfDraw === R.turn) {
      return head + `<p class="hint">${T.drawYourself}</p>${k === 'mimic' ? `<div class="mimic-wrap">${mimicPic(d.target)}</div>` : ''}${painterHtml()}
        <button class="btn primary" data-act="send-canvas">${T.send}</button></section>`;
    }
    if (k === 'draw' || k === 'final' || k === 'sketch') {
      return head + `${k === 'final' ? `<p class="hint">${T.portrait(nm(d.subject), d.leg, d.legs)}</p>` : ''}${painterHtml()}
        <button class="btn primary" data-act="send-canvas">${T.send}</button><p class="tiny center-t auto-send">${T.autoSend}</p></section>`;
    }
    if (k === 'selfie') return head + camera('');
    if (k === 'mimic') return head + camera(`<div class="mimic-wrap">${mimicPic(d.target)}</div><p class="hint">${T.mimicHint}</p>`);
    if (k === 'vote') {
      return head + `<p class="hint">${T.pickBest}</p><div class="grid gallery choose">${d.gallery.filter(g => !d.mine.includes(g.key)).map(g =>
        `<button class="pick" data-act="ans" data-v="${g.key}">${media(g)}${g.subject ? `<span>${nm(g.subject)}</span>` : ''}</button>`).join('')}</div>${jokerButton()}</section>`;
    }
    return head + '</section>';
  }

  function setupPhone(root = A, isDock = false) {
    if (isDock) dockCanvasApi = null;
    else canvasApi = null;
    if (R.phase === 'fast') $('#text', root)?.focus();
    const drawing = ['draw', 'final', 'sketch', 'impostor'].includes(R.phase) || (CAMERA.includes(R.phase) && selfDraw === R.turn);
    if (drawing && !R.mine && R.needed.includes(R.me)) {
      const base = R.phase === 'final' ? R.data.base || picture(pl(R.data.subject)) : R.phase === 'draw' ? picture(pl(R.data.focus)) : '';
      const api = paint($('.painter', root), base);
      if (isDock) dockCanvasApi = api;
      else canvasApi = api;
      watchColor(root, () => (isDock ? dockCanvasApi : canvasApi));
    }
    for (const input of root.querySelectorAll('.pic-in')) input.onchange = async () => {
      if (!input.files[0]) return;
      try {
        await takePhoto(await fileToImage(input.files[0], 512, selfieInput(input)));
        if (isDock) { dockKey = ''; drawDock(); }
        else { lastKey = ''; draw(); }
      } catch { toast(t().photoFail); }
    };
  }

  // ---------- Hybrid TV + Docked Player (streamer / 2-device mode) ----------
  let dockCanvasApi = null, dockKey = '', dockOpen = false, dockJoin = false, dockManual = null, dockTurn = -1;
  const playDock = document.createElement('aside');
  playDock.id = 'play-dock';
  playDock.className = 'play-dock hidden';
  playDock.setAttribute('aria-label', 'Player');
  playDock.innerHTML = '<div class="dock-head"><b class="dock-title"></b><button type="button" class="icon-button dock-x" data-act="dock-close" aria-label="×">✕</button></div><div class="dock-body"></div>';
  const dockBody = playDock.querySelector('.dock-body');
  const dockToggle = document.createElement('button');
  dockToggle.id = 'dock-toggle';
  dockToggle.type = 'button';
  dockToggle.className = 'dock-toggle hidden';
  dockToggle.dataset.act = 'dock-toggle';
  document.body.append(playDock, dockToggle);
  stormHelp.D = dockBody;

  function withPlayerState(fn) {
    const saved = R;
    R = PR;
    try { return fn(); }
    finally { R = saved; }
  }

  function hideDock() {
    dockKey = ''; dockOpen = false; dockJoin = false; dockManual = null; dockTurn = -1; dockCanvasApi = null;
    playDock.classList.add('hidden');
    playDock.classList.remove('dock-storm', 'dock-okey');
    document.body.classList.remove('dock-storm-open', 'dock-okey-open');
    dockToggle.classList.add('hidden');
    dockBody.innerHTML = '';
  }

  function renderDockJoin() {
    if (!S.code) return;
    const T = t();
    dockJoin = true; dockOpen = true;
    playDock.classList.remove('hidden', 'dock-storm', 'dock-okey');
    document.body.classList.remove('dock-storm-open', 'dock-okey-open');
    playDock.querySelector('.dock-title').textContent = T.whoPlaying;
    dockToggle.classList.add('hidden');
    const keepName = $('#name', dockBody)?.value;
    dockBody.innerHTML = joinMarkup(S.code, keepName !== undefined ? keepName : (store.get('masa.name') || ''), T);
    bindJoinCamera(dockBody, () => renderDockJoin());
  }

  function drawDock() {
    if (!S.tv || !R) return hideDock();
    if (dockJoin) return;
    if (!S.playerToken || !PR) {
      playDock.classList.add('hidden');
      playDock.classList.remove('dock-storm', 'dock-okey');
      document.body.classList.remove('dock-storm-open', 'dock-okey-open');
      dockToggle.classList.add('hidden');
      return;
    }
    const T = t();
    if (PR.game === 'storm') {
      const playing = PR.phase === 'play';
      dockOpen = playing && dockManual !== false;
      playDock.classList.remove('dock-okey');
      playDock.classList.add('dock-storm');
      playDock.classList.toggle('hidden', !dockOpen);
      document.body.classList.remove('dock-okey-open');
      document.body.classList.toggle('dock-storm-open', dockOpen);
      const myTurn = playing && PR.cur === PR.me;
      playDock.querySelector('.dock-title').textContent = playing ? T.dockCards : '';
      if (dockOpen) {
        globalThis.MasaStorm.drawDock({ ...stormHelp, D: dockBody, R: () => PR, isDock: true });
      }
      const pMe = PR.players.find(p => p.id === PR.me);
      dockToggle.classList.toggle('hidden', !playing);
      dockToggle.classList.toggle('needs', myTurn && !dockOpen);
      dockToggle.innerHTML = `${face(pMe, 'xs')}<span>${dockOpen ? T.dockHide : T.dockCards}</span>`;
      return;
    }
    if (PR.game === 'okey') {
      const playing = PR.phase === 'play';
      dockOpen = playing && dockManual !== false;
      playDock.classList.remove('dock-storm');
      playDock.classList.add('dock-okey');
      playDock.classList.toggle('hidden', !dockOpen);
      document.body.classList.remove('dock-storm-open');
      document.body.classList.toggle('dock-okey-open', dockOpen);
      const myTurn = playing && PR.cur === PR.me;
      const oT = globalThis.MasaOkey?.text(PR.lang);
      playDock.querySelector('.dock-title').textContent = playing ? (oT?.dockTitle || T.dockToggle) : '';
      if (dockOpen) {
        globalThis.MasaOkey.drawDock({ ...stormHelp, D: dockBody, R: () => PR, isDock: true });
      }
      const pMe = PR.players.find(p => p.id === PR.me);
      dockToggle.classList.toggle('hidden', !playing);
      dockToggle.classList.toggle('needs', myTurn && !dockOpen);
      dockToggle.innerHTML = `${face(pMe, 'xs')}<span>${dockOpen ? T.dockHide : (oT?.dockTitle || T.dockToggle)}</span>`;
      return;
    }
    playDock.classList.remove('dock-storm', 'dock-okey');
    document.body.classList.remove('dock-storm-open', 'dock-okey-open');
    if (PR.turn !== dockTurn) {
      dockTurn = PR.turn;
      dockManual = null;
      jokerOn = false; photo = ''; photoSrc = null; photoKey = 'none'; photoProp = 'none';
      dockKey = '';
    }
    const needs = Boolean(PR.needed?.includes(PR.me) && !PR.mine);
    dockOpen = dockManual !== null ? dockManual : needs;
    playDock.classList.toggle('hidden', !dockOpen);
    withPlayerState(() => {
      const pMe = me();
      playDock.querySelector('.dock-title').textContent = pMe?.name || T.dockToggle;
      if (dockOpen) {
        const key = phoneKey() + ':dock';
        if (key !== dockKey) {
          dockKey = key;
          dockBody.innerHTML = phoneView();
          setupPhone(dockBody, true);
        } else {
          const live = $('.live', dockBody);
          if (live) live.textContent = liveText();
        }
        hydrate();
        fitNames();
        updateTimers();
      }
      dockToggle.classList.remove('hidden');
      dockToggle.classList.toggle('needs', needs && !dockOpen);
      dockToggle.innerHTML = `${face(pMe, 'xs')}<span>${dockOpen ? T.dockHide : T.dockToggle}</span>`;
    });
  }

  const PALETTE = ['#000000', '#ffffff', '#7f7f7f', '#c3c3c3', '#8d5524', '#f1c27d', '#880015', '#ed1c24', '#ff7f27', '#ffc90e',
    '#fff200', '#b5e61d', '#22b14c', '#99d9ea', '#00a2e8', '#3f48cc', '#7092be', '#a349a4', '#c8bfe7', '#ffaec9'];
  const SIZES = [4, 9, 18, 32];

  function painterHtml() {
    const T = t();
    const tool = (v, icon, label, on) => `<button class="tl ${on ? 'on' : ''}" data-act="tool" data-v="${v}" title="${label}" aria-label="${label}">${icon}</button>`;
    return `<div class="paint-area"><div class="painter">
      <div class="toolbar">
        ${tool('pen', '✏️', T.pen, true)}${tool('eraser', '🧽', T.eraser)}${tool('fill', '🪣', T.fill)}${tool('hand', '✋', T.hand)}
        <button class="tl" data-act="undo" title="${T.undo}" aria-label="${T.undo}">↶</button>
        <button class="tl" data-act="redo" title="${T.redo}" aria-label="${T.redo}">↷</button>
        <button class="tl" data-act="clear" title="${T.clear}" aria-label="${T.clear}">🗑️</button>
        <button class="tl big-btn" data-act="big" title="${T.bigCanvas}" aria-label="${T.bigCanvas}" aria-pressed="false">⛶</button>
      </div>
      <div class="canvas-box"><canvas class="bg"></canvas><canvas class="ink" aria-label="${T.canvas}"></canvas><button class="unzoom hidden" data-act="unzoom" aria-label="${T.fitView}">1×</button></div>
      <p class="tiny paint-hint">${T.paintHint}</p>
    </div>
    <div class="paint-side"><div class="sizes">${SIZES.map((s, i) => `<button class="size-dot ${i === 1 ? 'on' : ''}" data-act="size" data-v="${s}" aria-label="${s}px"><i style="width:${Math.max(6, s * 0.7)}px;height:${Math.max(6, s * 0.7)}px"></i></button>`).join('')}</div>
    <div class="palette">${PALETTE.map((c, i) => `<button class="sw ${i ? '' : 'on'}" style="background:${c}" data-act="color" data-v="${c}" aria-label="${c}"></button>`).join('')}
      <label class="sw custom" title="${T.customColor}">🎨<input class="custom-color" type="color" value="#ff5d8f"></label></div></div></div>`;
  }

  // Marks the chosen tool/colour within the same drawing area (the game and the question sheet each have one).
  const markOn = (sel, el) => (el?.closest('.paint-area') || document).querySelectorAll(sel).forEach(x => x.classList.toggle('on', x === el));
  const watchColor = (root, pen) => { const c = $('.custom-color', root); if (c) c.oninput = () => { pen()?.color(c.value); markOn('.palette .sw', c.parentNode); }; };

  // Two stacked canvases at the photo's own pixel size: the photo (or blank paper) below, the player's ink above.
  // Ink is kept in photo pixels, so it stays on the same spot when the screen resizes or the phone turns,
  // and the drawing sent to the TV has exactly the photo's shape. The eraser only removes ink.
  function paint(box, baseSrc) {
    const bg = box.querySelector('.bg'), cv = box.querySelector('.ink'), frame = box.querySelector('.canvas-box');
    let W, H, N, b, x, ready = false;
    const setup = (w, h, img) => {
      W = bg.width = cv.width = w;
      H = bg.height = cv.height = h;
      N = W; // row length for the flood fill
      frame.style.setProperty('--ar', w / h);
      b = bg.getContext('2d');
      x = cv.getContext('2d', { willReadFrequently: true });
      b.fillStyle = '#fff';
      b.fillRect(0, 0, W, H);
      if (img) b.drawImage(img, 0, 0, W, H);
      ready = true;
    };
    setup(512, 512); // same as the photo size limit, so zoomed-in ink stays sharp enough
    if (baseSrc) {
      ready = false; // no ink until the photo has set the canvas size
      pic(baseSrc).then(u => {
        if (!u) { ready = true; return; }
        const img = new Image();
        img.onload = () => { setup(img.naturalWidth, img.naturalHeight, img); fitPhone(); }; // the photo's shape changes the height
        img.onerror = () => { ready = true; };
        img.src = u;
      });
      setTimeout(() => { ready = true; }, 5000); // a photo that never loads must not lock the pen
    }
    let tool = 'pen', color = '#000000', size = 9, last = null, dirty = false;
    const undos = [], redos = [];
    const snap = () => { undos.push(x.getImageData(0, 0, W, H)); if (undos.length > 30) undos.shift(); redos.length = 0; };
    const pos = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; };
    const brush = () => size * Math.max(W, H) / 360; // sizes look the same on any photo size
    const line = (a, c) => {
      x.globalCompositeOperation = tool === 'eraser' ? 'destination-out' : 'source-over';
      x.strokeStyle = color;
      x.lineWidth = tool === 'eraser' ? brush() * 2 : brush();
      x.lineCap = x.lineJoin = 'round';
      x.beginPath(); x.moveTo(...a); x.lineTo(...c); x.stroke();
      dirty = true;
    };
    function fill([px, py]) {
      const seen = document.createElement('canvas');
      seen.width = W;
      seen.height = H;
      const s = seen.getContext('2d');
      s.drawImage(bg, 0, 0); s.drawImage(cv, 0, 0);
      const src = s.getImageData(0, 0, W, H).data;
      const ink = x.getImageData(0, 0, W, H), d = ink.data;
      const start = Math.min(H - 1, py | 0) * N + Math.min(W - 1, px | 0), i0 = start * 4;
      const [r0, g0, b0] = [src[i0], src[i0 + 1], src[i0 + 2]];
      const [fr, fg, fb] = [1, 3, 5].map(i => parseInt(color.slice(i, i + 2), 16));
      const done = new Uint8Array(W * H), stack = [start];
      while (stack.length) {
        const p = stack.pop();
        if (done[p]) continue;
        done[p] = 1;
        const i = p * 4;
        if (Math.abs(src[i] - r0) + Math.abs(src[i + 1] - g0) + Math.abs(src[i + 2] - b0) > 60) continue;
        d[i] = fr; d[i + 1] = fg; d[i + 2] = fb; d[i + 3] = 255;
        const px2 = p % N;
        if (px2 > 0) stack.push(p - 1);
        if (px2 < N - 1) stack.push(p + 1);
        if (p >= N) stack.push(p - N);
        if (p < W * H - N) stack.push(p + N);
      }
      x.putImageData(ink, 0, 0);
      dirty = true;
    }
    // One finger draws; two fingers (or the hand tool) zoom up to 6× and move the picture. Ink positions come from the live rect, so they stay right.
    const fingers = new Map(), unzoomBtn = frame.querySelector('.unzoom');
    let z = 1, tx = 0, ty = 0, pinch = null, pan = null;
    const view = () => {
      const bw = frame.clientWidth, bh = frame.clientHeight;
      z = Math.min(6, Math.max(1, z));
      tx = Math.min(0, Math.max(bw - bw * z, tx)); ty = Math.min(0, Math.max(bh - bh * z, ty));
      for (const c of [bg, cv]) c.style.transform = z === 1 ? '' : `translate(${tx}px, ${ty}px) scale(${z})`;
      unzoomBtn?.classList.toggle('hidden', z === 1);
    };
    const mid = () => { const [a, c] = [...fingers.values()], r = frame.getBoundingClientRect(); return { x: (a.x + c.x) / 2 - r.left, y: (a.y + c.y) / 2 - r.top, d: Math.hypot(a.x - c.x, a.y - c.y) || 1 }; };
    cv.onpointerdown = e => {
      if (!ready) return;
      // a new touch with no finger down: forget any finger whose "up" the browser never sent (it froze the pen in zoom mode)
      if (e.isPrimary) { fingers.clear(); pinch = pan = null; last = null; }
      try { cv.setPointerCapture(e.pointerId); } catch {}
      fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (fingers.size === 2) { // a second finger: drop the dot the first one just made and start zooming
        if (last && undos.length) { x.putImageData(undos.pop(), 0, 0); }
        last = null;
        const m = mid(); pinch = { ...m, z, cx: (m.x - tx) / z, cy: (m.y - ty) / z };
        return;
      }
      if (pinch || fingers.size > 2) return;
      if (tool === 'hand') { pan = { x: e.clientX, y: e.clientY, tx, ty }; return; }
      snap();
      const p = pos(e);
      if (tool === 'fill') return fill(p);
      last = p;
      line(p, p);
    };
    cv.onpointermove = e => {
      if (fingers.has(e.pointerId)) fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pinch && fingers.size === 2) { const m = mid(); z = pinch.z * m.d / pinch.d; tx = m.x - pinch.cx * Math.min(6, Math.max(1, z)); ty = m.y - pinch.cy * Math.min(6, Math.max(1, z)); view(); return; }
      if (pan) { tx = pan.tx + e.clientX - pan.x; ty = pan.ty + e.clientY - pan.y; view(); return; }
      if (!last) return; const p = pos(e); line(last, p); last = p;
    };
    cv.onpointerup = cv.onpointercancel = cv.onlostpointercapture = e => { fingers.delete(e.pointerId); if (!fingers.size) pinch = null; last = pan = null; };
    // mouse wheel / trackpad pinch zooms around the pointer on computers
    cv.onwheel = e => { e.preventDefault(); const r = frame.getBoundingClientRect(), mx = e.clientX - r.left, my = e.clientY - r.top, cx = (mx - tx) / z, cy = (my - ty) / z; z *= Math.exp(-e.deltaY / 300); z = Math.min(6, Math.max(1, z)); tx = mx - cx * z; ty = my - cy * z; view(); };
    return {
      tool: v => { tool = v; },
      color: c => { color = c; if (tool === 'eraser') { tool = 'pen'; markOn('.toolbar [data-act=tool]', $('.toolbar [data-v=pen]', box)); } },
      size: s => { size = s; },
      undo: () => { if (!undos.length) return; redos.push(x.getImageData(0, 0, W, H)); x.putImageData(undos.pop(), 0, 0); },
      redo: () => { if (!redos.length) return; undos.push(x.getImageData(0, 0, W, H)); x.putImageData(redos.pop(), 0, 0); },
      clear: () => { snap(); x.clearRect(0, 0, W, H); },
      unzoom: () => { z = 1; tx = ty = 0; view(); },
      dirty: () => dirty,
      export: () => {
        const out = document.createElement('canvas');
        out.width = W;
        out.height = H;
        const o = out.getContext('2d');
        o.drawImage(bg, 0, 0); o.drawImage(cv, 0, 0);
        return exportCanvas(out);
      }
    };
  }

  // ================= PLAYERS' OWN QUESTIONS =================
  // A sheet over the game (outside #app, so re-renders don't touch it): the round keeps running underneath.
  let sheetCanvas = null, sheetKind = 'text', sheetBase = '';
  const sheet = document.createElement('div');
  sheet.id = 'sheet';
  sheet.className = 'sheet-wrap hidden';
  document.body.append(sheet);
  const fab = document.createElement('button');
  fab.id = 'sheet-open';
  fab.className = 'fab hidden';
  fab.dataset.act = 'contrib-open';
  document.body.append(fab);

  function openSheet(kind, base = sheetBase) {
    if (!R) return;
    const T = t();
    const keep = $('#c-text', sheet)?.value || '';
    sheetKind = kind;
    sheetBase = kind === 'drawing' ? base : '';
    const withPhoto = R.players.filter(p => isPic(p.image));
    sheet.innerHTML = `<div class="sheet" role="dialog" aria-modal="true" aria-label="${T.addQ}">
      <div class="sheet-head"><b>✍️ ${T.addQ}</b><button class="icon-button" data-act="contrib-close" aria-label="${T.cClose}">✕</button></div>
      <div class="seg">${Object.entries(T.cKinds).map(([v, n]) => `<button class="btn sm ${v === kind ? 'on' : ''}" data-act="contrib-kind" data-v="${v}">${n}</button>`).join('')}</div>
      <p class="tiny">${T.cHelp[kind]}</p>
      <form class="stack" data-form="contrib" novalidate>
        <textarea id="c-text" rows="2" maxlength="120" placeholder="${kind === 'text' ? T.addQPh : T.cTextPh}">${esc(keep)}</textarea><small class="tiny c-left"></small>
        ${kind === 'options' ? [1, 2, 3, 4].map(i => `<input class="c-opt" maxlength="40" placeholder="${T.cOptPh(i)}">`).join('') : ''}
        ${kind === 'drawing' ? `<p class="tiny">${T.cBase}</p><div class="seg bases"><button type="button" class="btn sm ${sheetBase ? '' : 'on'}" data-act="contrib-base" data-v="">${T.cBlank}</button>${withPhoto.map(p => `<button type="button" class="btn sm ${sheetBase === p.id ? 'on' : ''}" data-act="contrib-base" data-v="${p.id}">${face(p, 'xs')}<span class="nm">${esc(p.name)}</span></button>`).join('')}</div>${painterHtml()}` : ''}
        <button class="btn primary">${T.addQBtn}</button>
      </form>
      ${R.myCustom.length ? `<p class="tiny">${T.cMine(R.myCustom.length)}: ${R.myCustom.map(q => esc(q.text)).join(' · ')}</p>` : ''}</div>`;
    sheet.classList.remove('hidden');
    sheetCanvas = kind === 'drawing' ? paint($('.painter', sheet), sheetBase ? pl(sheetBase)?.image : '') : null;
    watchColor(sheet, () => sheetCanvas);
    const text = $('#c-text', sheet), left = $('.c-left', sheet);
    const count = () => { left.textContent = T.cLeft(120 - text.value.length); };
    text.oninput = count;
    count();
    hydrate();
    fitNames();
    text.focus();
  }

  function closeSheet() {
    sheet.classList.add('hidden');
    sheet.innerHTML = '';
    sheetCanvas = null;
  }

  // Checked here first so nothing empty, too long or half-made is sent; the server checks again.
  async function sendSheet(form) {
    const T = t();
    const text = $('#c-text', form).value.trim();
    if (!text) return toast(T.err.emptyQuestion);
    if (text.length > 120) return toast(T.err.tooLong);
    const extra = {};
    if (sheetKind === 'options') {
      const options = [...form.querySelectorAll('.c-opt')].map(i => i.value.trim()).filter(Boolean);
      if (options.length < 2 || new Set(options.map(o => o.toLocaleLowerCase(lang()))).size < options.length) return toast(T.err.badOptions);
      extra.options = options;
    }
    if (sheetKind === 'drawing') {
      if (!sheetCanvas?.dirty()) return toast(T.err.emptyDrawing);
      extra.value = sheetCanvas.export();
      if (sheetBase) extra.base = sheetBase;
    }
    if (await act('custom', { text, ...extra }, !!(S.tv && S.playerToken))) {
      toast(T.added);
      closeSheet();
    }
  }

  // ================= HOME & JOIN =================
  let joinAvatar = Math.floor(Math.random() * AV.length);
  let joinImage = '', joinSrc = null, joinFx = 'none', joinProp = 'none', joinThumbs = {};

  function home() {
    if (packaged && !params.has('room')) return createRoom();
    screen = home;
    document.body.classList.remove('is-tv', 'at-lobby', 'storm-on', 'okey-on', 'dock-storm-open', 'dock-okey-open');
    document.body.classList.add('at-home');
    const T = t();
    $('#room-mark').textContent = '';
    paintHeader();
    // Where the room lives: online (Cloudflare) or a computer at home on the same Wi-Fi, where nothing leaves the house.
    const onLan = location.protocol === 'http:' && isLan(location.hostname);
    const where = store.get('masa.where') || (onLan ? 'local' : 'online');
    if (innerWidth >= 900) globalThis.MasaStage?.update({ theme: 'lobby', phase: 'home', turn: 0, route: [] });
    else globalThis.MasaStage?.hide();
    const playable = (where === 'local') === onLan;
    const note = where === 'local'
      ? (onLan ? `<p class="where-note ok">🔒 ${T.localOn(esc(location.host))}</p>`
        : `<div class="where-note"><p>${T.localHow}</p><form data-form="lan" class="row"><input id="lan" inputmode="url" autocomplete="off" placeholder="192.168.1.20" value="${esc(store.get('masa.lan') || '')}" aria-label="${T.lanPh}"><button class="btn primary sm">${T.connect}</button></form></div>`)
      : (onLan ? `<div class="where-note"><p>${T.onlineFromLan}</p><a class="btn primary" href="${esc(globalThis.COUCHFUN_WEB_URL || '')}">${T.openOnline}</a></div>` : `<p class="where-note">${T.onlineNote}</p>`);
    A.innerHTML = `<section class="home">
      <h1 class="logo"><img class="art-logo" src="scenes/logo.webp" alt="MASA!"></h1>
      <p class="lead">${T.tagline}</p>
      <div class="seg where" role="group" aria-label="${T.whereLabel}">
        <button class="btn ${where === 'online' ? 'on' : ''}" data-act="where" data-v="online" aria-pressed="${where === 'online'}">🌐 ${T.whereOnline}<small>${T.whereOnlineSub}</small></button>
        <button class="btn ${where === 'local' ? 'on' : ''}" data-act="where" data-v="local" aria-pressed="${where === 'local'}">🏠 ${T.whereLocal}<small>${T.whereLocalSub}</small></button>
      </div>
      ${note}
      <div class="cards" ${playable ? '' : 'hidden'}>
        <button class="card-btn party-btn" data-act="tv" data-auto><span class="mini-polaroids" aria-hidden="true"><i></i><i></i></span><b>${T.partyName}</b><small>${T.partySub}</small></button>
        <button class="card-btn storm-btn" data-act="tv-storm"><span class="mini-cards" aria-hidden="true"><i></i><i></i><i></i></span><b>${globalThis.MasaStorm?.text(lang()).name}</b><small>${globalThis.MasaStorm?.text(lang()).sub}</small></button>
        <button class="card-btn okey-btn" data-act="tv-okey"><span class="mini-tiles" aria-hidden="true"><i>10</i><i>11</i></span><b>${globalThis.MasaOkey?.text(lang()).name}</b><small>${globalThis.MasaOkey?.text(lang()).sub}</small></button>
        <form class="card-btn join-card" data-form="code"><span class="card-ic" aria-hidden="true">📱</span><b>${T.joinBtn}</b>
          <input id="code" maxlength="5" placeholder="${T.codePh}" autocomplete="off" autocapitalize="characters" value="${esc(params.get('room') || '')}" aria-label="${T.codePh}">
          <button class="btn primary">${T.cont}</button></form>
      </div>
      <details class="adv"><summary>${T.adv}</summary>
        <form data-form="api" class="stack"><input id="api" placeholder="http://192.168.1.20:4173/api" value="${esc(store.get('masa.api') || '')}"><button class="btn sm">${T.save}</button></form>
        <p class="tiny">${T.advNote(esc(apiBase()))}</p></details>
    </section>`;
    A.querySelector('[data-auto]')?.focus();
  }

  function syncStudioUi(root, imgSel, dataUrl, fxAct, fxKey, propAct, propKey, btn) {
    const img = $(imgSel, root);
    if (img) img.src = dataUrl;
    for (const el of root.querySelectorAll(`[data-act="${fxAct}"]`)) {
      const on = el.dataset.v === fxKey;
      el.classList.toggle('on', on);
      el.setAttribute('aria-checked', on);
    }
    for (const el of root.querySelectorAll(`[data-act="${propAct}"]`)) {
      const on = el.dataset.v === propKey;
      el.classList.toggle('on', on);
      el.setAttribute('aria-checked', on);
    }
    btn?.scrollIntoView({ inline: 'center', block: 'nearest' });
  }

  function joinMarkup(code, nameVal, T) {
    return `<form class="stack" data-form="join" data-code="${esc(code)}">
      <label class="photo-add ${joinImage ? 'has' : ''}">${joinImage ? `<img src="${joinImage}" alt="">` : `<span class="cam">📷</span><b>${T.tapPhoto}</b>`}<input id="jcam" type="file" accept="image/*" capture="user" hidden></label>
      ${joinSrc ? fxStudioHtml(T, joinThumbs, joinFx, joinProp, 'jfx', 'jprop') : ''}
      ${joinImage ? `<button type="button" class="link" data-act="photo">${T.selfieRetake}</button>` : ''}
      <p class="tiny">${T.selfieNote}</p>
      <input id="name" maxlength="16" placeholder="${T.namePh}" autocomplete="nickname" required value="${esc(nameVal)}">
      ${joinImage ? `<button class="btn primary">${T.sit}</button>` : `<button type="button" class="btn primary" data-act="photo">${T.selfieNew}</button><button class="link">${T.noPhoto}</button>`}
    </form>`;
  }

  function bindJoinCamera(root, onDone) {
    const jcam = $('#jcam', root);
    if (!jcam) return;
    jcam.onchange = async e => {
      if (!e.target.files[0]) return;
      try {
        const raw = await fileToImage(e.target.files[0], 512, selfieInput(e.target));
        joinSrc = await loadImg(raw);
        joinFx = 'none'; joinProp = 'none';
        joinThumbs = fxThumbsOf(joinSrc);
        joinImage = raw;
      } catch { toast(t().photoFail); }
      onDone();
    };
  }

  function joinForm(code) {
    screen = () => { const n = $('#name', A)?.value; joinForm(code); if (n) $('#name', A).value = n; };
    document.body.classList.remove('at-home', 'at-lobby');
    globalThis.MasaStage?.hide();
    const T = t();
    paintHeader();
    A.innerHTML = `<section class="phone join">
      <p class="eyebrow">${T.room(esc(code))}</p><h1>${T.whoPlaying}</h1>
      ${joinMarkup(code, store.get('masa.name') || '', T)}<button type="button" class="link" data-act="home">${T.homeBtn}</button></section>`;
    bindJoinCamera(A, () => screen());
  }

  async function createRoom(game = S.game || store.get('masa.game') || '') {
    screen = () => createRoom(game);
    store.set('masa.game', game || null);
    rev = 0; pRev = 0; PR = null;
    tvKey = '';
    tvSceneKey = '';
    hideDock();
    globalThis.MasaStorm?.reset();
    globalThis.MasaOkey?.reset();
    const T = t();
    document.body.classList.remove('at-home', 'at-lobby', 'storm-on', 'okey-on');
    document.body.classList.add('is-tv');
    A.innerHTML = `<section class="home"><h1 class="logo">${LOGO}</h1><p class="lead">${T.preparing}</p></section>`;
    try {
      const j = await call('/rooms', { length: 'normal', lang: prefLang(), ...(game ? { game } : {}) }, '');
      if (game && j.state?.game !== game) {
        A.innerHTML = `<section class="home"><h1 class="logo">${LOGO}</h1><p class="lead">${T.serverOutdated}</p>
          <button class="btn primary" data-act="home" data-auto>${T.homeBtn}</button></section>`;
        A.querySelector('[data-auto]')?.focus();
        return;
      }
      S = { code: j.code, token: j.token, tv: true, joinBase: j.joinBase, game };
      store.set('masa.session', S);
      history.replaceState(null, '', location.pathname + '?tv=1');
      apply(j);
      poll();
    } catch (e) {
      A.innerHTML = `<section class="home"><h1 class="logo">${LOGO}</h1><p class="lead">${errText(e)}</p>
        <button class="btn primary" data-act="retry" data-auto>${T.retry}</button><button class="btn" data-act="home">${T.homeBtn}</button></section>`;
      A.querySelector('[data-auto]')?.focus();
    }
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
    $('#speak-button').classList.toggle('hidden', R?.game === 'storm' || R?.game === 'okey');
    // Any player or TV host can leave back to Home at any time.
    const leaveBtn = $('#leave-button');
    if (leaveBtn) {
      leaveBtn.classList.toggle('hidden', !(R || S.code));
      leaveBtn.textContent = '🚪';
      leaveBtn.title = leaveBtn.ariaLabel = T.leave;
    }
    // TV and captain can close the room from any screen.
    const close = $('#close-button');
    close.classList.toggle('hidden', !(R && R.canControl));
    if (!close.classList.contains('armed')) { close.textContent = '🗑️'; close.title = close.ariaLabel = T.closeRoom; }
  }

  $('#leave-button').onclick = () => leave();
  if (brand) brand.onclick = e => { if (R || S.code) { e.preventDefault(); leave(); } };

  $('#lang-button').onclick = () => {
    const langs = Object.keys(TEXT);
    const nextLang = langs[(langs.indexOf(lang()) + 1) % langs.length];
    if (R) {
      if (R.phase === 'lobby' && R.canControl) act('settings', { lang: nextLang });
      else toast(t().langCaptain);
      return;
    }
    store.set('masa.lang', nextLang);
    setDocLang(nextLang);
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
    if (!speakOn()) say();
    paintHeader();
  };

  // ---------- events ----------
  const handlers = {
    tv: () => { store.set('masa.session', null); S = {}; createRoom(''); },
    'tv-storm': () => { store.set('masa.session', null); S = {}; createRoom('storm'); },
    'tv-okey': () => { store.set('masa.session', null); S = {}; createRoom('okey'); },
    'play-here': () => {
      if (!R?.code || S.playerToken) return;
      renderDockJoin();
    },
    'dock-close': () => {
      if (dockJoin) { dockJoin = false; dockOpen = false; playDock.classList.add('hidden'); dockBody.innerHTML = ''; }
      else { dockManual = false; drawDock(); }
    },
    'dock-toggle': () => {
      if (!S.tv || !S.playerToken || !PR) return;
      dockManual = !dockOpen;
      drawDock();
    },
    st: b => {
      const inDock = !!b.closest('#play-dock');
      if (inDock) globalThis.MasaStorm.click(b, { ...stormHelp, D: dockBody, R: () => PR, isDock: true });
      else globalThis.MasaStorm.click(b, stormHelp);
    },
    ok: b => {
      const inDock = !!b.closest('#play-dock');
      if (inDock) globalThis.MasaOkey.click(b, { ...stormHelp, D: dockBody, R: () => PR, isDock: true });
      else globalThis.MasaOkey.click(b, stormHelp);
    },
    where: b => { store.set('masa.where', b.dataset.v); home(); },
    retry: () => createRoom(),
    home: () => {
      clearTimeout(pollTimer);
      S = {}; rev = 0; R = null; PR = null; pRev = 0;
      store.set('masa.session', null);
      hideDock();
      globalThis.MasaStorm?.reset();
      globalThis.MasaOkey?.reset();
      history.replaceState(null, '', location.pathname);
      home();
    },
    photo: b => $('#jcam', b?.closest('#play-dock') || document)?.click(),
    start: () => act('start'),
    next: () => act('next'),
    again: () => act('again'),
    close: () => act('close'),
    len: b => act('settings', { length: b.dataset.v }),
    mode: b => act('settings', { mode: b.dataset.v }),
    lang: b => act('settings', { lang: b.dataset.v }),
    ep: b => { const on = R.themes || [], id = b.dataset.v; act('settings', { themes: on.includes(id) ? on.filter(x => x !== id) : [...on, id] }); },
    eprandom: () => act('settings', { themes: [] }),
    kick: b => act('remove', { id: b.dataset.id }),
    leave: () => leave(),
    joker: b => { jokerOn = !jokerOn; b.classList.toggle('on', jokerOn); b.setAttribute('aria-pressed', jokerOn); },
    ans: b => {
      if (busy) return;
      const inDock = !!b.closest('#play-dock');
      b.classList.add('launching');
      sfx('tap');
      navigator.vibrate?.(20);
      submit(b.hasAttribute('data-int') ? Number(b.dataset.v) : b.dataset.v, inDock).then(ok => { if (!ok) b.classList.remove('launching'); });
    },
    color: b => { pen(b)?.color(b.dataset.v); markOn('.palette .sw', b); },
    size: b => { pen(b)?.size(Number(b.dataset.v)); markOn('.sizes .size-dot', b); },
    tool: b => { pen(b)?.tool(b.dataset.v); markOn('.toolbar [data-act=tool]', b); },
    undo: b => pen(b)?.undo(),
    redo: b => pen(b)?.redo(),
    clear: b => pen(b)?.clear(),
    unzoom: b => pen(b)?.unzoom(),
    big: b => { const on = b.closest('.paint-area').classList.toggle('full'); b.setAttribute('aria-pressed', on); pen(b)?.unzoom(); fitPhone(); },
    'send-canvas': b => { const inDock = !!b.closest('#play-dock'); const api = inDock ? dockCanvasApi : canvasApi; api && submit(api.export(), inDock); },
    'send-photo': b => { const inDock = !!b.closest('#play-dock'); photo && submit(photo, inDock); },
    fx: b => { if (!photoSrc) return; const root = b.closest('#play-dock') || A; photoKey = b.dataset.v; photo = exportCanvas(photoFx(photoSrc, photoKey, 512, photoProp), 60000); syncStudioUi(root, '.photo img', photo, 'fx', photoKey, 'prop', photoProp, b); },
    prop: b => { if (!photoSrc) return; const root = b.closest('#play-dock') || A; photoProp = b.dataset.v; photo = exportCanvas(photoFx(photoSrc, photoKey, 512, photoProp), 60000); syncStudioUi(root, '.photo img', photo, 'fx', photoKey, 'prop', photoProp, b); },
    jfx: b => { if (!joinSrc) return; const root = b.closest('#play-dock') || A; joinFx = b.dataset.v; joinImage = exportCanvas(photoFx(joinSrc, joinFx, 512, joinProp), 60000); syncStudioUi(root, '.photo-add img', joinImage, 'jfx', joinFx, 'jprop', joinProp, b); },
    jprop: b => { if (!joinSrc) return; const root = b.closest('#play-dock') || A; joinProp = b.dataset.v; joinImage = exportCanvas(photoFx(joinSrc, joinFx, 512, joinProp), 60000); syncStudioUi(root, '.photo-add img', joinImage, 'jfx', joinFx, 'jprop', joinProp, b); },
    'self-draw': b => { const inDock = !!b.closest('#play-dock'); selfDraw = (inDock ? PR : R).turn; if (inDock) { dockKey = ''; drawDock(); } else { lastKey = ''; draw(); } },
    skip: async b => { const inDock = !!b.closest('#play-dock'); if (await act('answer', { skip: true }, inDock)) toast(t().skipped); },
    ready: async b => { const inDock = !!b.closest('#play-dock'); b.disabled = true; await act('ready', {}, inDock); },
    'contrib-open': () => openSheet('text'),
    'contrib-close': () => closeSheet(),
    'contrib-kind': b => openSheet(b.dataset.v),
    'contrib-base': b => openSheet('drawing', b.dataset.v)
  };
  const pen = b => (b?.closest('#sheet') ? sheetCanvas : b?.closest('#play-dock') ? dockCanvasApi : canvasApi);

  async function submit(value, asPlayer = false) {
    const ok = await act('answer', { value, joker: jokerOn }, asPlayer);
    if (ok) {
      sfx('submit');
      navigator.vibrate?.(30);
    }
    return !!ok;
  }

  document.addEventListener('click', e => {
    const b = e.target.closest('[data-act]');
    if (!b || b.disabled) return;
    e.preventDefault();
    handlers[b.dataset.act]?.(b);
  });

  document.addEventListener('submit', async e => {
    e.preventDefault();
    const f = e.target;
    const T = t();
    if (f.dataset.form === 'code') {
      const code = $('#code').value.trim().toUpperCase();
      if (!/^[A-Z2-9]{5}$/.test(code)) return toast(T.codeLen);
      history.replaceState(null, '', location.pathname + '?room=' + code);
      joinForm(code);
    } else if (f.dataset.form === 'lan') {
      // Accepts "192.168.1.20", "192.168.1.20:4173" or a full http:// address; only home-network addresses.
      const raw = $('#lan').value.trim().replace(/^https?:\/\//, '').replace(/\/.*$/, '');
      const host = raw.includes(':') ? raw : raw + ':4173';
      if (!raw || !isLan(host.split(':')[0])) return toast(T.lanBad);
      store.set('masa.lan', raw);
      location.href = 'http://' + host + '/';
    } else if (f.dataset.form === 'api') {
      store.set('masa.api', $('#api').value.trim() || null);
      toast(T.saved);
      home();
    } else if (f.dataset.form === 'text') {
      const inDock = !!f.closest('#play-dock');
      const v = $('#text', f).value.trim();
      if (v) submit(v, inDock);
    } else if (f.dataset.form === 'num') {
      const inDock = !!f.closest('#play-dock');
      const g = parseGuess($('#num', f).value, Number(f.dataset.dec));
      if (g.error) return toast(g.error);
      submit(g.value, inDock);
    } else if (f.dataset.form === 'contrib') {
      sendSheet(f);
    } else if (f.dataset.form === 'okey-chat') {
      const inDock = !!f.closest('#play-dock');
      const v = $('#ok-chat-in', f).value.trim();
      if (v) globalThis.MasaOkey.sendChat(v, inDock ? { ...stormHelp, D: dockBody, R: () => PR } : stormHelp, inDock);
    } else if (f.dataset.form === 'join') {
      if (busy) return;
      const inDock = !!f.closest('#play-dock');
      const name = $('#name', f).value.trim();
      if (!name) return toast(T.err.name);      busy = true;
      try {
        const code = f.dataset.code;
        const j = await call('/rooms/' + code + '/join', { name, avatar: joinAvatar, image: joinImage || undefined }, '');
        store.set('masa.name', name);
        joinImage = ''; joinSrc = null; joinFx = 'none'; joinProp = 'none'; joinThumbs = {};
        if (inDock && S.tv) {
          dockJoin = false; pRev = 0; dockManual = null; dockKey = '';
          S.playerToken = j.token;
          store.set('masa.session', S);
          sfx('join');
          applyPlayer(j);
          tvKey = '';
          draw();
          poll();
        } else {
          rev = 0;
          S = { code, token: j.token, tv: false };
          store.set('masa.session', S);
          history.replaceState(null, '', location.pathname + '?room=' + code);
          sfx('join');
          apply(j);
          poll();
        }
      } catch (err) {
        toast(errText(err));
        if (err.status === 404) { history.replaceState(null, '', location.pathname); home(); } // a wrong code goes back to the start
      } finally {
        busy = false;
      }
    }
  });

  // TV remotes send arrow keys: move focus to the nearest button in that direction.
  document.addEventListener('keydown', e => {
    const dir = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.key];
    if (!dir || /INPUT|TEXTAREA/.test(document.activeElement?.tagName)) return;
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
