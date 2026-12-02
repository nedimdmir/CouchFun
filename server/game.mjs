import { bank, ZONE_LIST, CARD_LIST } from './content.mjs';
import { prepareMedia, MediaError } from './media.mjs';

// Room state machine. Pure functions over a JSON-serialisable room object, so the
// same code runs in the local Node server and in the Cloudflare Worker.
// Media never lives in the room: actions carry a data URL, stash() replaces it with an "m:<id>"
// reference and queues the bytes in r._new for the API to store next to the room.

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
export const VERSION = 3; // bump when the room shape changes; older saved rooms are treated as gone
export const MAX_PLAYERS = 8;
export const AVATARS = 12;
export const TIMERS = {
  intro: 9, who: 35, guess: 35, label: 30, rather: 30, picture: 35, truth: 30, scale: 35,
  word: 75, caption: 75, write: 75, author: 35, draw: 120, sketch: 120, selfie: 60, mimic: 60,
  band: 60, fast: 5, fastcheck: 18, snap: 60, snapvote: 35, alibi: 60, accuse: 40, buy: 35, closest: 40,
  vote: 40, final: 75, reveal: 16, standings: 12
};
const FAST_READY = 3000; // "get ready" lead before the five seconds start
const LENGTHS = ['short', 'normal', 'long'];
const MODES = ['classic', 'relay'];
const RELAY_ROUNDS = 4;
const ANSWER = ['who', 'guess', 'label', 'rather', 'picture', 'truth', 'scale', 'word', 'caption', 'write', 'author', 'draw', 'sketch', 'selfie', 'mimic',
  'vote', 'final', 'band', 'fast', 'fastcheck', 'snap', 'snapvote', 'alibi', 'accuse', 'buy', 'closest'];
const JOKER = ['who', 'guess', 'label', 'rather', 'picture', 'truth', 'scale', 'vote', 'author', 'snapvote', 'accuse', 'buy'];
const CHOICE = ['guess', 'label', 'rather', 'picture', 'truth'];
const TEXT = ['word', 'caption', 'write', 'alibi'];
const IMAGE = ['draw', 'sketch', 'selfie', 'mimic', 'final', 'snap'];
const VOTED = ['word', 'caption', 'draw', 'sketch', 'selfie', 'mimic'];
const PICK_PLAYER = ['who', 'author', 'snapvote', 'accuse', 'buy'];
const FOCUS = ['guess', 'rather', 'truth', 'scale']; // the round's star answers, everyone else predicts
const AUTHOR_ROUNDS = 3;
const AWAY_AFTER = 2; // missed answer phases before the room stops waiting for a player

// ---------- round types for the selector ----------
// w: base weight; general: the type has no zone cards, only a shared pool; cam/mic: needs that device;
// min: active players needed; must: the match should include it when there is room.
const TYPES = {
  who: { w: 3 }, guess: { w: 2.2 }, label: { w: 2 }, word: { w: 1.2 }, write: { w: 1.2, min: 3 }, picture: { w: 1.2 },
  draw: { w: 3.5, must: true }, selfie: { w: 3.5, cam: true, must: true },
  rather: { w: 0.8, general: true }, truth: { w: 0.8, general: true }, scale: { w: 0.8, general: true },
  caption: { w: 0.8, general: true }, mimic: { w: 0.7, general: true, cam: true }, sketch: { w: 0.8, general: true },
  band: { w: 1.6, mic: true }, fast: { w: 1.6 }, snap: { w: 1.6, cam: true, min: 3 }, culprit: { w: 1.6, min: 3 },
  buy: { w: 1.6 }, closest: { w: 1.6, general: true }
};
const NEW_GAMES = ['band', 'fast', 'snap', 'culprit', 'buy', 'closest'];
// Shared pools from content.<lang>.mjs, addressed as "<pool>:<index>".
const POOLS = { rather: 'rather', truth: 'truth', scale: 'scale', caption: 'caption', mimic: 'mimic', sketch: 'sketch', picture: 'picture' };

// Theme zones per match: about one per player, a little shorter or longer by the chosen length.
const ZONES_BY_PLAYERS = { 2: 3, 3: 3, 4: 4, 5: 5, 6: 6, 7: 6, 8: 6 };
export function zoneCount(players, length = 'normal') {
  const base = ZONES_BY_PLAYERS[Math.max(2, Math.min(8, players))];
  return Math.max(2, Math.min(ZONE_LIST.length, base + (length === 'long' ? 1 : length === 'short' ? -1 : 0)));
}
// Cards per zone: fewer when more people make each round longer.
export const slotsPerZone = players => (players <= 4 ? 6 : players <= 6 ? 5 : 4);

// ---------- media ----------
const REF = /m:([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})/g;
function stash(r, v, kind = 'image') {
  let m;
  try { m = prepareMedia(v, kind); } catch (e) { if (e instanceof MediaError) fail('invalidMedia'); throw e; }
  const id = uid();
  (r._new ||= []).push({ id, mime: m.mime, data: m.data });
  r.media.push(id);
  return { ref: 'm:' + id, info: m.info };
}
// Drops references nobody uses any more; returns the ids whose bytes the store should delete.
export function sweepMedia(r) {
  const { media, _new, ...rest } = r;
  const live = new Set([...JSON.stringify(rest).matchAll(REF)].map(x => x[1]));
  const dead = media.filter(id => !live.has(id));
  r.media = media.filter(id => live.has(id));
  if (_new) r._new = _new.filter(x => live.has(x.id));
  return dead;
}

// ---------- numbers and words ----------
// Parses a typed number by the room language: Turkish 1.234,5 / English 1,234.5.
export function parseNumber(raw, lang = 'tr', decimals = 0) {
  const s = String(raw ?? '').replace(/[\s '’]/g, '');
  if (!s) fail('numEmpty');
  if (!/^-?[\d.,]+$/.test(s) || !/\d/.test(s)) fail('numFormat');
  const dec = lang === 'tr' ? ',' : '.', grp = lang === 'tr' ? '.' : ',';
  const neg = s.startsWith('-');
  const parts = (neg ? s.slice(1) : s).split(dec);
  if (parts.length > 2 || parts.some(p => p === '') || (parts[1] || '').includes(grp)) fail('numFormat');
  let [int, frac = ''] = parts;
  if (int.includes(grp)) {
    const groups = int.split(grp);
    const grouped = /^\d{1,3}$/.test(groups[0]) && groups.slice(1).every(x => /^\d{3}$/.test(x));
    // "3.5" in Turkish (or "3,5" in English) is a decimal written with the other language's mark.
    if (!grouped) fail(groups.length === 2 && !frac ? 'numSeparator' : 'numFormat');
    // "42.195" could be thousands or a decimal; ask when the question allows decimals.
    if (groups.length === 2 && !frac && decimals > 0) fail('numAmbiguous');
    int = groups.join('');
  }
  if (frac && !decimals) fail('numInteger');
  const n = Number(int + (frac ? '.' + frac : '')) * (neg ? -1 : 1);
  if (!Number.isFinite(n) || Math.abs(n) > 1e12) fail('numFormat');
  return n;
}
export const normalizeWord = (s, lang) => clean(s, 40).toLocaleLowerCase(lang).replace(/^[\s"'“”‘’.,!?;:()-]+|[\s"'“”‘’.,!?;:()-]+$/g, '');

// Turkish genitive by vowel harmony (Ayşe'nin, Mert'in). Kept for older contributed questions.
export function genitive(name) {
  const low = name.toLocaleLowerCase('tr');
  const s = { a: 'ın', ı: 'ın', o: 'un', u: 'un', e: 'in', i: 'in', ö: 'ün', ü: 'ün' }[low.match(/[aıoueiöü]/g)?.at(-1) || 'e'];
  return /[aıoueiöü]$/.test(low) ? 'n' + s : s;
}

const member = (r, id) => r.players.find(p => p.id === id);
const nameOf = (r, id) => member(r, id)?.name || '?';
const active = r => r.players.filter(p => !p.left);
const away = p => (p.miss || 0) >= AWAY_AFTER;
const stat = (p, key, n = 1) => { if (p) p.stats[key] = (p.stats[key] || 0) + n; };
const reset = p => Object.assign(p, { score: 0, jokers: 2, stats: {}, miss: 0 });
const lang = r => bank[r.lang] || bank.tr;
const text = (r, c) => c[r.lang] ?? c.tr;
const tally = entries => {
  const counts = {};
  for (const [, e] of entries) if (e.value != null) counts[e.value] = (counts[e.value] || 0) + 1;
  return counts;
};

export function create(code, opts = {}) {
  const r = {
    v: VERSION, code, host: uid(), leader: null, players: [],
    phase: 'lobby', turn: 0, step: -1, plan: [], data: {}, entries: {}, secret: null,
    queue: [], custom: [], media: [], history: {}, zoneHistory: {}, matchNo: 0, match: null,
    seen: {}, deadline: 0
  };
  configure(r, { length: 'normal', mode: 'classic', lang: 'tr', ...opts });
  return r;
}

function configure(r, o) {
  if (LENGTHS.includes(o.length)) r.length = o.length;
  if (MODES.includes(o.mode)) r.mode = o.mode;
  if (LANGS.includes(o.lang)) r.lang = o.lang;
}

const caps = c => ({ cam: c?.cam !== false, mic: c?.mic !== false });

export function join(r, data) {
  if (r.phase !== 'lobby') fail('started', 409);
  if (active(r).length >= MAX_PLAYERS) fail('full', 409);
  const name = clean(data.name, 16);
  if (!name) fail('name');
  if (active(r).some(x => x.name.toLocaleLowerCase('tr') === name.toLocaleLowerCase('tr'))) fail('duplicate', 409);
  const p = reset({
    id: uid(), token: uid(), name,
    avatar: Number.isInteger(data.avatar) && data.avatar >= 0 && data.avatar < AVATARS ? data.avatar : 0,
    image: '', caps: caps(data.caps)
  });
  if (data.image) p.image = stash(r, data.image).ref; // optional; clients fall back to an avatar picture
  r.players.push(p);
  r.leader ||= p.id;
  return { token: p.token, id: p.id };
}

function phase(r, name, data, now, seconds = TIMERS[name]) {
  r.phase = name;
  r.data = data;
  r.turn++;
  r.entries = {};
  r.span = seconds || 0;
  r.deadline = seconds ? now + seconds * 1000 : 0;
}

// ---------- match setup ----------
function begin(r, now) {
  if (active(r).length < 2) fail('needPlayers');
  r.players = active(r); // anyone who left before the start is gone for good
  r.players.forEach(reset);
  r.matchNo = (r.matchNo || 0) + 1;
  r.queue = [];
  r.plan = [];
  r.step = -1;
  r.match = null;
  if (r.mode === 'relay') {
    for (let i = 0; i < RELAY_ROUNDS; i++) r.plan.push({ k: 'final', round: i + 1 }, { k: 'standings', round: i + 1 });
    r.plan.pop();
    return next(r, now);
  }
  const n = r.players.length;
  // Zones this room has seen least recently come first; ties are shuffled.
  const order = shuffle(ZONE_LIST.map(z => z.id)).sort((a, b) => (r.zoneHistory[a] || 0) - (r.zoneHistory[b] || 0));
  const zones = order.slice(0, zoneCount(n, r.length));
  for (const z of zones) r.zoneHistory[z] = r.matchNo;
  r.match = { zones, zi: -1, slot: 0, slots: slotsPerZone(n), stage: 'start', used: [], types: {}, prev: null, focus: shuffle(r.players.map(p => p.id)), uploaders: [] };
  next(r, now);
}

const zoneCard = (r, id) => { const z = ZONE_LIST.find(x => x.id === id); return z && { id: z.id, emoji: z.emoji, color: z.color, ...text(r, z) }; };

function next(r, now) {
  // "Who wrote it?" plays one answer per phase until its queue is empty.
  if (r.queue.length) {
    const item = r.queue.shift();
    r.secret = { author: item.id };
    return phase(r, 'author', { ...r.queueBase, text: item.text, left: r.queue.length }, now);
  }
  r.secret = null;
  if (r.mode === 'relay') {
    r.step++;
    const s = r.plan[r.step];
    if (!s) return finish(r, now);
    if (s.k === 'standings') return phase(r, 'standings', { round: s.round, rounds: RELAY_ROUNDS }, now);
    return startRelay(r, now, s.round, RELAY_ROUNDS);
  }
  const m = r.match;
  for (;;) {
    if (m.stage === 'start' || m.stage === 'standings') {
      m.zi++;
      if (m.zi >= m.zones.length) {
        m.stage = 'final';
        if (active(r).length >= 2) return startRelay(r, now, m.zones.length + 1, m.zones.length);
        return finish(r, now);
      }
      m.slot = 0;
      m.ownPlayed = false;
      m.stage = 'intro';
      m.focusId = m.focus.filter(id => !member(r, id)?.left)[m.zi % Math.max(1, active(r).length)] || active(r)[0]?.id;
      return phase(r, 'intro', base(r), now);
    }
    if (m.stage === 'intro' || m.stage === 'cards') {
      m.stage = 'cards';
      while (m.slot < m.slots) {
        m.slot++;
        if (startRound(r, now)) return;
      }
      m.stage = 'standings';
      return phase(r, 'standings', base(r), now);
    }
    return finish(r, now); // after the finale
  }
}

function base(r) {
  const m = r.match;
  return { zone: zoneCard(r, m.zones[m.zi]), focus: m.focusId, round: m.zi + 1, rounds: m.zones.length, slot: m.slot, slots: m.slots };
}

// ---------- the round selector ----------
function eligibleTypes(r) {
  const act = active(r);
  const cams = act.filter(p => p.caps.cam).length, mics = act.filter(p => p.caps.mic).length;
  return Object.keys(TYPES).filter(k => {
    const t = TYPES[k];
    if (act.length < (t.min || 2)) return false;
    if (t.cam && cams < (k === 'snap' ? 1 : 2)) return false;
    if (t.mic && mics < 2) return false;
    return true;
  });
}

// Prepared cards, contributions and shared pools for one type, as { id, zone, card }.
function pool(r, type) {
  const list = CARD_LIST.filter(c => c.type === type).map(c => ({ id: c.id, zone: c.zone, card: c }));
  for (const c of r.custom) if (c.type === type) list.push({ id: c.id, zone: c.zone, card: c, custom: true });
  if (POOLS[type]) lang(r)[POOLS[type]].forEach((c, i) => list.push({ id: POOLS[type] + ':' + i, zone: null, card: c, shared: true }));
  return list.filter(x => !r.match.used.includes(x.id));
}

// Fresh cards first; once a room has played everything, the least recently played come back.
function freshest(r, list) {
  if (!list.length) return null;
  const own = list.filter(x => x.custom);
  if (own.length && Math.random() < 0.6) list = own; // players' own questions get priority
  const age = x => r.history[x.id] || 0;
  const oldest = Math.min(...list.map(age));
  return pick(list.filter(x => age(x) === oldest));
}

export function chooseRound(r) {
  const m = r.match;
  const zone = m.zones[m.zi];
  const types = eligibleTypes(r);
  const slotsLeft = (m.zones.length - m.zi - 1) * m.slots + (m.slots - m.slot + 1);
  const missing = types.filter(k => TYPES[k].must && !m.types[k] && pool(r, k).length);
  // Players' own questions waiting for this zone make their round type much more likely.
  const own = new Set(r.custom.filter(c => (c.zone === zone || c.zone === null) && !m.used.includes(c.id)).map(c => c.type));
  const weight = k => TYPES[k].w * (own.has(k) ? 3 : 1) * (m.types[k] ? 1 / (1 + 1.5 * m.types[k]) : NEW_GAMES.includes(k) ? 1.8 : 1.4);
  const weighted = list => {
    const out = [], left = [...list];
    while (left.length) {
      let roll = Math.random() * left.reduce((s, k) => s + weight(k), 0);
      const i = Math.max(0, left.findIndex(k => (roll -= weight(k)) <= 0));
      out.push(left.splice(i, 1)[0]);
    }
    return out;
  };
  // Zone cards; for shared-pool types their general cards; players' "any zone" questions fit everywhere.
  const inZone = (k, list) => list.filter(x => TYPES[k].general ? x.zone === null : x.zone === zone || (x.custom && x.zone === null));
  // A player's question waiting for this zone is guaranteed a slot before the zone ends.
  if (!m.ownPlayed && m.slot >= m.slots - 1) {
    const waiting = types.flatMap(k => pool(r, k).filter(x => x.custom && (x.zone === zone || x.zone === null)).map(x => ({ type: k, ...x })));
    if (waiting.length) return pick(waiting);
  }
  // Must-have rounds (drawing, guided selfie) are forced once the match is running out of room.
  if (missing.length && slotsLeft <= missing.length + 1) {
    for (const k of weighted(missing)) {
      const all = pool(r, k);
      const hit = freshest(r, inZone(k, all)) || freshest(r, all.filter(x => x.zone === null));
      if (hit) return { type: k, ...hit };
    }
  }
  // 1) pick the type, 2) other types in this zone, 3) general cards that suit any zone.
  const order = weighted(types.filter(k => k !== m.prev));
  if (types.includes(m.prev)) order.push(m.prev); // same type twice only when nothing else is left
  for (const k of order) { const hit = freshest(r, inZone(k, pool(r, k))); if (hit) return { type: k, ...hit }; }
  for (const k of order) { const hit = freshest(r, pool(r, k).filter(x => x.zone === null)); if (hit) return { type: k, ...hit }; }
  return null;
}

function startRound(r, now) {
  const choice = chooseRound(r);
  if (!choice) return false;
  const m = r.match;
  m.used.push(choice.id);
  m.types[choice.type] = (m.types[choice.type] || 0) + 1;
  m.prev = choice.type;
  if (choice.custom) m.ownPlayed = true;
  r.history[choice.id] = r.matchNo;
  r.cardId = choice.id;
  return open(r, choice, now) !== false;
}

// Opens a specific card in the running match (tests and tooling); same bookkeeping as the selector.
export function playCard(r, id, now = Date.now()) {
  const used = r.match.used;
  r.match.used = [];
  const type = Object.keys(TYPES).find(k => pool(r, k).some(x => x.id === id));
  const hit = type && pool(r, type).find(x => x.id === id);
  r.match.used = used;
  if (!hit) fail('invalid');
  r.match.used.push(id);
  r.match.types[type] = (r.match.types[type] || 0) + 1;
  r.match.prev = type;
  r.history[id] = r.matchNo;
  r.queue = [];
  r.secret = null;
  return open(r, { type, ...hit }, now);
}

function named(r, s) {
  const n = nameOf(r, r.match?.focusId);
  return s.replaceAll("{name}'ın", n + "'" + genitive(n)).replaceAll('{name}', n);
}

// Opens the first phase of a round. Returns false when the round cannot be played after all.
function open(r, { type, card, custom, shared }, now) {
  const b = base(r);
  const L = lang(r);
  const t = shared ? card : custom ? card : text(r, card);
  const by = custom ? card.by : undefined;
  switch (type) {
    case 'who': return phase(r, 'who', { ...b, prompt: custom ? card.text : t, by, img: card.img }, now);
    case 'guess': return phase(r, 'guess', { ...b, prompt: named(r, t.q), options: t.o }, now);
    case 'label': {
      if (custom) return phase(r, 'label', { ...b, prompt: card.text, options: card.options, mode: 'match', by }, now);
      return phase(r, 'label', { ...b, prompt: named(r, t.q), options: t.o, mode: card.mode }, now);
    }
    case 'picture': return phase(r, 'picture', { ...b, prompt: named(r, t.q), options: t.o }, now);
    case 'word': case 'write': return phase(r, type, { ...b, prompt: named(r, t) }, now);
    case 'draw': case 'selfie': return phase(r, type, { ...b, prompt: named(r, t) }, now);
    case 'rather': return phase(r, 'rather', { ...b, prompt: named(r, L.ui.rather), options: t }, now);
    case 'truth': return phase(r, 'truth', { ...b, prompt: named(r, t), options: [L.ui.yes, L.ui.no] }, now);
    case 'scale': case 'caption': case 'sketch': return phase(r, type, { ...b, prompt: named(r, t) }, now);
    case 'mimic': return phase(r, 'mimic', { ...b, prompt: L.ui.mimic, target: t }, now);
    case 'buy': return phase(r, 'buy', { ...b, product: { ...t, emoji: card.emoji } }, now);
    case 'closest': {
      r.secret = { answer: card.answer, source: card.source };
      return phase(r, 'closest', { ...b, prompt: t, unit: card.unit[r.lang] ?? card.unit.tr, decimals: card.decimals, cat: card.cat }, now);
    }
    case 'fast': {
      const opensAt = now + FAST_READY;
      phase(r, 'fast', { ...b, prompt: t, opensAt }, now);
      r.deadline = opensAt + TIMERS.fast * 1000;
      return;
    }
    case 'band': {
      const players = shuffle(active(r).filter(p => p.caps.mic).map(p => p.id));
      const roles = Object.fromEntries(players.map((id, i) => [id, i % L.instruments.length]));
      return phase(r, 'band', { ...b, prompt: t, bpm: card.bpm, beats: 8, roles, instruments: L.instruments }, now);
    }
    case 'snap': return openSnap(r, b, t, now);
    case 'culprit': {
      const culprit = pick(active(r)).id;
      r.secret = { culprit, hint: t.hint };
      return phase(r, 'alibi', { ...b, prompt: t.event, clue: pick(t.clues) }, now);
    }
  }
  return false;
}

// One secret photographer; prefer someone who hasn't had the job this match.
function openSnap(r, b, task, now, skip = []) {
  const m = r.match;
  const can = active(r).filter(p => p.caps.cam && !skip.includes(p.id));
  if (!can.length || active(r).length < 3) return false;
  const fresh = can.filter(p => !m.uploaders.includes(p.id));
  const uploader = pick(fresh.length ? fresh : can).id;
  m.uploaders.push(uploader);
  r.secret = { uploader, task, skipped: skip };
  return phase(r, 'snap', { ...b }, now);
}

function startRelay(r, now, round, rounds) {
  const ids = shuffle(active(r).map(p => p.id));
  r.relay = {
    leg: 0,
    legs: Math.max(1, Math.min(3, ids.length - 1)),
    ids,
    images: ids.map(id => member(r, id).image || ''),
    authors: ids.map(() => []),
    prompt: pick(lang(r).finals),
    round, rounds
  };
  return relayPhase(r, now);
}

function relayPhase(r, now) {
  const z = r.relay;
  phase(r, 'final', { prompt: z.prompt, leg: z.leg + 1, legs: z.legs, round: z.round, rounds: z.rounds, relayMode: r.mode === 'relay' }, now);
}

// Index of the portrait a player paints on this leg; offset by one so nobody starts on their own face.
const relayIndex = (z, id) => (z.ids.indexOf(id) + z.leg + 1) % z.ids.length;

function reveal(r, info, now, seconds) {
  for (const p of r.players) p.score += info.points[p.id] || 0;
  const { zone, round, rounds, focus, slot, slots } = r.data;
  phase(r, 'reveal', { zone, round, rounds, focus, slot, slots, ...info }, now, seconds);
}

function startVote(r, now, items, source, prompt, double = false) {
  const gallery = shuffle(items).map((it, i) => ({ ...it, key: 'g' + i }));
  r.secret = { authors: Object.fromEntries(gallery.map(g => [g.key, g.authors])), source, double };
  phase(r, 'vote', { ...r.data, source, prompt, gallery: gallery.map(({ authors, ...g }) => g) }, now);
}

// Remembers who let the room wait, so the next phases don't wait for them.
function noteMisses(r) {
  const need = voters(r).map(p => p.id);
  for (const p of r.players) {
    if (!need.includes(p.id)) continue;
    p.miss = r.entries[p.id] ? 0 : (p.miss || 0) + 1;
  }
}

function settle(r, now) {
  const k = r.phase;
  noteMisses(r);
  const entries = Object.entries(r.entries).filter(([, e]) => !e.decoy && !e.skip);
  const points = {};
  const jokers = entries.filter(([, e]) => e.joker).map(([id]) => id);
  const picks = Object.fromEntries(entries.map(([id, e]) => [id, e.value]));
  const x2 = e => (e.joker ? 2 : 1);

  // Consensus questions: points for every other player who answered the same.
  if (k === 'who' || k === 'picture' || (k === 'label' && r.data.mode !== 'focus')) {
    const counts = tally(entries);
    for (const [id, e] of entries) {
      const agree = counts[e.value] - 1;
      points[id] = agree * 100 * x2(e);
      if (agree > 0) stat(member(r, id), 'sync');
    }
    if (k === 'who') for (const [target, n] of Object.entries(counts)) stat(member(r, target), 'star', n);
    return reveal(r, { kind: k, prompt: r.data.prompt, options: r.data.options, counts, picks, points, jokers, by: r.data.by, img: r.data.img, mode: r.data.mode }, now);
  }

  // Focus questions: the round's star answers honestly, everyone else predicts them.
  if (FOCUS.includes(k) || k === 'label') {
    const focus = r.data.focus;
    const truth = r.entries[focus]?.value;
    const counts = tally(entries.filter(([id]) => id !== focus));
    const top = Math.max(0, ...Object.values(counts));
    for (const [id, e] of entries) {
      if (id === focus) continue;
      let gain;
      if (truth === undefined) gain = k !== 'scale' && counts[e.value] === top && top > 1 ? 100 : 0; // star stayed silent: plain consensus
      else if (k === 'scale') gain = [300, 150, 50][Math.abs(e.value - truth)] || 0;
      else gain = e.value === truth ? (k === 'guess' ? 200 : 150) : 0; // guess has 4 options, the others 2 or 6
      if (!gain) continue;
      points[id] = gain * x2(e);
      if (truth !== undefined) {
        points[focus] = (points[focus] || 0) + 50;
        stat(member(r, id), 'mind');
      }
    }
    return reveal(r, { kind: k, prompt: r.data.prompt, options: r.data.options, focus, truth: truth ?? null, picks, points, jokers, mode: r.data.mode }, now);
  }

  if (VOTED.includes(k)) {
    const items = entries.map(([id, e]) => ({ [TEXT.includes(k) ? 'text' : 'img']: e.value, authors: [id] }));
    if (items.length >= 2) return startVote(r, now, items, k, r.data.prompt);
    for (const [id] of entries) points[id] = 100;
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

  if (k === 'author' || k === 'snapvote') {
    const author = k === 'author' ? r.secret.author : r.secret.uploader;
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
    if (k === 'author') return reveal(r, { kind: 'author', prompt: r.data.prompt, text: r.data.text, author, picks, points, jokers, left: r.queue.length }, now);
    return reveal(r, { kind: 'snap', prompt: r.data.task, img: r.data.img, author, picks, points, jokers }, now);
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
    const statKey = { draw: 'artist', sketch: 'artist', final: 'artist', word: 'writer', caption: 'writer', selfie: 'poser', mimic: 'poser' }[r.secret.source];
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
    return reveal(r, { kind: r.secret.source, prompt: r.data.prompt, gallery, picks, points, jokers }, now);
  }

  // ----- Our Own Orchestra: everyone's bar, aligned to the shared beat, levels balanced -----
  if (k === 'band') {
    const tracks = entries.map(([id, e]) => ({ id, clip: e.value, inst: r.data.roles[id], gain: Math.round(Math.min(4, Math.max(0.3, 0.18 / Math.max(e.rms, 0.01))) * 100) / 100 }));
    if (!tracks.length) return next(r, now); // nobody recorded: straight on to the next round
    for (const t of tracks) points[t.id] = 100;
    const bar = r.data.beats * 60 / r.data.bpm;
    return reveal(r, { kind: 'band', prompt: r.data.prompt, bpm: r.data.bpm, beats: r.data.beats, instruments: r.data.instruments, tracks, loops: 2, points, jokers: [] }, now, Math.ceil(bar * 2 + 10));
  }

  // ----- Five-Second Write: lock, then a quick check by the others -----
  if (k === 'fast') {
    if (!entries.length) return next(r, now);
    const answers = shuffle(entries.map(([id, e]) => ({ id, text: e.value })));
    r.secret = { norm: Object.fromEntries(entries.map(([id, e]) => [id, normalizeWord(e.value, r.lang)])) };
    return phase(r, 'fastcheck', { ...r.data, answers }, now);
  }
  if (k === 'fastcheck') {
    const flags = {};
    for (const [, e] of entries) for (const id of e.value) flags[id] = (flags[id] || 0) + 1;
    const judges = Math.max(1, active(r).length - 1);
    const norm = r.secret.norm;
    const answers = r.data.answers.map(a => ({ ...a, flags: flags[a.id] || 0, ok: (flags[a.id] || 0) * 2 <= judges }));
    for (const a of answers) {
      a.unique = a.ok && answers.filter(b => b.ok && norm[b.id] === norm[a.id]).length === 1;
      if (a.ok) points[a.id] = 100 + (a.unique ? 50 : 0);
    }
    return reveal(r, { kind: 'fast', prompt: r.data.prompt, answers, points, jokers: [] }, now);
  }

  // ----- Who Took This Photo? -----
  if (k === 'snap') {
    const shot = r.entries[r.secret.uploader]?.value;
    if (!shot) return next(r, now); // no photo: on to the next round
    return phase(r, 'snapvote', { ...r.data, img: shot, task: r.secret.task }, now);
  }

  // ----- Who's Guilty? -----
  if (k === 'alibi') {
    const defenses = active(r).map(p => ({ id: p.id, text: r.entries[p.id]?.value || null }));
    return phase(r, 'accuse', { ...r.data, defenses }, now);
  }
  if (k === 'accuse') {
    const culprit = r.secret.culprit;
    const votes = entries.filter(([id]) => id !== culprit);
    const counts = tally(votes);
    const top = Math.max(0, ...Object.values(counts));
    let escaped = 0;
    for (const [id, e] of votes) {
      if (e.value === culprit) { points[id] = 150 * x2(e); stat(member(r, id), 'mind'); } else escaped++;
    }
    points[culprit] = escaped * 75 + ((counts[culprit] || 0) < top || top === 0 ? 100 : 0);
    if (escaped) stat(member(r, culprit), 'sly', escaped);
    return reveal(r, { kind: 'culprit', prompt: r.data.prompt, clue: r.data.clue, culprit, counts: tally(entries), picks, points, jokers }, now);
  }

  // ----- Who Would Buy This? -----
  if (k === 'buy') {
    const counts = tally(entries);
    const top = Math.max(0, ...Object.values(counts));
    for (const [id, e] of entries) if (top > 0 && counts[e.value] === top) { points[id] = 100 * x2(e); stat(member(r, id), 'sync'); }
    return reveal(r, { kind: 'buy', product: r.data.product, counts, picks, points, jokers }, now);
  }

  // ----- Closest Guess: smallest absolute distance wins, ties share the win -----
  if (k === 'closest') {
    const answer = r.secret.answer;
    const guesses = entries.map(([id, e]) => ({ id, value: e.value, diff: Math.round(Math.abs(e.value - answer) * 1e6) / 1e6 }))
      .sort((a, b) => a.diff - b.diff);
    const best = guesses.length ? guesses[0].diff : null;
    const winners = guesses.filter(g => g.diff === best).map(g => g.id);
    for (const id of winners) { points[id] = 300; stat(member(r, id), 'sharp'); }
    return reveal(r, { kind: 'closest', prompt: r.data.prompt, unit: r.data.unit, decimals: r.data.decimals, answer, source: r.secret.source, guesses, winners, points, jokers: [] }, now);
  }
}

function finish(r, now) {
  const ranking = [...active(r)].sort((a, b) => b.score - a.score).map(p => ({ id: p.id, score: p.score }));
  const best = ranking[0]?.score ?? 0;
  const awards = [];
  for (const [key, [title, why]] of Object.entries(lang(r).ui.awards)) {
    const max = Math.max(0, ...active(r).map(p => p.stats[key] || 0));
    if (max > 0) awards.push({ key, title, why, id: active(r).find(p => (p.stats[key] || 0) === max).id });
  }
  r.relay = null;
  r.queue = [];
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
  return r.players.find(p => p.token === t && !p.left)?.id || null;
}

// Removes a player's own contributions and anything drawn on their photo.
function dropPlayerMedia(r, id) {
  r.custom = r.custom.filter(c => !(c.img && (c.by === id || c.from === id)));
}

function removePlayer(r, id, now) {
  const p = member(r, id);
  if (!p) return;
  dropPlayerMedia(r, id);
  if (r.phase === 'lobby' || r.phase === 'end') r.players = r.players.filter(x => x.id !== id);
  else {
    Object.assign(p, { left: true, image: '' });
    delete r.entries[id];
    if (ANSWER.includes(r.phase) && complete(r)) settle(r, now);
  }
  if (r.leader === id) r.leader = active(r)[0]?.id || null;
}

const ZONE_IDS = ZONE_LIST.map(z => z.id);

// Players' own questions: a "who" question, a question with options, or a drawing with a question.
function contribute(r, who, a) {
  if (r.custom.length >= 30) fail('full', 409);
  if (r.custom.filter(c => c.by === who).length >= 8) fail('cMany', 409);
  const raw = String(a.text ?? '').replace(/\s+/g, ' ').trim();
  if (!raw) fail('cEmpty');
  if (raw.length > 120) fail('cLong');
  const zone = a.zone == null || a.zone === '' ? null : a.zone;
  if (zone !== null && !ZONE_IDS.includes(zone)) fail('invalid');
  const c = { id: 'c-' + uid(), by: who, zone, text: raw };
  if (a.kind === 'choice') {
    const opts = (Array.isArray(a.options) ? a.options : []).map(o => String(o ?? '').replace(/\s+/g, ' ').trim()).filter(Boolean);
    if (opts.length < 2 || opts.length > 4) fail('cOptions');
    if (opts.some(o => o.length > 40)) fail('cLong');
    if (new Set(opts.map(o => o.toLocaleLowerCase(r.lang))).size !== opts.length) fail('cOptions');
    Object.assign(c, { type: 'label', options: opts });
  } else if (a.kind === 'draw') {
    if (!a.image) fail('cImage');
    if (a.from != null && !member(r, a.from)) fail('invalid');
    try { c.img = stash(r, a.image).ref; } catch { fail('cImage'); }
    if (a.from) c.from = a.from; // drawn on this player's photo: shares that photo's deletion rules
    c.type = 'who';
  } else if (a.kind === 'who') c.type = 'who';
  else fail('invalid');
  r.custom.push(c);
}

export function act(r, token, a, now = Date.now()) {
  const who = actor(r, token);
  if (!who) fail('auth', 403);
  if (typeof a.op !== 'string' || !a.op || a.op.length > 80) fail('invalid');
  if (r.seen[who]?.includes(a.op)) return;
  const p = member(r, who);
  // Contributions, device changes and leaving never depend on the current turn.
  if (a.type === 'custom' && p) contribute(r, who, a);
  else if (a.type === 'caps' && p) p.caps = caps({ ...p.caps, ...a.caps });
  else if (a.type === 'leave' && p) removePlayer(r, who, now);
  else {
    if (a.turn !== r.turn) fail('stale', 409);
    turnAction(r, who, p, a, now);
  }
  r.seen[who] = [...(r.seen[who] || []).slice(-24), a.op];
}

function turnAction(r, who, p, a, now) {
  const k = r.phase;
  const admin = who === 'host' || who === r.leader;
  if (['start', 'next', 'again', 'settings', 'remove', 'close'].includes(a.type)) {
    if (!admin) fail('auth', 403);
    if (a.type === 'close') r.closed = true; // api.mjs wipes the room and its media
    else if (a.type === 'start' && k === 'lobby') begin(r, now);
    else if (a.type === 'settings' && k === 'lobby') configure(r, a);
    else if (a.type === 'remove' && k === 'lobby') removePlayer(r, a.id, now);
    else if (a.type === 'next' && TIMERS[k]) advance(r, now);
    else if (a.type === 'again' && k === 'end') {
      r.players = active(r);
      r.players.forEach(reset);
      r.match = null;
      phase(r, 'lobby', {}, now);
    } else fail('stale', 409);
    return;
  }
  if (a.type !== 'answer' || !p || !ANSWER.includes(k)) fail('stale', 409);
  if (r.entries[who]) fail('submitted', 409);
  if (!voters(r).some(x => x.id === who)) fail('invalid');
  let v = a.value;
  const entry = {};
  if (a.skip) {
    // Can't use the camera or microphone this time: step out of the round instead of blocking it.
    if (!['band', 'selfie', 'mimic', 'snap'].includes(k)) fail('invalid');
    p.caps = caps({ ...p.caps, ...(k === 'band' ? { mic: false } : { cam: false }) });
    if (k === 'snap') {
      const reopened = openSnap(r, r.data, r.secret.task, now, [...r.secret.skipped, who]);
      if (reopened === false) next(r, now);
      return;
    }
    r.entries[who] = { value: null, skip: true };
    if (complete(r)) settle(r, now);
    return;
  }
  if (k === 'snapvote' && who === r.secret.uploader) {
    // The photographer's phone sends a decoy so the screen can't tell who stayed out of the vote.
    r.entries[who] = { value: null, decoy: true };
    if (complete(r)) settle(r, now);
    return;
  }
  if (PICK_PLAYER.includes(k)) {
    const target = member(r, v);
    if (!target || target.left) fail('invalid');
    if (['author', 'snapvote', 'accuse'].includes(k) && v === who) fail('own');
  } else if (CHOICE.includes(k)) { if (!Number.isInteger(v) || v < 0 || v >= r.data.options.length) fail('invalid'); }
  else if (k === 'scale') { if (!Number.isInteger(v) || v < 1 || v > 10) fail('invalid'); }
  else if (TEXT.includes(k)) { v = clean(v, 80); if (!v) fail('invalid'); }
  else if (k === 'fast') {
    if (now < r.data.opensAt - 250) fail('early');
    v = clean(v, 40);
    if (!v) fail('invalid');
  } else if (k === 'fastcheck') {
    if (!Array.isArray(v) || v.length > 8) fail('invalid');
    v = [...new Set(v)].filter(id => id !== who && r.data.answers.some(x => x.id === id));
  } else if (k === 'closest') v = parseNumber(v, r.lang, r.data.decimals);
  else if (k === 'vote') {
    if (!r.data.gallery.some(g => g.key === v)) fail('invalid');
    if (r.secret.authors[v]?.includes(who)) fail('own');
  } else if (k === 'band') {
    if (!(who in r.data.roles)) fail('invalid');
    const s = stash(r, v, 'audio');
    const bar = r.data.beats * 60 / r.data.bpm;
    if (Math.abs(s.info.seconds - bar) > 0.25) { r.media.pop(); r._new.pop(); fail('invalidMedia'); }
    v = s.ref;
    entry.rms = Math.round(s.info.rms * 1000) / 1000;
  } else if (IMAGE.includes(k)) {
    if (k === 'snap' && who !== r.secret.uploader) fail('invalid');
    v = stash(r, v).ref;
  } else fail('invalid');
  const joker = !!a.joker && JOKER.includes(k) && !(FOCUS.includes(k) && who === r.data.focus) && !(k === 'label' && r.data.mode === 'focus' && who === r.data.focus);
  if (joker) {
    if (p.jokers < 1) fail('noJoker');
    p.jokers--;
  }
  r.entries[who] = { value: v, joker, ...entry };
  p.miss = 0;
  if (k === 'snap' || complete(r)) settle(r, now);
}

// Everyone who still has to act has done so (players who keep missing rounds aren't waited for).
function complete(r) {
  const need = voters(r);
  if (!need.length) return true;
  return need.every(p => r.entries[p.id] || (away(p) && Object.keys(r.entries).length > 0));
}

// Players who act this phase.
function voters(r) {
  const act = active(r);
  const k = r.phase;
  if (k === 'vote') return act.filter(p => r.data.gallery.some(g => !r.secret.authors[g.key]?.includes(p.id)));
  if (k === 'author') return act.filter(p => p.id !== r.secret.author);
  if (k === 'snap') return act.filter(p => p.id === r.secret.uploader);
  if (k === 'band') return act.filter(p => p.id in r.data.roles);
  if (k === 'fastcheck') return act.filter(p => r.data.answers.some(x => x.id !== p.id));
  if (['selfie', 'mimic'].includes(k)) return act.filter(p => p.caps.cam || r.entries[p.id]);
  return act;
}

export function view(r, token) {
  const who = actor(r, token);
  if (!who) fail('auth', 403);
  const data = { ...r.data };
  const k = r.phase;
  if (k === 'final' && r.relay && who !== 'host') {
    const i = relayIndex(r.relay, who);
    data.base = r.relay.images[i];
    data.subject = r.relay.ids[i];
  }
  if (k === 'vote' && who !== 'host') data.mine = Object.keys(r.secret.authors).filter(key => r.secret.authors[key].includes(who));
  // Secrets go only to the player they belong to.
  if (k === 'snap' && who === r.secret.uploader) Object.assign(data, { task: r.secret.task, uploader: true });
  if (k === 'snapvote' && who === r.secret.uploader) data.uploader = true;
  if ((k === 'alibi' || k === 'accuse') && who !== 'host') {
    data.role = who === r.secret.culprit ? 'culprit' : 'innocent';
    if (data.role === 'culprit') data.hint = r.secret.hint;
  }
  const mine = who !== 'host' && r.entries[who];
  let needed = ANSWER.includes(k) ? voters(r).map(p => p.id) : [];
  let answered = Object.keys(r.entries);
  if (k === 'snap') { needed = who === r.secret.uploader ? [who] : []; answered = []; }
  if (k === 'snapvote') needed = active(r).map(p => p.id); // the photographer looks like everyone else
  return {
    code: r.code, phase: k, turn: r.turn, now: Date.now(), deadline: r.deadline,
    timer: r.span || 0,
    length: r.length, mode: r.mode, lang: r.lang, langs: LANGS, leader: r.leader, me: who,
    role: who === 'host' ? 'tv' : 'player', canControl: who === 'host' || who === r.leader,
    customCount: r.custom.length, myCustom: r.custom.filter(c => c.by === who).map(c => c.text),
    zones: ZONE_LIST.map(z => ({ id: z.id, emoji: z.emoji, name: text(r, z).name })),
    match: r.match ? { zones: r.match.zones.length, zone: r.match.zi + 1 } : null,
    players: r.players.map(({ token: _t, stats: _s, ...rest }) => rest),
    answered,
    mine: mine ? { value: typeof mine.value === 'string' && mine.value.startsWith('m:') ? 'media' : mine.value, joker: mine.joker, skip: !!mine.skip } : null,
    needed,
    data
  };
}
