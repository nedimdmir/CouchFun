import { bank } from './content.mjs';
import { THEMES, CARDS, MIMIC } from './cards.mjs';

// Room state machine. Pure functions over a JSON-serialisable room object, so the
// same code runs in the local Node server and in the Cloudflare Worker.

export class Fault extends Error {
  constructor(code, status = 400) {
    super(code);
    this.status = status;
  }
}

const fail = (code, status) => { throw new Fault(code, status); };
const clean = (v, n) => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, n);
const uid = () => crypto.randomUUID();
const pick = a => a[Math.floor(Math.random() * a.length)];
const shuffle = items => {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

export const LANGS = Object.keys(bank);
export const VERSION = 5; // bump when the room shape changes; older saved rooms are treated as gone
export const MAX_PLAYERS = 8;
export const AVATARS = 12;
export const TIMERS = {
  intro: 10, who: 35, guess: 35, label: 30, rather: 30, picture: 35, truth: 30, scale: 35,
  word: 75, caption: 75, write: 75, author: 35, draw: 120, sketch: 120, selfie: 60, mimic: 60,
  vote: 40, final: 75, reveal: 16, standings: 14,
  // party games: fastready is the 3 s "get ready", fast gives ~8 s to type plus a second for the phones to catch up
  fastready: 3, fast: 9, buyer: 30, estimate: 35, quiz: 25, impostor: 90, impostorvote: 40, zoom: 20, story: 35
};
const ROUNDS = { short: 3, normal: 6, long: 9 };
const MODES = ['classic', 'relay'];
const RELAY_ROUNDS = 4;
const OTHER_CREATIVE = ['word', 'sketch', 'caption', 'mimic', 'write'];
const MIX_A = ['rather', 'truth', 'picture', 'scale'];
const ANSWER = ['fast', 'buyer', 'estimate', 'quiz', 'impostor', 'impostorvote', 'zoom', 'story', 'who', 'guess', 'label', 'rather', 'picture', 'truth', 'scale', 'word', 'caption', 'write', 'author', 'draw', 'sketch', 'selfie', 'mimic', 'vote', 'final'];
const JOKER = ['buyer', 'estimate', 'quiz', 'impostorvote', 'zoom', 'who', 'guess', 'label', 'rather', 'picture', 'truth', 'scale', 'vote', 'author'];
const CHOICE = ['quiz', 'guess', 'label', 'rather', 'picture', 'truth'];
const CAMERA = ['selfie', 'mimic']; // a player without a camera may skip these (or draw themselves instead)
const TEXT = ['word', 'caption', 'write', 'fast', 'story'];
const PICK_PLAYER = ['who', 'author', 'buyer', 'impostorvote', 'zoom']; // answers that name a player
const VOTED = ['word', 'caption', 'draw', 'sketch', 'selfie', 'mimic'];
const FOCUS = ['guess', 'rather', 'truth', 'scale']; // the round's star answers, everyone else predicts
// A "label" card is either a focus question or a consensus one, set per card.
const isFocus = r => FOCUS.includes(r.phase) || (r.phase === 'label' && r.data.mode === 'focus');
const CUSTOM_MAX = 30, CUSTOM_PER_PLAYER = 8;
// The seven party games; one of them closes each classic round (see begin()).
const PARTY = ['fast', 'buyer', 'estimate', 'quiz', 'impostor', 'zoom', 'story'];
const STORY_WRITERS = 5; // keeps the sequential story to a few minutes
const AUTHOR_ROUNDS = 3;

// Pictures are stored apart from the room (api.mjs); the room only holds their ids.
export const MEDIA_ID = /^m_[0-9a-f-]{36}$/;
export const isMedia = v => typeof v === 'string' && MEDIA_ID.test(v);
export function media(v) {
  if (!isMedia(v)) fail('invalidMedia');
  return v;
}
// The uploaded picture itself, checked at the API boundary before it gets an id.
export function mediaData(v) {
  if (typeof v !== 'string' || v.length > 90000 || !/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/]+=*$/.test(v)) fail('invalidMedia');
  return v;
}

// Turkish genitive by vowel harmony: Ayşe'nin, Mert'in, Oğuz'un, Gül'ün, Ali'nin.
export function genitive(name) {
  const low = name.toLocaleLowerCase('tr');
  const s = { a: 'ın', ı: 'ın', o: 'un', u: 'un', e: 'in', i: 'in', ö: 'ün', ü: 'ün' }[low.match(/[aıoueiöü]/g)?.at(-1) || 'e'];
  return /[aıoueiöü]$/.test(low) ? 'n' + s : s;
}

const member = (r, id) => r.players.find(p => p.id === id);
const nameOf = (r, id) => member(r, id)?.name || '?';
const stat = (p, key, n = 1) => { if (p) p.stats[key] = (p.stats[key] || 0) + n; };
const reset = p => Object.assign(p, { score: 0, jokers: 2, stats: {} });
const lang = r => bank[r.lang] || bank.tr;
const tally = entries => {
  const counts = {};
  for (const [, e] of entries) counts[e.value] = (counts[e.value] || 0) + 1;
  return counts;
};

export function create(code, opts = {}) {
  const r = {
    v: VERSION,
    code,
    host: uid(),
    leader: null,
    players: [],
    phase: 'lobby',
    turn: 0,
    step: -1,
    plan: [],
    data: {},
    entries: {},
    ready: [],
    secret: null,
    queue: [],
    custom: [],
    used: {},
    seen: {},
    deadline: 0
  };
  configure(r, { length: 'normal', mode: 'classic', lang: 'tr', ...opts });
  return r;
}

function configure(r, o) {
  if (ROUNDS[o.length]) r.length = o.length;
  if (MODES.includes(o.mode)) r.mode = o.mode;
  if (LANGS.includes(o.lang)) r.lang = o.lang;
  // the captain's episode picks, in the order picked; an empty list means random
  if (Array.isArray(o.themes)) r.themes = [...new Set(o.themes.filter(id => THEMES.some(t => t.id === id)))];
}

export function join(r, data) {
  if (r.phase !== 'lobby') fail('started', 409);
  if (r.players.length >= MAX_PLAYERS) fail('full', 409);
  const name = clean(data.name, 16);
  if (!name) fail('name');
  if (r.players.some(x => x.name.toLocaleLowerCase('tr') === name.toLocaleLowerCase('tr'))) fail('duplicate', 409);
  const p = reset({
    id: uid(),
    token: uid(),
    name,
    avatar: Number.isInteger(data.avatar) && data.avatar >= 0 && data.avatar < AVATARS ? data.avatar : 0,
    image: data.image ? media(data.image) : '' // optional; clients fall back to an avatar picture
  });
  r.players.push(p);
  r.leader ||= p.id;
  return { token: p.token, id: p.id };
}

const byKind = {};
for (const c of CARDS) (byKind[c.kind] ||= []).push(c);

// Picks an unused card of a kind, preferring the round's theme, remembering what this room has already seen
// (r.used survives "play again", so the same room doesn't get the same card twice until a kind runs out).
function card(r, kind, theme = null) {
  const all = byKind[kind];
  let seen = r.used[kind] || [];
  const fresh = list => list.filter(c => !seen.includes(c.id));
  let left = fresh(all.filter(c => c.theme === theme));
  if (!left.length) left = fresh(all.filter(c => c.theme === null));
  if (!left.length) left = fresh(all);
  if (!left.length) { seen = []; left = all; }
  const c = pick(left);
  r.used[kind] = [...seen, c.id];
  return c;
}
// A card's text in the room's language (falls back to English, then Turkish).
const say = (r, c) => c.text[r.lang] ?? c.text.en ?? c.text.tr;
function mimicFace(r) {
  let seen = r.used.mimic || [];
  if (seen.length >= MIMIC.length) seen = [];
  const face = pick(MIMIC.filter(m => !seen.includes(m)));
  r.used.mimic = [...seen, face];
  return face;
}

function phase(r, name, data, now) {
  r.phase = name;
  r.data = data;
  r.turn++;
  r.entries = {};
  r.ready = [];
  r.span = TIMERS[name] ? seconds(r, name, data) : 0;
  r.deadline = r.span ? now + r.span * 1000 : 0;
}

// Timers follow the content: long questions get reading time, results stay up as long as there is to look at.
// Phases still end early once everyone has answered (settle) or everyone pressed "ready" (see act()).
export function seconds(r, name, data = {}) {
  const base = TIMERS[name];
  const n = r.players.length;
  const clamp = (v, lo, hi) => Math.round(Math.min(hi, Math.max(lo, v)));
  if (name === 'reveal') {
    const items = data.options?.length || data.gallery?.length || data.answers?.length || data.guesses?.length || n;
    return clamp(7 + items * 1.6 + (data.story ? 6 : 0), 9, 24);
  }
  if (name === 'standings') return clamp(6 + n * 0.9, 8, 14);
  if (name === 'intro') return 9;
  if (name === 'vote') return clamp(16 + (data.gallery?.length || n) * 4, 20, base);
  if (!ANSWER.includes(name) || ['fast', 'fastready'].includes(name)) return base;
  const text = String(data.prompt || '') + (data.options || []).join(' ');
  return clamp(base + Math.max(0, text.length - 60) / 14, base, base + 12);
}

const roundCount = r => r.mode === 'relay' ? RELAY_ROUNDS : ROUNDS[r.length];

function begin(r, now) {
  if (r.players.length < 2) fail('needPlayers');
  r.players.forEach(reset);
  // r.used is kept across "play again" so the same room doesn't get the same questions twice.
  r.queue = [];
  r.plan = [];
  r.map = [];
  if (r.mode === 'relay') {
    for (let i = 0; i < RELAY_ROUNDS; i++) r.plan.push({ k: 'final', round: i + 1 }, { k: 'standings', round: i + 1 });
    r.plan.pop();
  } else {
    const focus = shuffle(r.players.map(p => p.id));
    // Mini-game order is reshuffled every game so no two games feel the same.
    const others = shuffle(OTHER_CREATIVE);
    const n = ROUNDS[r.length];
    // two "mix" questions per round; the 1-10 scale comes up once a game at most (players found it repetitive)
    const mix = [];
    while (mix.length < 2 * n) mix.push(...shuffle(MIX_A.filter(k => k !== 'scale')));
    if (n >= 3) mix[1 + 2 * Math.floor(Math.random() * n)] = 'scale';
    for (let i = 0; i + 1 < 2 * n; i += 2) if (mix[i] === mix[i + 1]) [mix[i + 1], mix[(i + 2) % (2 * n)]] = [mix[(i + 2) % (2 * n)], mix[i + 1]];
    const chosen = (r.themes || []).map(id => THEMES.findIndex(t => t.id === id));
    const themes = [...chosen, ...shuffle(THEMES.map((_, i) => i).filter(i => !chosen.includes(i)))];
    r.map = themes.slice(0, n).map(i => THEMES[i].id);
    // Drawing on a photo and guided selfies come up most: two rounds in three, alternating, so a game of
    // three or more rounds has both. Every third round takes one of the other creative games.
    const photoGames = shuffle(['draw', 'selfie']);
    // Sahtekâr Ressam needs three players, Yakın Plan a photo to zoom into.
    const party = shuffle(PARTY.filter(g => (g !== 'impostor' || r.players.length >= 3) && (g !== 'zoom' || r.players.some(p => p.image))));
    let photoTurn = 0;
    for (let i = 0; i < n; i++) {
      const t = themes[i % themes.length];
      const f = focus[i % focus.length];
      const creative = i % 3 === 1 ? others[Math.floor(i / 3) % others.length] : photoGames[photoTurn++ % 2];
      const seq = ['intro', 'who', 'guess', mix[2 * i], 'label', creative, mix[2 * i + 1], party[i % party.length], 'standings'];
      for (const k of seq) r.plan.push({ k, t, f, round: i + 1 });
    }
    r.plan.push({ k: 'final', round: n + 1 });
  }
  r.step = -1;
  next(r, now);
}

const themeCard = (r, t) => { const x = THEMES[t], l = x[r.lang] || x.en; return { id: x.id, name: l.name, emoji: x.emoji, color: x.color, blurb: l.blurb }; };

function next(r, now) {
  // "Who wrote it?" plays one answer per phase until its queue is empty.
  if (r.queue.length) {
    const item = r.queue.shift();
    r.secret = { author: item.id };
    return phase(r, 'author', { ...r.queueBase, text: item.text, left: r.queue.length }, now);
  }
  r.step++;
  r.secret = null;
  const s = r.plan[r.step];
  if (!s) return finish(r, now);
  const L = lang(r);
  const rounds = roundCount(r);
  if (s.k === 'final') {
    const ids = shuffle(r.players.map(p => p.id));
    r.relay = {
      leg: 0,
      legs: Math.max(1, Math.min(3, ids.length - 1)),
      ids,
      images: ids.map(id => member(r, id).image || ''),
      authors: ids.map(() => []),
      prompt: say(r, card(r, 'final')),
      round: s.round
    };
    return relayPhase(r, now);
  }
  const base = s.t === undefined ? { round: s.round, rounds } : { theme: themeCard(r, s.t), focus: s.f, round: s.round, rounds };
  if (s.k === 'standings') return phase(r, 'standings', base, now);
  if (s.k === 'intro') return phase(r, 'intro', base, now);
  const theme = THEMES[s.t].id;
  const named = text => text.replaceAll("{name}'ın", nameOf(r, s.f) + "'" + genitive(nameOf(r, s.f))).replaceAll('{name}', nameOf(r, s.f));
  // Players' own questions: half of the "who" and "label" slots use one when the room has an unused one that fits.
  const own = r.custom.filter(c => !(r.used.custom || []).includes(c.id) && (s.k === 'label') === Boolean(c.options) && (!c.theme || c.theme === theme));
  if ((s.k === 'who' || s.k === 'label') && own.length && Math.random() < 0.5) {
    const c = own[0];
    r.used.custom = [...(r.used.custom || []), c.id];
    if (s.k === 'who') return phase(r, 'who', { ...base, prompt: c.text, by: c.by, image: c.image || '' }, now);
    return phase(r, 'label', { ...base, prompt: c.text, options: c.options, mode: 'crowd', by: c.by }, now);
  }
  if (s.k === 'mimic') return phase(r, 'mimic', { ...base, prompt: L.ui.mimic, target: mimicFace(r) }, now);
  if (s.k === 'zoom') {
    const withPhoto = r.players.filter(p => p.image);
    const seen = r.used.zoom || [];
    const left = withPhoto.filter(p => !seen.includes(p.id));
    const subject = pick(left.length ? left : withPhoto);
    r.used.zoom = left.length ? [...seen, subject.id] : [subject.id];
    r.secret = { subject: subject.id };
    // The TV zooms out from (cx, cy) of the photo; the answer stays on the server until the reveal.
    return phase(r, 'zoom', { ...base, prompt: L.ui.zoom, image: subject.image, cx: 0.25 + Math.random() * 0.5, cy: 0.2 + Math.random() * 0.45 }, now);
  }
  const c = card(r, s.k, theme);
  base.card = c.id; // lets the TV play a recorded clip of this card when one exists
  const t = say(r, c);
  if (s.k === 'fast') {
    r.secret = { category: t };
    return phase(r, 'fastready', { ...base, prompt: L.ui.fastReady }, now);
  }
  if (s.k === 'buyer') return phase(r, 'buyer', { ...base, prompt: L.ui.buyer, product: { name: t[0], desc: t[1], price: t[2], emoji: c.emoji } }, now);
  if (s.k === 'estimate') {
    r.secret = { answer: c.answer, source: c.source, asOf: c.asOf || '' };
    return phase(r, 'estimate', { ...base, prompt: t[0], unit: t[1], decimals: c.decimals }, now);
  }
  if (s.k === 'quiz') {
    const order = shuffle([0, 1, 2, 3]);
    r.secret = { correct: order.indexOf(c.correct), explain: t[5], level: c.level };
    return phase(r, 'quiz', { ...base, prompt: t[0], options: order.map(i => t[1 + i]), level: c.level }, now);
  }
  if (s.k === 'impostor') {
    // One secret impostor gets only the category; everyone else also gets the thing to draw.
    r.secret = { impostor: pick(r.players).id, word: t[1] };
    return phase(r, 'impostor', { ...base, prompt: L.ui.impostor, category: t[0] }, now);
  }
  if (s.k === 'story') {
    const writers = shuffle(r.players.map(p => p.id)).slice(0, STORY_WRITERS);
    r.story = { opener: t, writers, lines: [] };
    return phase(r, 'story', { ...base, prompt: t, writer: writers[0], step: 1, steps: writers.length }, now);
  }
  if (s.k === 'rather') return phase(r, 'rather', { ...base, prompt: named(L.ui.rather), options: t }, now);
  if (s.k === 'truth') return phase(r, 'truth', { ...base, prompt: named(t), options: [L.ui.yes, L.ui.no] }, now);
  if (Array.isArray(t)) return phase(r, s.k, { ...base, prompt: named(t[0]), options: t.slice(1), ...(c.mode ? { mode: c.mode } : {}) }, now);
  phase(r, s.k, { ...base, prompt: named(t) }, now);
}

function relayPhase(r, now) {
  const z = r.relay;
  const rounds = roundCount(r);
  phase(r, 'final', { prompt: z.prompt, leg: z.leg + 1, legs: z.legs, round: z.round, rounds, relayMode: r.mode === 'relay' }, now);
}

// Index of the portrait a player paints on this leg; offset by one so nobody starts on their own face.
const relayIndex = (z, id) => (z.ids.indexOf(id) + z.leg + 1) % z.ids.length;

// The player photo an answer in the current phase is drawn on, so the drawing is deleted with that photo.
export function photoUnder(r, who, a = {}) {
  if (a.type === 'custom') return a.base ? member(r, a.base)?.image || '' : '';
  if (r.phase === 'draw') return member(r, r.data.focus)?.image || '';
  if (r.phase === 'final' && r.relay && r.relay.ids.includes(who)) return member(r, r.relay.ids[relayIndex(r.relay, who)])?.image || '';
  return '';
}

// Fast answers: same word in any case/accent/plural, or one typo apart (two for long words), count as one answer.
export function fastKey(text, lang = 'tr') {
  let s = String(text).toLocaleLowerCase(lang).replace(/ı/g, 'i').normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[^\p{L}\p{N} ]+/gu, ' ').replace(/\s+/g, ' ').trim();
  s = s.split(' ').map(w => w.length > 4 ? w.replace(/(lar|ler|es|s)$/, '') : w).join(' ');
  return s;
}
export function near(a, b, max) {
  if (Math.abs(a.length - b.length) > max) return false;
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    if (Math.min(...cur) > max) return false;
    prev = cur;
  }
  return prev[b.length] <= max;
}
// nothing, a single letter, or a keyboard mash with no vowel at all
export function junk(key) {
  const letters = key.replace(/[^\p{L}]/gu, '');
  return letters.length < 2 || (letters.length >= 4 && !/[aeiouyöüаеиоуاوي]/i.test(letters));
}

function reveal(r, info, now) {
  for (const p of r.players) p.score += info.points[p.id] || 0;
  const { theme, round, rounds, focus, mode } = r.data;
  phase(r, 'reveal', { theme, round, rounds, focus, mode, ...info }, now);
}

function startVote(r, now, items, source, prompt, double = false) {
  const gallery = shuffle(items).map((it, i) => ({ ...it, key: 'g' + i }));
  r.secret = { authors: Object.fromEntries(gallery.map(g => [g.key, g.authors])), source, double };
  phase(r, 'vote', { ...r.data, source, prompt, gallery: gallery.map(({ authors, ...g }) => g) }, now);
}

function settle(r, now) {
  const k = r.phase;
  const entries = Object.entries(r.entries);
  const points = {};
  const jokers = entries.filter(([, e]) => e.joker).map(([id]) => id);
  const picks = Object.fromEntries(entries.map(([id, e]) => [id, e.value]));
  const x2 = e => (e.joker ? 2 : 1);

  // Consensus questions: points for every other player who answered the same.
  if (k === 'who' || k === 'buyer' || k === 'picture' || (k === 'label' && !isFocus(r))) {
    const counts = tally(entries);
    const per = 100;
    for (const [id, e] of entries) {
      const agree = counts[e.value] - 1;
      points[id] = agree * per * x2(e);
      if (agree > 0) stat(member(r, id), 'sync');
    }
    if (k === 'who') for (const [target, n] of Object.entries(counts)) stat(member(r, target), 'star', n);
    return reveal(r, { kind: k, prompt: r.data.prompt, options: r.data.options, counts, picks, points, jokers, by: r.data.by, product: r.data.product }, now);
  }

  // Sekiz Saniyede Yaz: answers are locked and grouped by the game itself (case, accents, plurals and one-letter
  // typos ignored); empty or keyboard-mash answers are struck automatically. Every remaining answer scores.
  if (k === 'fastready') return phase(r, 'fast', { ...r.data, prompt: r.secret.category }, now);
  if (k === 'fast') {
    const groups = [];
    for (const [id, e] of entries) {
      const key = fastKey(e.value, r.lang);
      const g = groups.find(x => x.norm === key || (key.length >= 4 && near(x.norm, key, key.length >= 7 ? 2 : 1)));
      if (g) g.ids.push(id);
      else groups.push({ key: 'a' + groups.length, norm: key, text: e.value, ids: [id] });
    }
    const rejected = groups.filter(g => junk(g.norm)).map(g => g.key);
    const answers = groups.map(({ norm, ...g }) => g);
    for (const g of answers) {
      if (rejected.includes(g.key)) continue;
      for (const id of g.ids) points[id] = 100 + (g.ids.length === 1 ? 50 : 0); // +50 when nobody else thought of it
    }
    return reveal(r, { kind: 'fast', prompt: r.data.prompt, answers, rejected, points }, now);
  }

  // En Yakın Tahmin: the closest guess (or every guess tied for closest) wins; no valid guess, no points.
  if (k === 'estimate') {
    const { answer, source, asOf } = r.secret;
    const guesses = entries.map(([id, e]) => ({ id, value: e.value, diff: Math.round(Math.abs(e.value - answer) * 1e6) / 1e6 }));
    const best = Math.min(...guesses.map(g => g.diff));
    const winners = guesses.filter(g => g.diff === best).map(g => g.id);
    for (const id of winners) {
      points[id] = 300 * x2(r.entries[id]);
      stat(member(r, id), 'mind');
    }
    guesses.sort((a, b) => a.diff - b.diff);
    return reveal(r, { kind: 'estimate', prompt: r.data.prompt, unit: r.data.unit, answer, source, asOf, guesses, winners, points, jokers }, now);
  }

  // Bilgi Masası: one right answer; harder questions pay more.
  if (k === 'quiz') {
    const { correct, explain, level } = r.secret;
    for (const [id, e] of entries) {
      if (e.value !== correct) continue;
      points[id] = [100, 150, 200][level - 1] * x2(e);
      stat(member(r, id), 'mind');
    }
    return reveal(r, { kind: 'quiz', prompt: r.data.prompt, options: r.data.options, truth: correct, explain, level, picks, points, jokers }, now);
  }

  // Sahtekâr Ressam: everyone's drawing goes up with its author, then the room votes for the impostor.
  if (k === 'impostor') {
    const items = entries.filter(([, e]) => e.value != null).map(([id, e]) => ({ img: e.value, by: id }));
    return phase(r, 'impostorvote', { ...r.data, gallery: shuffle(items).map((it, i) => ({ ...it, key: 'g' + i })) }, now);
  }
  if (k === 'impostorvote') {
    const { impostor, word } = r.secret;
    const counts = tally(entries);
    const top = Math.max(0, ...Object.values(counts));
    // Caught only when the impostor alone has the most votes; otherwise they slipped away.
    const caught = top > 0 && counts[impostor] === top && Object.values(counts).filter(n => n === top).length === 1;
    if (caught) {
      for (const [id, e] of entries) if (e.value === impostor) { points[id] = 150 * x2(e); stat(member(r, id), 'mind'); }
    } else {
      points[impostor] = 300;
      stat(member(r, impostor), 'sly');
    }
    return reveal(r, { kind: 'impostor', prompt: r.data.prompt, category: r.data.category, word, impostor, caught, counts, picks, gallery: r.data.gallery, points, jokers }, now);
  }

  // Yakın Plan: a right guess earns more the earlier it came in.
  if (k === 'zoom') {
    const subject = r.secret.subject;
    const total = TIMERS.zoom * 1000;
    for (const [id, e] of entries) {
      if (e.value !== subject) continue;
      const left = Math.max(0, Math.min(1, (r.deadline - e.at) / total));
      points[id] = Math.max(50, Math.round(30 * left) * 10) * x2(e);
      stat(member(r, id), 'mind');
    }
    return reveal(r, { kind: 'zoom', prompt: r.data.prompt, image: r.data.image, subject, picks, points, jokers }, now);
  }

  // Hikâye Zinciri: one writer at a time, each sees only the line before; then the room votes the funniest line.
  if (k === 'story') {
    const z = r.story;
    const line = r.entries[r.data.writer]?.value;
    if (line) z.lines.push({ id: r.data.writer, text: line });
    if (r.data.step < z.writers.length) return phase(r, 'story', { ...r.data, writer: z.writers[r.data.step], step: r.data.step + 1 }, now);
    r.story = null;
    const story = [z.opener, ...z.lines.map(l => l.text)];
    const items = z.lines.map(l => ({ text: l.text, authors: [l.id] }));
    r.data = { ...r.data, story };
    if (items.length >= 2) return startVote(r, now, items, 'story', lang(r).ui.storyVote);
    for (const l of z.lines) points[l.id] = 100;
    return reveal(r, { kind: 'story', prompt: r.data.prompt, story, gallery: items.map(it => ({ ...it, votes: 0 })), points, jokers: [] }, now);
  }

  // Focus questions: the round's star answers honestly, everyone else predicts them.
  if (isFocus(r)) {
    const focus = r.data.focus;
    const truth = r.entries[focus]?.value;
    const counts = tally(entries.filter(([id]) => id !== focus));
    const top = Math.max(0, ...Object.values(counts));
    for (const [id, e] of entries) {
      if (id === focus) continue;
      let gain;
      if (truth === undefined) gain = k !== 'scale' && counts[e.value] === top && top > 1 ? 100 : 0; // star stayed silent: plain consensus
      else if (k === 'scale') gain = [300, 150, 50][Math.abs(e.value - truth)] || 0;
      else gain = e.value === truth ? (k === 'guess' || k === 'label' ? 200 : 150) : 0; // guess/label have 4-6 options, rather/truth only 2
      if (!gain) continue;
      points[id] = gain * x2(e);
      if (truth !== undefined) {
        points[focus] = (points[focus] || 0) + 50;
        stat(member(r, id), 'mind');
      }
    }
    return reveal(r, { kind: k, prompt: r.data.prompt, options: r.data.options, focus, truth: truth ?? null, picks, points, jokers }, now);
  }

  if (VOTED.includes(k)) {
    const made = entries.filter(([, e]) => e.value != null); // players who skipped a camera task have nothing to show
    const items = made.map(([id, e]) => ({ [TEXT.includes(k) ? 'text' : 'img']: e.value, authors: [id] }));
    if (items.length >= 2) return startVote(r, now, items, k, r.data.prompt);
    for (const [id] of made) points[id] = 100;
    return reveal(r, { kind: k, prompt: r.data.prompt, gallery: items.map(it => ({ ...it, votes: 0 })), points, jokers: [] }, now);
  }

  if (k === 'write') {
    r.queue = shuffle(entries.map(([id, e]) => ({ id, text: e.value }))).slice(0, AUTHOR_ROUNDS);
    r.queueBase = { ...r.data };
    if (r.queue.length >= 2) return next(r, now);
    r.queue = [];
    for (const [id] of entries) points[id] = 100;
    return reveal(r, { kind: 'write', prompt: r.data.prompt, gallery: entries.map(([id, e]) => ({ text: e.value, authors: [id], votes: 0 })), points, jokers: [] }, now);
  }

  if (k === 'author') {
    const author = r.secret.author;
    let fooled = 0;
    for (const [id, e] of entries) {
      if (e.value === author) {
        points[id] = 150 * x2(e);
        stat(member(r, id), 'mind');
      } else fooled++;
    }
    if (fooled) {
      points[author] = (points[author] || 0) + fooled * 75;
      stat(member(r, author), 'sly', fooled);
    }
    return reveal(r, { kind: 'author', prompt: r.data.prompt, text: r.data.text, author, picks, points, jokers, left: r.queue.length }, now);
  }

  if (k === 'final') {
    const z = r.relay;
    for (const [id, e] of entries) {
      const i = relayIndex(z, id);
      z.images[i] = e.value;
      z.authors[i].push(id);
    }
    z.leg++;
    if (z.leg < z.legs) return relayPhase(r, now);
    const items = z.ids.map((subject, i) => ({ img: z.images[i], subject, authors: z.authors[i] })).filter(it => it.img && it.authors.length);
    r.relay = null;
    if (items.length >= 2) return startVote(r, now, items, 'final', lang(r).ui.finalVote, r.mode !== 'relay');
    // Too few portraits to vote on: still show what was drawn before moving on.
    if (!items.length) return next(r, now);
    for (const it of items) for (const a of it.authors) points[a] = (points[a] || 0) + 100;
    return reveal(r, { kind: 'final', prompt: r.data.prompt, gallery: items.map(it => ({ img: it.img, subject: it.subject, authors: it.authors, votes: 0 })), points, jokers: [] }, now);
  }

  if (k === 'vote') {
    const counts = tally(entries);
    const top = Math.max(0, ...Object.values(counts));
    const per = r.secret.double ? 200 : 100;
    const statKey = { draw: 'artist', sketch: 'artist', final: 'artist', word: 'writer', caption: 'writer', story: 'writer', selfie: 'poser', mimic: 'poser' }[r.secret.source];
    for (const [key, n] of Object.entries(counts)) {
      for (const a of r.secret.authors[key] || []) {
        points[a] = (points[a] || 0) + n * per;
        stat(member(r, a), statKey, n);
      }
    }
    for (const [id, e] of entries) {
      if (counts[e.value] === top && top > 1) points[id] = (points[id] || 0) + 50 * x2(e);
    }
    const gallery = r.data.gallery.map(g => ({ ...g, votes: counts[g.key] || 0, authors: r.secret.authors[g.key] || [] }));
    return reveal(r, { kind: r.secret.source, prompt: r.data.prompt, gallery, picks, points, jokers, story: r.data.story }, now);
  }
}

function finish(r, now) {
  const ranking = [...r.players].sort((a, b) => b.score - a.score).map(p => ({ id: p.id, score: p.score }));
  const best = ranking[0]?.score ?? 0;
  const awards = [];
  for (const [key, [title, why]] of Object.entries(lang(r).ui.awards)) {
    const max = Math.max(0, ...r.players.map(p => p.stats[key] || 0));
    if (max > 0) awards.push({ key, title, why, id: r.players.find(p => (p.stats[key] || 0) === max).id });
  }
  phase(r, 'end', { ranking, winners: ranking.filter(x => x.score === best).map(x => x.id), awards }, now);
}

function advance(r, now) {
  if (['reveal', 'intro', 'standings'].includes(r.phase)) next(r, now);
  else settle(r, now);
}

export function tick(r, now = Date.now()) {
  if (!r.deadline || now < r.deadline) return false;
  advance(r, now);
  return true;
}

export function actor(r, t) {
  if (!t) return null;
  if (r.host === t) return 'host';
  return r.players.find(p => p.token === t)?.id || null;
}

export function act(r, token, a, now = Date.now()) {
  const who = actor(r, token);
  if (!who) fail('auth', 403);
  if (typeof a.op !== 'string' || !a.op || a.op.length > 80) fail('invalid');
  if (r.seen[who]?.includes(a.op)) return false; // a retried request: nothing changed, nothing to save
  // Questions can be added at any time without waiting for the screen to catch up.
  if (a.type !== 'custom' && a.turn !== r.turn) fail('stale', 409);
  const p = member(r, who);
  const k = r.phase;
  const admin = who === 'host' || who === r.leader;

  if (a.type === 'ready' && p) {
    // Anyone can say "seen it": when every player has, the game moves on; nobody can rush the others alone.
    if (!['intro', 'reveal', 'standings'].includes(k)) fail('stale', 409);
    r.ready ||= [];
    if (!r.ready.includes(who)) r.ready.push(who);
    if (r.ready.length >= r.players.length) advance(r, now);
  } else if (['start', 'next', 'again', 'settings', 'remove', 'close'].includes(a.type)) {
    if (!admin) fail('auth', 403);
    if (a.type === 'close') r.closed = true; // api.mjs wipes the room, photos included
    else if (a.type === 'start' && k === 'lobby') begin(r, now);
    else if (a.type === 'settings' && k === 'lobby') configure(r, a);
    else if (a.type === 'remove' && k === 'lobby') {
      r.players = r.players.filter(x => x.id !== a.id);
      r.custom = r.custom.filter(c => c.by !== a.id && c.base !== a.id); // their questions, and drawings on their photo, go too
      if (r.leader === a.id) r.leader = r.players[0]?.id || null;
    } else if (a.type === 'next' && TIMERS[k] && who === 'host') advance(r, now); // the shared screen only; the captain has no fast-forward
    else if (a.type === 'again' && k === 'end') {
      r.players.forEach(reset);
      phase(r, 'lobby', {}, now);
    } else fail('stale', 409);
  } else if (a.type === 'custom' && p) {
    // A player's own question for this room only: text, text + 2-4 options, or a drawing with a short line.
    // It joins the pool for later rounds; the card on screen now stays as it is.
    const raw = String(a.text ?? '').trim();
    if (!raw) fail('emptyQuestion');
    if (raw.length > 120) fail('tooLong');
    if (r.custom.length >= CUSTOM_MAX || r.custom.filter(c => c.by === who).length >= CUSTOM_PER_PLAYER) fail('full', 409);
    const c = { id: uid(), text: clean(raw, 120), by: who, theme: r.data.theme?.id || null };
    if (a.options !== undefined) {
      if (!Array.isArray(a.options) || a.options.some(o => String(o ?? '').trim().length > 40)) fail('badOptions');
      const options = a.options.map(o => clean(o, 40)).filter(Boolean);
      if (options.length < 2 || options.length > 4 || new Set(options.map(o => o.toLocaleLowerCase('tr'))).size < options.length) fail('badOptions');
      c.options = options;
    }
    if (a.value !== undefined) {
      if (c.options) fail('invalid');
      c.image = media(a.value);
      if (a.base) {
        if (!member(r, a.base)?.image) fail('invalid');
        c.base = a.base;
      }
    }
    r.custom.push(c);
  } else if (a.type === 'answer' && p && ANSWER.includes(k)) {
    if (r.entries[who]) fail('submitted', 409);
    if (!voters(r).some(x => x.id === who)) fail('invalid');
    let v = a.value;
    if (a.skip === true) { if (!CAMERA.includes(k)) fail('invalid'); v = null; }
    else if (PICK_PLAYER.includes(k)) {
      if (!member(r, v)) fail('invalid');
      if (k === 'impostorvote' && v === who) fail('own');
    } else if (k === 'estimate') {
      // the phone parses the number in the room's language; here it must be a finite number (whole when asked)
      if (typeof v !== 'number' || !Number.isFinite(v) || Math.abs(v) > 1e12 || (r.data.decimals === 0 && !Number.isInteger(v))) fail('badNumber');
    }
    else if (CHOICE.includes(k)) { if (!Number.isInteger(v) || v < 0 || v >= r.data.options.length) fail('invalid'); }
    else if (k === 'scale') { if (!Number.isInteger(v) || v < 1 || v > 10) fail('invalid'); }
    else if (TEXT.includes(k)) { v = clean(v, k === 'story' ? 120 : k === 'fast' ? 40 : 80); if (!v) fail('invalid'); }
    else if (k === 'vote') {
      if (!r.data.gallery.some(g => g.key === v)) fail('invalid');
      if (r.secret.authors[v]?.includes(who)) fail('own');
    } else v = media(v);
    const joker = !!a.joker && v !== null && JOKER.includes(k) && !(isFocus(r) && who === r.data.focus);
    if (joker) {
      if (p.jokers < 1) fail('noJoker');
      p.jokers--;
    }
    r.entries[who] = { value: v, joker, at: now };
    if (Object.keys(r.entries).length >= voters(r).length) settle(r, now);
  } else fail('stale', 409);
  r.seen[who] = [...(r.seen[who] || []).slice(-24), a.op];
}

// Players who act this phase: no voting when every entry is your own, no guessing your own anonymous answer.
function voters(r) {
  if (r.phase === 'vote') return r.players.filter(p => r.data.gallery.some(g => !r.secret.authors[g.key]?.includes(p.id)));
  if (r.phase === 'author') return r.players.filter(p => p.id !== r.secret.author);
  if (r.phase === 'zoom') return r.players.filter(p => p.id !== r.secret.subject);
  if (r.phase === 'story') return r.players.filter(p => p.id === r.data.writer);
  return r.players;
}

export function view(r, token) {
  const who = actor(r, token);
  if (!who) fail('auth', 403);
  const data = { ...r.data };
  if (r.phase === 'final' && r.relay && who !== 'host') {
    const i = relayIndex(r.relay, who);
    data.base = r.relay.images[i];
    data.subject = r.relay.ids[i];
  }
  // Secrets per player: the impostor doesn't get the word; a story writer sees only the line before.
  if (r.phase === 'impostor' && who !== 'host') data.word = who === r.secret.impostor ? null : r.secret.word;
  if (r.phase === 'story' && who === r.data.writer) data.prev = r.story.lines.at(-1)?.text || r.story.opener;
  if (r.phase === 'vote' && who !== 'host') data.mine = Object.keys(r.secret.authors).filter(key => r.secret.authors[key].includes(who));
  const mine = who !== 'host' && r.entries[who];
  return {
    code: r.code,
    phase: r.phase,
    turn: r.turn,
    now: Date.now(),
    deadline: r.deadline,
    timer: r.span || TIMERS[r.phase] || 0,
    ready: r.ready || [],
    length: r.length,
    mode: r.mode,
    lang: r.lang,
    langs: LANGS,
    leader: r.leader,
    me: who,
    role: who === 'host' ? 'tv' : 'player',
    canControl: who === 'host' || who === r.leader,
    customCount: r.custom.length,
    themes: r.themes || [],
    // every episode with its look: the lobby picker lists them all, the game shows its own route
    themeList: THEMES.map(t => ({ id: t.id, emoji: t.emoji, color: t.color, name: (t[r.lang] || t.en).name })),
    map: r.map || [],
    myCustom: r.custom.filter(c => c.by === who).map(c => ({ text: c.text, options: c.options || null, image: c.image || '' })),
    players: r.players.map(({ token: _t, stats: _s, ...rest }) => rest),
    answered: Object.keys(r.entries),
    mine: mine ? { value: isMedia(mine.value) ? 'media' : mine.value, joker: mine.joker } : null,
    needed: ANSWER.includes(r.phase) ? voters(r).map(p => p.id) : [],
    data
  };
}
