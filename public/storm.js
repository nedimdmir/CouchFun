// Renk Fırtınası: the card game's screens. app.js hands over its helpers (h) and calls draw()/click().
// Our own look: four colours of our own, a tilted diamond on each card, our own symbols and names.
(() => {
  'use strict';
  const COLORS = ['#ff5d73', '#ffc23d', '#2ed3a5', '#8b6cff'];
  const TXT = {
    tr: {
      name: 'Renk Fırtınası', sub: 'Rengi ya da işareti eşleştir, elindeki kartları ilk sen bitir.',
      colors: ['Mercan', 'Güneş', 'Nane', 'Mor'], scan: u => `Telefonunla QR kodu okut ya da ${u} adresine girip kodu yaz.`,
      players: 'Oyuncular', addBot: '+ Bot ekle', start: 'Dağıt ve başla', needTwo: 'En az 2 oyuncu (botlar sayılır)',
      rules: 'Ev kuralları', target: 'Oyun', one: 'Tek el', pts: n => `${n} puana`,
      rule: { stack: ['Ceza biriktir', '+2 üstüne +2, +4 üstüne +4 atılır; cezayı atamayan hepsini çeker.'], sevenZero: ['7-0', '7 atan biriyle elini değiştirir, 0 atınca bütün eller sıradakine geçer.'],
        jumpIn: ['Araya gir', 'Ortadakinin aynısı sende varsa sıranı beklemeden atabilirsin.'], drawUntil: ['Uyana kadar çek', 'Atacak kartın yoksa uyan kart gelene kadar çekersin.'] },
      bot: 'bot', you: 'sen', yourTurn: 'Sıra sende!', turnOf: n => `Sıra: ${n}`, draw: 'Kart çek', pass: 'Pas geç', last: 'Son kart!', catch: n => `Yakala: ${n} son kartı demedi!`,
      pickColor: 'Renk seç', swapWith: 'Kiminle elini değiştireceksin?', cancel: 'Vazgeç', pending: n => `+${n} ceza birikti`, cards: n => `${n} kart`,
      drew: (a, n) => `${a} ${n} kart çekti`, hit: (a, n) => `${a} +${n} yedi`, caught: a => `${a} yakalandı: +2 kart`, swapped: (a, b) => `${a} ile ${b} ellerini değiştirdi`,
      rotated: 'Bütün eller el değiştirdi', played: a => `${a} oynadı`, wins: n => `${n} eli bitirdi!`, got: n => `+${n} puan`, gameWin: n => `${n} kazandı!`,
      again: 'Yeni oyun', close: 'Odayı kapat', nextHand: 'Sonraki el birazdan', joined: 'Masaya oturdun!', waitStart: 'Kaptan oyunu başlatınca kartların gelecek.',
      dirCw: 'Saat yönü', dirCcw: 'Ters yön', mustColor: 'Önce renk seç', lastTip: 'İkinci son kartını atarken "Son kart!" de, yoksa yakalanırsın.'
    },
    en: {
      name: 'Color Storm', sub: 'Match the colour or the symbol and empty your hand first.',
      colors: ['Coral', 'Sun', 'Mint', 'Violet'], scan: u => `Scan the QR code with your phone, or open ${u} and type the code.`,
      players: 'Players', addBot: '+ Add a bot', start: 'Deal and start', needTwo: 'At least 2 players (bots count)',
      rules: 'House rules', target: 'Game', one: 'One hand', pts: n => `To ${n} points`,
      rule: { stack: ['Stack penalties', '+2 on +2, +4 on +4; whoever can\'t answer draws them all.'], sevenZero: ['7-0', 'A 7 swaps hands with a player you pick; a 0 passes every hand along.'],
        jumpIn: ['Jump in', 'Hold the exact same card as the pile? Throw it in, even out of turn.'], drawUntil: ['Draw till it fits', 'No card to play? Keep drawing until one fits.'] },
      bot: 'bot', you: 'you', yourTurn: 'Your turn!', turnOf: n => `${n}'s turn`, draw: 'Draw a card', pass: 'Pass', last: 'Last card!', catch: n => `Catch ${n}: no "last card" call!`,
      pickColor: 'Pick a colour', swapWith: 'Swap hands with whom?', cancel: 'Cancel', pending: n => `+${n} penalty building`, cards: n => `${n} cards`,
      drew: (a, n) => `${a} drew ${n}`, hit: (a, n) => `${a} takes +${n}`, caught: a => `${a} got caught: +2 cards`, swapped: (a, b) => `${a} and ${b} swapped hands`,
      rotated: 'Every hand moved along', played: a => `${a} played`, wins: n => `${n} emptied their hand!`, got: n => `+${n} points`, gameWin: n => `${n} wins!`,
      again: 'New game', close: 'Close the room', nextHand: 'Next hand in a moment', joined: 'You\'re at the table!', waitStart: 'Your cards arrive when the captain starts.',
      dirCw: 'Clockwise', dirCcw: 'Reversed', mustColor: 'Pick a colour first', lastTip: 'Say "Last card!" as you play your second-to-last card, or you can be caught.'
    }
  };
  const SYM = { skip: '⊘', rev: '⇄', d2: '+2', wild: '✦', w4: '+4' };
  const sym = v => SYM[v] ?? v;
  let pick = null; // a wild or 7 waiting for the colour / the swap partner
  let seenN = 0, lastKey = '';

  const card = (c, cls = '', attrs = '') => `<span class="sc ${c.c === null ? 'wild' : ''} ${/^\d$/.test(c.v) ? '' : 'act'} ${cls}" style="--cc:${c.c === null ? '#222' : COLORS[c.c]}" ${attrs}>
    <i class="k1">${sym(c.v)}</i><b>${sym(c.v)}</b><i class="k2">${sym(c.v)}</i></span>`;
  // your hand grouped by colour, numbers before symbols, wild cards last
  const ORDER = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', 'skip', 'rev', 'd2', 'wild', 'w4'];
  const sorted = hand => [...hand].sort((a, b) => (a.c ?? 9) - (b.c ?? 9) || ORDER.indexOf(a.v) - ORDER.indexOf(b.v));
  const back = (cls = '') => `<span class="sc back ${cls}"><b>RF</b></span>`;

  function draw(h) {
    const R = h.R(), T = TXT[R.lang] || TXT.en;
    if (pick && !R.hand.some(c => c.id === pick.id)) pick = null; // the card left the hand (swap, turn timer)
    h.setDocLang(R.lang);
    document.body.classList.toggle('is-tv', h.tv());
    document.body.classList.add('storm-on');
    if (h.tv()) globalThis.MasaStage?.update({ theme: 'lobby', phase: R.phase === 'play' ? 'storm' : 'lobby', turn: 0, route: [] });
    else globalThis.MasaStage?.hide();
    h.header();
    // sounds for what just happened on the table
    if (R.last && R.last.n !== seenN) {
      if (seenN) h.sfx(R.last.caught ? 'sad' : R.last.hit || R.last.drew > 1 ? 'whoosh' : R.last.card ? 'tap' : 'tick');
      seenN = R.last.n;
    }
    if (h.tv()) h.A.innerHTML = tv(h, R, T);
    else {
      const key = [R.turn, R.phase, pick?.id, pick?.step].join(':');
      if (key !== lastKey) { lastKey = key; h.A.innerHTML = phone(h, R, T); $('.hand .on')?.scrollIntoView?.({ inline: 'center', block: 'nearest' }); }
    }
    h.after();
  }
  const $ = s => document.querySelector(s);

  const name = (R, id) => R.players.find(p => p.id === id)?.name || '?';
  function event(R, T) {
    const l = R.last;
    if (!l) return '';
    if (l.caught) return T.caught(name(R, l.caught));
    if (l.swap) return T.swapped(name(R, l.by), name(R, l.swap));
    if (l.rotate) return T.rotated;
    if (l.hit) return T.hit(name(R, l.hit.id), l.hit.n);
    if (l.drew) return T.drew(name(R, l.by), l.drew);
    return T.played(name(R, l.by));
  }
  const ruleBtns = (R, T, act) => `<div class="st-rules">${Object.keys(T.rule).map(k => `<button class="btn st-rule ${R.rules[k] ? 'on' : ''}" ${act ? `data-act="st" data-t="rules" data-v='${JSON.stringify({ [k]: !R.rules[k] })}'` : 'disabled'} aria-pressed="${R.rules[k]}"><b>${T.rule[k][0]}</b><small>${T.rule[k][1]}</small></button>`).join('')}</div>
    <div class="seg">${[0, 200, 500].map(n => `<button class="btn sm ${R.rules.target === n ? 'on' : ''}" ${act ? `data-act="st" data-t="rules" data-v='{"target":${n}}'` : 'disabled'}>${n ? T.pts(n) : T.one}</button>`).join('')}</div>`;
  const seatList = (h, R, T, edit) => `<ul class="st-seats">${R.players.map(p => `<li>${h.face(p, 'sm')}<span class="nm">${h.esc(p.name)}</span>${p.bot ? `<em>${T.bot}</em>` : ''}${p.id === R.me ? `<em>${T.you}</em>` : ''}
    ${edit && p.bot ? `<button class="x" data-act="st" data-t="unbot" data-v='{"id":"${p.id}"}' aria-label="×">×</button>` : ''}</li>`).join('')}</ul>`;

  // ---------- TV: the table ----------
  function tv(h, R, T) {
    if (R.phase === 'lobby') {
      const url = h.joinUrl();
      return `<section class="tv st-lobby">
        <div class="join-box"><h1 class="st-logo">${T.name}</h1><p class="lead">${T.sub}</p>
          <p class="tiny">${T.scan(h.esc(url.replace(/^https?:\/\//, '').replace(/\?room=.*/, '')))}</p>
          <div class="qr">${globalThis.roomQR ? roomQR(url) : ''}</div><div class="code">${h.esc(R.code)}</div></div>
        <div class="lobby-side"><h2>${T.players} <small>${R.players.length}/8</small></h2>${seatList(h, R, T, true)}
          <button class="btn" data-act="st" data-t="bot" ${R.players.length >= 8 ? 'disabled' : ''}>${T.addBot}</button>
          <h2>${T.rules}</h2>${ruleBtns(R, T, true)}
          <button class="btn primary" data-act="st" data-t="start" data-auto ${R.players.length < 2 ? 'disabled' : ''}>${R.players.length < 2 ? T.needTwo : T.start}</button></div></section>`;
    }
    if (R.phase !== 'play') return result(h, R, T, true);
    const fly = R.last?.card && R.last.n !== tv.n;
    tv.n = R.last?.n;
    return `<section class="tv st-table" style="--tc:${COLORS[R.color]}">
      <div class="st-ring">${R.players.map(p => `<div class="st-seat ${p.id === R.cur ? 'now' : ''} ${p.id === R.exposed ? 'exposed' : ''}">
        ${h.face(p, 'sm')}<span class="nm">${h.esc(p.name)}</span><div class="fan">${Array.from({ length: Math.min(p.count, 12) }, () => back('mini')).join('')}</div>
        <b class="cnt">${p.count}</b>${p.count === 1 && p.safe ? `<i class="lastflag">${T.last}</i>` : ''}<small class="pts">${p.score}</small></div>`).join('')}</div>
      <div class="st-center"><div class="st-deck">${back()}${back('b2')}<small>${R.deckLeft}</small></div>
        <div class="st-pile"><div class="halo"></div>${R.top ? card(R.top, fly ? 'fly' : '') : ''}</div>
        <div class="st-dir ${R.dir < 0 ? 'ccw' : ''}" title="${R.dir < 0 ? T.dirCcw : T.dirCw}">⟳</div></div>
      <p class="st-event">${h.esc(event(R, T))}${R.pending ? ` · <b>${T.pending(R.pending)}</b>` : ''}</p>
      <p class="st-turn">${T.turnOf(h.esc(name(R, R.cur)))} · <span style="color:${COLORS[R.color]}">${T.colors[R.color]}</span></p>
      <div class="timer" aria-hidden="true"><i></i><b></b></div></section>`;
  }

  function result(h, R, T, onTv) {
    const res = R.result, w = R.players.find(p => p.id === res?.winner);
    const ranked = [...R.players].sort((a, b) => b.score - a.score);
    return `<section class="${onTv ? 'tv' : 'phone center'} st-result">${h.face(w, onTv ? 'xl' : 'lg')}
      <h1>${R.phase === 'end' ? T.gameWin(h.esc(w?.name)) : T.wins(h.esc(w?.name))}</h1><p class="st-got">${T.got(res?.got || 0)}</p>
      <ol class="st-score">${ranked.map(p => `<li>${h.face(p, 'xs')}<span class="nm">${h.esc(p.name)}</span><b>${p.score}</b></li>`).join('')}</ol>
      ${R.phase === 'end' ? (R.canControl ? `<button class="btn primary" data-act="st" data-t="again" data-auto>${T.again}</button><button class="btn" data-act="st" data-t="close">${T.close}</button>` : '') : `<p class="hint">${T.nextHand}</p><div class="timer" aria-hidden="true"><i></i><b></b></div>`}</section>`;
  }

  // ---------- phone: your hand ----------
  function phone(h, R, T) {
    const me = R.players.find(p => p.id === R.me);
    const top = `<div class="me-bar">${h.face(me, 'sm')}<b class="nm">${h.esc(me?.name)}</b><span>${me?.score ?? 0}</span></div>`;
    if (R.phase === 'lobby') {
      return `${top}<section class="phone center st-plobby"><h1 class="st-logo sm">${T.name}</h1><p>${R.canControl ? T.sub : T.waitStart}</p>${seatList(h, R, T, R.canControl)}
        ${R.canControl ? `<button class="btn" data-act="st" data-t="bot" ${R.players.length >= 8 ? 'disabled' : ''}>${T.addBot}</button>${ruleBtns(R, T, true)}
        <button class="btn primary" data-act="st" data-t="start" ${R.players.length < 2 ? 'disabled' : ''}>${R.players.length < 2 ? T.needTwo : T.start}</button>` : ''}</section>`;
    }
    if (R.phase !== 'play') return top + result(h, R, T, false);
    const mine = R.cur === R.me;
    const ok = new Set(R.playable);
    const others = R.players.filter(p => p.id !== R.me);
    const exposed = R.exposed && R.exposed !== R.me ? R.players.find(p => p.id === R.exposed) : null;
    const canCall = R.hand.length <= 2 && !me.safe;
    if (pick) {
      const sheet = pick.step === 'color'
        ? `<h2>${T.pickColor}</h2><div class="st-colors">${COLORS.map((c, i) => `<button class="st-color" style="--cc:${c}" data-act="st" data-t="color" data-v="${i}">${T.colors[i]}</button>`).join('')}</div>`
        : `<h2>${T.swapWith}</h2><div class="st-swap">${others.map(p => `<button class="btn" data-act="st" data-t="swap" data-v="${p.id}">${h.face(p, 'xs')} ${h.esc(p.name)} · ${T.cards(p.count)}</button>`).join('')}</div>`;
      return `${top}<section class="phone center st-pick">${card(R.hand.find(c => c.id === pick.id) || { c: null, v: 'wild' }, 'big')}${sheet}<button class="link" data-act="st" data-t="cancel">${T.cancel}</button></section>`;
    }
    return `${top}<section class="phone st-phone ${mine ? 'mine' : ''}" style="--tc:${COLORS[R.color]}">
      <div class="st-opps">${others.map(p => `<span class="${p.id === R.cur ? 'now' : ''}">${h.face(p, 'xs')}<b>${p.count}</b></span>`).join('')}</div>
      <div class="st-mid">${R.top ? card(R.top, 'mid') : ''}<div><p class="st-status">${mine ? T.yourTurn : T.turnOf(h.esc(name(R, R.cur)))}</p>
        <p class="tiny">${T.colors[R.color]}${R.pending ? ` · ${T.pending(R.pending)}` : ''}</p><p class="tiny ev">${h.esc(event(R, T))}</p></div></div>
      ${mine ? '<div class="timer" aria-hidden="true"><i></i><b></b></div>' : ''}
      ${exposed ? `<button class="btn st-catch" data-act="st" data-t="catch">${T.catch(h.esc(exposed.name))}</button>` : ''}
      <div class="hand" style="--n:${R.hand.length}">${sorted(R.hand).map(c => card(c, ok.has(c.id) ? 'on' : 'off', ok.has(c.id) ? `data-act="st" data-t="play" data-v="${c.id}" role="button" tabindex="0"` : '')).join('')}</div>
      <div class="st-actions">${canCall ? `<button class="btn st-last" data-act="st" data-t="last">${T.last}</button>` : ''}
        ${mine && !R.drawn ? `<button class="btn primary" data-act="st" data-t="draw">${R.pending ? `+${R.pending}` : T.draw}</button>` : ''}
        ${mine && R.drawn ? `<button class="btn" data-act="st" data-t="pass">${T.pass}</button>` : ''}</div>
      ${R.hand.length === 3 && mine ? `<p class="tiny center-t">${T.lastTip}</p>` : ''}</section>`;
  }

  async function click(b, h) {
    const R = h.R(), t = b.dataset.t, v = b.dataset.v;
    const send = (type, extra = {}) => h.act(type, extra);
    if (t === 'play') {
      const c = R.hand.find(x => x.id === v);
      if (!c) return;
      const swap = c.v === '7' && R.rules.sevenZero && R.players.length > 1;
      if (c.c === null || swap) { pick = { id: c.id, step: c.c === null ? 'color' : 'swap' }; draw(h); return; }
      navigator.vibrate?.(20);
      return send('play', { card: c.id });
    }
    if (t === 'color') { const id = pick.id; pick = null; return send('play', { card: id, color: Number(v) }); }
    if (t === 'swap') { const id = pick.id; pick = null; return send('play', { card: id, with: v }); }
    if (t === 'cancel') { pick = null; return draw(h); }
    if (['rules', 'unbot'].includes(t)) return send(t, JSON.parse(v));
    return send(t);
  }

  // shared by app.js: a new room resets the local choices
  const reset = () => { pick = null; seenN = 0; lastKey = ''; };
  globalThis.MasaStorm = { draw, click, reset, text: lang => TXT[lang] || TXT.en };
})();
