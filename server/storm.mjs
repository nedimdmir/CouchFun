// Ters Yüz: a shedding card game in the "match the colour or the symbol" family, as its own room type.
// Every card has a light and a dark face; a flip card turns the whole table over. Our own names, colours and card art;
// the rules are the public-domain crazy-eights family plus common house rules. The one-faced classic deck is a rule switch.
// Same room contract as game.mjs (create/join/act/tick/view/actor), so api.mjs can host either.
import { Fault, VERSION, media } from './game.mjs';

const fail = (code, status) => { throw new Fault(code, status); };
const uid = () => crypto.randomUUID();
const clean = (s, max) => String(s ?? '').replace(/[\u0000-\u001f<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, max);

export const MAX = 8;
export const HAND = 7;
export const COLORS = 4; // per side: light 0 mercan, 1 güneş, 2 nane, 3 gök; dark 4 fuşya, 5 turkuaz, 6 mandalina, 7 gece
const TURN_SECS = 25, BOT_MS = [2000, 3200], ROUND_SECS = 12, CATCH_MS = 2600;
const BOT_NAMES = ['Robo Rıza', 'Çip Çiğdem', 'Vida Veli', 'Pixel Pınar', 'Bit Bora', 'Sensör Seda', 'Devre Deniz'];
export const RULES = { flip: true, stack: false, sevenZero: false, jumpIn: false, drawUntil: false, target: 0 }; // target 0 = one hand

const WILD = new Set(['wild', 'w4', 'w2', 'wdc']);
const DRAWS = { d1: 1, d2: 2, w2: 2, w4: 4, d5: 5 }; // draw cards and how many they give
const isWild = f => WILD.has(f.v);
export const points = f => /^\d$/.test(f.v) ? Number(f.v) : f.v === 'wdc' ? 60 : isWild(f) ? 50 : f.v === 'skipAll' ? 30 : 20;
// a two-faced card shows the face of the side the table is on; a classic card has one face
export const face = (r, c) => c.a ? c[r.side] : c;
const other = (r, c) => c.a ? c[r.side === 'a' ? 'b' : 'a'] : null;
const base = r => r.side === 'b' ? COLORS : 0;

export function deck() {
  const d = [];
  let n = 0;
  const add = (c, v) => d.push({ id: 'k' + n++, c, v });
  for (let c = 0; c < COLORS; c++) {
    add(c, '0');
    for (const v of ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'skip', 'rev', 'd2']) { add(c, v); add(c, v); }
  }
  for (let i = 0; i < 4; i++) { add(null, 'wild'); add(null, 'w4'); }
  return shuffle(d); // 108 cards
}
// 112 two-faced cards: the light and dark faces are shuffled apart, so no face tells you what is on its back
export function flipDeck() {
  const side = (acts, wilds, off) => {
    const s = [];
    for (let c = 0; c < COLORS; c++) for (const v of ['1', '2', '3', '4', '5', '6', '7', '8', '9', ...acts]) s.push({ c: c + off, v }, { c: c + off, v });
    for (const v of wilds) for (let i = 0; i < 4; i++) s.push({ c: null, v });
    return shuffle(s);
  };
  const dark = side(['d5', 'rev', 'skipAll', 'flip'], ['wild', 'wdc'], COLORS);
  return side(['d1', 'rev', 'skip', 'flip'], ['wild', 'w2'], 0).map((a, i) => ({ id: 'k' + i, a, b: dark[i] }));
}
function shuffle(a) {
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

export function create(code, opts = {}) {
  return {
    v: VERSION, game: 'storm', code, host: uid(), leader: null, players: [], phase: 'lobby', turn: 0,
    lang: typeof opts.lang === 'string' ? opts.lang.slice(0, 2) : 'tr', rules: { ...RULES },
    deck: [], pile: [], side: 'a', cur: 0, dir: 1, color: 0, pending: 0, drawn: null, exposed: null, exposedAt: 0,
    deadline: 0, botAt: 0, last: null, round: 0, result: null, seen: {}
  };
}

function seat(r, p) {
  if (r.phase !== 'lobby') fail('started', 409);
  if (r.players.length >= MAX) fail('full', 409);
  if (r.players.some(x => x.name.toLocaleLowerCase('tr') === p.name.toLocaleLowerCase('tr'))) fail('duplicate', 409);
  r.players.push(Object.assign(p, { score: 0, hand: [], safe: false }));
  r.turn++;
  return p;
}

export function join(r, data) {
  const name = clean(data.name, 16);
  if (!name) fail('name');
  const p = seat(r, {
    id: uid(), token: uid(), name, bot: false,
    avatar: Number.isInteger(data.avatar) && data.avatar >= 0 && data.avatar < 12 ? data.avatar : 0,
    image: data.image ? media(data.image) : ''
  });
  r.leader ||= p.id;
  return { token: p.token, id: p.id };
}

export function actor(r, t) {
  if (!t) return null;
  if (r.host === t) return 'host';
  return r.players.find(p => p.token === t && !p.bot)?.id || null;
}

const top = r => r.pile.at(-1);
const at = (r, step = 1) => (r.cur + step * r.dir + r.players.length * 4) % r.players.length;
const curP = r => r.players[r.cur];

// What may go on the pile now. With a draw penalty waiting (stacking rule) only another draw card can.
export function canPlay(r, p, c) {
  const f = face(r, c), t = face(r, top(r));
  if (r.pending) return f.v in DRAWS && (isWild(f) || f.v === t.v);
  if (['w4', 'w2', 'wdc'].includes(f.v)) return !p.hand.some(h => face(r, h).c === r.color); // wild penalties only when nothing in the table's colour
  return isWild(f) || f.c === r.color || f.v === t.v;
}

function draw(r, p, n) {
  for (let i = 0; i < n; i++) {
    if (!r.deck.length) {
      const keep = r.pile.pop();
      r.deck = shuffle(r.pile);
      r.pile = [keep];
      if (!r.deck.length) break; // every card is in someone's hand
    }
    p.hand.push(r.deck.pop());
  }
  if (p.hand.length > 1) p.safe = false;
  if (r.exposed === p.id && p.hand.length !== 1) r.exposed = null;
}

function startTurn(r, now) {
  r.drawn = null;
  r.deadline = now + TURN_SECS * 1000;
  r.botAt = curP(r).bot ? now + BOT_MS[0] + Math.random() * (BOT_MS[1] - BOT_MS[0]) : 0;
  r.turn++;
}
const next = (r, now, steps = 1) => { r.cur = at(r, steps); startTurn(r, now); };

function deal(r, now) {
  r.deck = r.rules.flip ? flipDeck() : deck();
  r.side = 'a';
  r.pile = [];
  for (const p of r.players) { p.hand = []; p.safe = false; }
  for (let i = 0; i < HAND; i++) for (const p of r.players) p.hand.push(r.deck.pop());
  // the first card is a number, so nobody starts the hand with a penalty
  let i = r.deck.findIndex(c => /^\d$/.test(face(r, c).v));
  r.pile.push(r.deck.splice(i, 1)[0]);
  r.color = face(r, top(r)).c;
  r.dir = 1; r.pending = 0; r.exposed = null; r.result = null; r.last = null;
  r.round++;
  r.cur = (r.round - 1) % r.players.length; // the first player moves round by round
  r.phase = 'play';
  startTurn(r, now);
}

function play(r, p, card, a, now) {
  const jump = p !== curP(r), f = face(r, card);
  p.hand = p.hand.filter(c => c.id !== card.id);
  r.pile.push(card);
  r.color = isWild(f) ? a.color : f.c;
  if (r.exposed && r.exposed !== p.id) r.exposed = null; // the chance to catch passes with the next card
  if (jump) r.cur = r.players.indexOf(p);
  r.last = { by: p.id, card: f, n: (r.last?.n || 0) + 1 };
  if (p.hand.length === 1 && !p.safe) { r.exposed = p.id; r.exposedAt = now; }
  if (!p.hand.length) return finish(r, p, now);

  if (f.v === 'flip') { // the whole table turns over; the flip card's other face is now on top
    r.side = r.side === 'a' ? 'b' : 'a';
    r.color = face(r, card).c ?? f.c + (r.side === 'b' ? COLORS : -COLORS); // a wild back keeps the matching colour
    r.last.flip = r.side;
  }
  if (f.v === '7' && r.rules.sevenZero) {
    const o = r.players.find(x => x.id === a.with && x !== p);
    if (o) { [p.hand, o.hand] = [o.hand, p.hand]; r.last.swap = o.id; fixCalls(r, now); }
  }
  if (f.v === '0' && r.rules.sevenZero) {
    const hands = r.players.map(x => x.hand);
    r.players.forEach((x, i) => { x.hand = hands[(i - r.dir + hands.length) % hands.length]; });
    r.last.rotate = true;
    fixCalls(r, now);
  }
  const two = r.players.length === 2;
  if (f.v === 'rev') { r.dir *= -1; return next(r, now, two ? 2 : 1); } // with two players it works like a stop
  if (f.v === 'skip') return next(r, now, 2);
  if (f.v === 'skipAll') { r.last.skipAll = true; return next(r, now, 0); } // everyone is skipped: play again
  if (f.v === 'wdc') { // the next player draws until the chosen colour turns up, and loses the turn
    const victim = r.players[at(r)];
    let n = 0;
    while (n < 40) {
      const k = victim.hand.length;
      draw(r, victim, 1);
      if (victim.hand.length === k) break;
      n++;
      if (face(r, victim.hand.at(-1)).c === r.color) break;
    }
    r.last.hit = { id: victim.id, n };
    return next(r, now, 2);
  }
  if (f.v in DRAWS) {
    const n = DRAWS[f.v];
    if (r.rules.stack) { r.pending += n; return next(r, now); }
    const victim = r.players[at(r)];
    draw(r, victim, n);
    r.last.hit = { id: victim.id, n };
    return next(r, now, 2);
  }
  next(r, now);
}

// after hands change owners, a single card that was never called can be caught
function fixCalls(r, now) {
  for (const x of r.players) x.safe = x.hand.length === 1 && x.bot;
  const one = r.players.find(x => x.hand.length === 1 && !x.safe);
  r.exposed = one?.id || null;
  r.exposedAt = now;
}

function finish(r, p, now) {
  const got = r.players.reduce((s, x) => s + x.hand.reduce((t, c) => t + points(face(r, c)), 0), 0);
  p.score += got;
  const over = !r.rules.target || p.score >= r.rules.target;
  r.result = { winner: p.id, got, hands: Object.fromEntries(r.players.map(x => [x.id, x.hand])), over };
  r.phase = over ? 'end' : 'roundEnd';
  r.deadline = over ? 0 : now + ROUND_SECS * 1000;
  r.exposed = null;
  r.turn++;
}

// Draw: one card (or until one fits, with that rule); a card that fits may be played straight away, else the turn passes.
function takeDraw(r, p, now) {
  if (r.pending) {
    draw(r, p, r.pending);
    r.last = { by: p.id, drew: r.pending, n: (r.last?.n || 0) + 1 };
    r.pending = 0;
    return next(r, now);
  }
  let got = 0;
  do { draw(r, p, 1); got++; } while (r.rules.drawUntil && !canPlay(r, p, p.hand.at(-1)) && r.deck.length + r.pile.length > 1 && got < 30);
  r.last = { by: p.id, drew: got, n: (r.last?.n || 0) + 1 };
  const c = p.hand.at(-1);
  if (c && canPlay(r, p, c)) { r.drawn = c.id; r.turn++; return; }
  next(r, now);
}

// ---------- bots ----------
function botColor(r, hand) {
  const n = [0, 0, 0, 0], b = base(r);
  for (const c of hand) { const f = face(r, c); if (f.c !== null) n[f.c - b]++; }
  return b + n.indexOf(Math.max(...n));
}
function botMove(r, p, now) {
  let options = p.hand.filter(c => canPlay(r, p, c));
  if (r.drawn) options = options.filter(c => c.id === r.drawn);
  if (!options.length) return r.drawn ? next(r, now) : takeDraw(r, p, now);
  const nextP = r.players[at(r)];
  const rank = c => { const f = face(r, c); return (isWild(f) ? -10 : 0) + (f.v in DRAWS || ['skip', 'skipAll', 'rev'].includes(f.v) ? (nextP.hand.length <= 3 ? 30 : -1) : 0) + (/^\d$/.test(f.v) ? Number(f.v) : 5); };
  const card = options.sort((a, b) => rank(b) - rank(a))[0];
  if (p.hand.length === 2) p.safe = Math.random() < 0.85; // bots forget now and then, so people can catch them
  const fewest = r.players.filter(x => x !== p).sort((a, b) => a.hand.length - b.hand.length)[0];
  play(r, p, card, { color: isWild(face(r, card)) ? botColor(r, p.hand.filter(c => c !== card)) : null, with: fewest?.id }, now);
}

// Time passes: bots move, the turn clock runs out, the next hand starts. Returns true when anything changed.
export function tick(r, now = Date.now()) {
  let dirty = false;
  for (let guard = 0; guard < 50; guard++) {
    if (r.phase === 'roundEnd' && now >= r.deadline) { deal(r, now); dirty = true; continue; }
    if (r.phase !== 'play') break;
    const ex = r.exposed && r.players.find(x => x.id === r.exposed);
    if (ex && !ex.bot && now - r.exposedAt >= CATCH_MS && r.players.some(x => x.bot)) { // a bot spots the missing call
      draw(r, ex, 2); r.last = { ...r.last, caught: ex.id, n: (r.last?.n || 0) + 1 }; r.exposed = null; r.turn++; dirty = true; continue;
    }
    const p = curP(r);
    if (p.bot && now >= r.botAt) { botMove(r, p, now); dirty = true; continue; }
    if (!p.bot && r.deadline && now >= r.deadline) { // away from the phone: draw (or pass) for them
      if (r.drawn) next(r, now); else takeDraw(r, p, now);
      if (r.drawn) next(r, now);
      dirty = true; continue;
    }
    break;
  }
  return dirty;
}

export function act(r, token, a, now = Date.now()) {
  const who = actor(r, token);
  if (!who) fail('auth', 403);
  if (typeof a.op !== 'string' || !a.op || a.op.length > 80) fail('invalid');
  if (r.seen[who]?.includes(a.op)) return false;
  const ops = (r.seen[who] ||= []);
  ops.push(a.op);
  if (ops.length > 20) ops.shift();
  tick(r, now);
  const p = r.players.find(x => x.id === who);
  const admin = who === 'host' || who === r.leader;
  const t = a.type;

  if (['start', 'again', 'rules', 'settings', 'bot', 'unbot', 'remove', 'close'].includes(t)) {
    if (!admin) fail('auth', 403);
    if (t === 'close') { r.closed = true; return; }
    if (t === 'again' && r.phase === 'end') { for (const x of r.players) { x.score = 0; x.hand = []; } r.round = 0; r.phase = 'lobby'; r.result = null; r.turn++; return; }
    if (r.phase !== 'lobby') fail('stale', 409);
    if (t === 'start') { if (r.players.length < 2) fail('few', 409); return deal(r, now); }
    if (t === 'rules' || t === 'settings') { // 'settings' is the header's language button
      for (const k of ['flip', 'stack', 'sevenZero', 'jumpIn', 'drawUntil']) if (typeof a[k] === 'boolean') r.rules[k] = a[k];
      if ([0, 200, 500].includes(a.target)) r.rules.target = a.target;
      if (typeof a.lang === 'string' && /^[a-z]{2}$/.test(a.lang)) r.lang = a.lang;
    }
    if (t === 'bot') {
      const name = BOT_NAMES.find(n => !r.players.some(x => x.name === n));
      seat(r, { id: uid(), token: uid(), name, bot: true, avatar: r.players.length % 12, image: '' });
    }
    if (t === 'unbot' || t === 'remove') {
      r.players = r.players.filter(x => x.id !== a.id || (t === 'unbot' && !x.bot));
      if (r.leader === a.id) r.leader = r.players.find(x => !x.bot)?.id || null;
    }
    r.turn++;
    return;
  }
  if (!p) fail('auth', 403);
  if (t === 'last') { // "Son kart!": called with two cards before playing, or with one before anyone catches it
    if (p.hand.length > 2) return false; // too early: nothing happens, the button is always there
    p.safe = true;
    if (r.exposed === p.id) r.exposed = null;
    r.turn++;
    return;
  }
  if (t === 'catch') {
    const ex = r.players.find(x => x.id === r.exposed);
    if (!ex || ex === p || r.phase !== 'play') return false; // nobody to catch: no warning, people have to watch the table themselves
    draw(r, ex, 2);
    r.last = { ...r.last, caught: ex.id, by2: p.id, n: (r.last?.n || 0) + 1 };
    r.exposed = null;
    r.turn++;
    return;
  }
  if (r.phase !== 'play') fail('stale', 409);
  const mine = p === curP(r);
  if (t === 'draw') { if (!mine || r.drawn) fail('notYourTurn', 409); return takeDraw(r, p, now); }
  if (t === 'pass') { if (!mine || !r.drawn) fail('notYourTurn', 409); return next(r, now); }
  if (t === 'play') {
    const card = p.hand.find(c => c.id === a.card);
    if (!card) fail('stale', 409);
    const f = face(r, card), t0 = face(r, top(r));
    const jump = !mine && r.rules.jumpIn && !r.pending && f.c === t0.c && f.v === t0.v && !isWild(f); // the very same card, out of turn
    if (!mine && !jump) fail('notYourTurn', 409);
    if (mine && r.drawn && card.id !== r.drawn) fail('onlyDrawn', 409);
    if (!jump && !canPlay(r, p, card)) fail('cantPlay', 409);
    if (isWild(f) && !(Number.isInteger(a.color) && a.color >= base(r) && a.color < base(r) + COLORS)) fail('color');
    return play(r, p, card, a, now);
  }
  fail('invalid');
}

export function view(r, token) {
  const who = actor(r, token);
  if (!who) fail('auth', 403);
  const me = r.players.find(x => x.id === who);
  const t = top(r) && face(r, top(r));
  const F = c => ({ id: c.id, ...face(r, c) }); // the side up; nobody gets the ids of other hands
  const tv = who === 'host' && r.rules.flip;
  return {
    game: 'storm', code: r.code, phase: r.phase, turn: r.turn, now: Date.now(), deadline: r.deadline, timer: TURN_SECS,
    lang: r.lang, leader: r.leader, me: who, role: who === 'host' ? 'tv' : 'player', canControl: who === 'host' || who === r.leader,
    rules: r.rules, side: r.side, round: r.round, cur: r.players[r.cur]?.id || null, dir: r.dir, color: r.color, pending: r.pending,
    top: t || null, under: r.pile.slice(-4, -1).map(c => face(r, c)), deckLeft: r.deck.length, deckBack: r.rules.flip && r.deck.length ? other(r, r.deck.at(-1)) : null,
    last: r.last, exposed: r.exposed, result: r.result && { ...r.result, hands: Object.fromEntries(Object.entries(r.result.hands).map(([k, h]) => [k, h.map(F)])) },
    players: r.players.map(x => ({ id: x.id, name: x.name, avatar: x.avatar, image: x.image, bot: x.bot, score: x.score, count: x.hand.length, safe: x.safe, backs: tv ? x.hand.map(c => other(r, c)) : null })), // like the table: everyone sees the other face
    hand: me ? me.hand.map(F) : [],
    drawn: me && r.players[r.cur] === me ? r.drawn : null,
    playable: me && r.phase === 'play' ? me.hand.filter(c => (r.players[r.cur] === me && (!r.drawn || c.id === r.drawn) && canPlay(r, me, c))
      || (r.rules.jumpIn && r.players[r.cur] !== me && !r.pending && t && face(r, c).c === t.c && face(r, c).v === t.v && !isWild(t))).map(c => c.id) : [],
    data: {}
  };
}
