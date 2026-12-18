// Okey & 101 Okey: tile rummy room engine sharing the CouchFun room contract
// (create, join, act, tick, view, actor).
import { Fault, VERSION, media } from './game.mjs';

const fail = (code, status) => { throw new Fault(code, status); };
const uid = () => crypto.randomUUID();
const clean = (s, max) => String(s ?? '').replace(/[\u0000-\u001f<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, max);

export const MAX = 4;
export const COLORS = 4; // 0: red, 1: yellow/gold, 2: blue, 3: black
const TURN_SECS = 45, ROUND_SECS = 10, BOT_MS = [1100, 1600];
const BOT_NAMES = ['Usta Osman', 'Fincan Fatma', 'Taşçı Tarık', 'Kahveci Kemal'];
export const GIFTS = ['tea', 'flower', 'nazar', 'cake', 'crown', 'confetti'];
export const RULES = { variant: '101', rounds: 3 }; // variant: '101' | 'classic'

function randInt(n) {
  const buf = new Uint32Array(1);
  crypto.getRandomValues(buf);
  return buf[0] % n;
}

function shuffle(a) {
  const out = [...a];
  for (let i = out.length - 1; i > 0; i--) {
    const j = randInt(i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export function makeDeck() {
  const d = [];
  let id = 0;
  for (let copy = 0; copy < 2; copy++) {
    for (let c = 0; c < COLORS; c++) {
      for (let n = 1; n <= 13; n++) d.push({ id: 't' + id++, c, n, fake: false });
    }
  }
  d.push({ id: 't' + id++, c: 4, n: 0, fake: true });
  d.push({ id: 't' + id++, c: 4, n: 0, fake: true });
  return shuffle(d); // 106 tiles
}

export const isOkey = (t, okey) => !!(t && okey && !t.fake && t.c === okey.c && t.n === okey.n);

export const effTile = (t, okey) => {
  if (!t) return null;
  if (t.fake && okey) return { c: okey.c, n: okey.n };
  return { c: t.c, n: t.n };
};

export function validSet(tiles, okey) {
  if (!Array.isArray(tiles) || tiles.length < 3 || tiles.length > 4) return null;
  const wilds = [], reals = [];
  for (const t of tiles) {
    if (isOkey(t, okey)) wilds.push(t);
    else reals.push({ t, e: effTile(t, okey) });
  }
  if (!reals.length) return null;
  const num = reals[0].e.n;
  if (num < 1 || num > 13) return null;
  const seen = new Set();
  for (const { e } of reals) {
    if (e.n !== num || seen.has(e.c) || e.c < 0 || e.c >= COLORS) return null;
    seen.add(e.c);
  }
  const missing = [0, 1, 2, 3].filter(c => !seen.has(c));
  if (wilds.length > missing.length) return null;
  const ordered = [];
  let wi = 0;
  for (const r of reals) ordered.push({ ...r.t, ec: r.e.c, en: num });
  for (const w of wilds) ordered.push({ ...w, ec: missing[wi++], en: num, wildAs: { c: missing[wi - 1], n: num } });
  ordered.sort((a, b) => a.ec - b.ec);
  return { ok: true, kind: 'set', num, sum: num * tiles.length, tiles: ordered };
}

export function validRun(tiles, okey, allowWrap = true) {
  if (!Array.isArray(tiles) || tiles.length < 3 || tiles.length > 13) return null;
  const wilds = [], reals = [];
  for (const t of tiles) {
    if (isOkey(t, okey)) wilds.push(t);
    else reals.push({ t, e: effTile(t, okey) });
  }
  if (!reals.length) return null;
  const col = reals[0].e.c;
  if (col < 0 || col >= COLORS) return null;
  const nums = new Set();
  for (const { e } of reals) {
    if (e.c !== col || nums.has(e.n) || e.n < 1 || e.n > 13) return null;
    nums.add(e.n);
  }
  const L = tiles.length;
  const maxStart = allowWrap ? 14 - L + 1 : 14 - L;
  for (let s = 1; s <= maxStart; s++) {
    const seq = [];
    let ok = true;
    for (let k = 0; k < L; k++) {
      const val = s + k;
      if (val <= 13) seq.push(val);
      else if (allowWrap && val === 14) seq.push(1);
      else { ok = false; break; }
    }
    if (!ok) continue;
    const seqSet = new Set(seq);
    if ([...nums].every(n => seqSet.has(n))) {
      const byNum = new Map(reals.map(r => [r.e.n, r.t]));
      let wi = 0;
      const ordered = seq.map(n => {
        const real = byNum.get(n);
        if (real) return { ...real, ec: col, en: n };
        const w = wilds[wi++];
        return { ...w, ec: col, en: n, wildAs: { c: col, n } };
      });
      if (wi !== wilds.length) continue;
      const sum = seq.reduce((a, b) => a + b, 0);
      return { ok: true, kind: 'run', col, nums: seq, sum, tiles: ordered };
    }
  }
  return null;
}

export function validPair(tiles, okey) {
  if (!Array.isArray(tiles) || tiles.length !== 2) return null;
  const [a, b] = tiles;
  const wa = isOkey(a, okey), wb = isOkey(b, okey);
  if (wa && wb) return { ok: true, kind: 'pair', sum: 0, tiles };
  if (wa || wb) {
    const r = effTile(wa ? b : a, okey);
    return { ok: true, kind: 'pair', sum: r.n * 2, tiles };
  }
  const ea = effTile(a, okey), eb = effTile(b, okey);
  if (ea.c === eb.c && ea.n === eb.n) return { ok: true, kind: 'pair', sum: ea.n * 2, tiles };
  return null;
}

function enumerateCandidates(hand, okey, allowWrap) {
  const cands = [];
  const wildIdx = [];
  const reals = [];
  hand.forEach((t, i) => {
    if (isOkey(t, okey)) wildIdx.push(i);
    else reals.push({ i, t, e: effTile(t, okey) });
  });

  // Sets (grouped by number)
  for (let n = 1; n <= 13; n++) {
    const byCol = [[], [], [], []];
    for (const r of reals) if (r.e.n === n) byCol[r.e.c].push(r.i);
    const availCols = [0, 1, 2, 3].filter(c => byCol[c].length);
    if (!availCols.length) continue;
    // Choose 1 representative per present color, optionally augmented by 0..wildIdx.length wilds
    const pickReps = (ci, chosen) => {
      if (ci === availCols.length) {
        if (chosen.length >= 1) {
          for (let w = 0; w <= wildIdx.length; w++) {
            const len = chosen.length + w;
            if (len === 3 || len === 4) {
              const idxs = [...chosen, ...wildIdx.slice(0, w)];
              const res = validSet(idxs.map(k => hand[k]), okey);
              if (res) cands.push({ idxs, mask: idxs.reduce((m, k) => m | (1 << k), 0), ...res });
            }
          }
        }
        return;
      }
      pickReps(ci + 1, chosen);
      const col = availCols[ci];
      pickReps(ci + 1, [...chosen, byCol[col][0]]);
    };
    pickReps(0, []);
  }

  // Runs (grouped by color)
  for (let col = 0; col < COLORS; col++) {
    const byNum = Array.from({ length: 14 }, () => []);
    for (const r of reals) if (r.e.c === col) byNum[r.e.n].push(r.i);
    const maxStart = allowWrap ? 12 : 11;
    for (let s = 1; s <= maxStart; s++) {
      const maxLen = Math.min(13, allowWrap ? 14 - s + 1 : 14 - s);
      for (let L = 3; L <= maxLen; L++) {
        const seq = [];
        for (let k = 0; k < L; k++) seq.push(s + k === 14 ? 1 : s + k);
        let usedWilds = 0;
        const idxs = [];
        let possible = true;
        for (const num of seq) {
          if (byNum[num].length) idxs.push(byNum[num][0]);
          else if (usedWilds < wildIdx.length) idxs.push(wildIdx[usedWilds++]);
          else { possible = false; break; }
        }
        if (possible && idxs.length === L) {
          const res = validRun(idxs.map(k => hand[k]), okey, allowWrap);
          if (res) cands.push({ idxs, mask: idxs.reduce((m, k) => m | (1 << k), 0), ...res });
        }
      }
    }
  }

  // Deduplicate by mask
  const uniq = new Map();
  for (const c of cands) if (!uniq.has(c.mask)) uniq.set(c.mask, c);
  return [...uniq.values()];
}

export function bestMelds(hand, okey, allowWrap = false) {
  const cands = enumerateCandidates(hand, okey, allowWrap).sort((a, b) => b.sum - a.sum || b.idxs.length - a.idxs.length);
  let best = { sum: 0, count: 0, melds: [], mask: 0 };
  let steps = 0;
  function dfs(idx, mask, sum, count, chosen) {
    if (steps++ > 7000) return;
    if (sum > best.sum || (sum === best.sum && count > best.count)) {
      best = { sum, count, melds: [...chosen], mask };
    }
    for (let i = idx; i < cands.length; i++) {
      const c = cands[i];
      if (c.mask & mask) continue;
      chosen.push(c);
      dfs(i + 1, mask | c.mask, sum + c.sum, count + c.idxs.length, chosen);
      chosen.pop();
    }
  }
  dfs(0, 0, 0, 0, []);

  // Pairs
  const byKey = new Map();
  const wilds = [];
  hand.forEach((t, i) => {
    if (isOkey(t, okey)) wilds.push(i);
    else {
      const e = effTile(t, okey);
      const k = `${e.c}:${e.n}`;
      (byKey.get(k) || byKey.set(k, []).get(k)).push(i);
    }
  });
  const pairs = [];
  const singles = [];
  for (const [, arr] of byKey) {
    for (let i = 0; i + 1 < arr.length; i += 2) {
      const idxs = [arr[i], arr[i + 1]];
      pairs.push({ ...validPair(idxs.map(k => hand[k]), okey), idxs });
    }
    if (arr.length % 2 === 1) singles.push(arr.at(-1));
  }
  // Highest value singles paired with wilds
  singles.sort((a, b) => effTile(hand[b], okey).n - effTile(hand[a], okey).n);
  let wi = 0;
  for (const si of singles) {
    if (wi >= wilds.length) break;
    const idxs = [si, wilds[wi++]];
    pairs.push({ ...validPair(idxs.map(k => hand[k]), okey), idxs });
  }
  while (wi + 1 < wilds.length) {
    const idxs = [wilds[wi++], wilds[wi++]];
    pairs.push({ ...validPair(idxs.map(k => hand[k]), okey), idxs });
  }
  const pairMask = pairs.reduce((m, p) => p.idxs.reduce((mm, k) => mm | (1 << k), m), 0);
  return { runsSum: best.sum, runs: best.melds, runsMask: best.mask, pairs, pairsCount: pairs.length, pairsMask: pairMask };
}

export function canFinishClassic(hand14, okey) {
  if (!Array.isArray(hand14) || hand14.length !== 14) return null;
  // Check 7 pairs first
  const { pairs, pairsCount } = bestMelds(hand14, okey, true);
  if (pairsCount === 7) return { ok: true, mode: 'pairs', melds: pairs.map(p => p.tiles) };

  // Exact runs + sets partition of all 14 tiles
  const cands = enumerateCandidates(hand14, okey, true);
  const byFirst = Array.from({ length: 14 }, () => []);
  for (const c of cands) {
    for (const i of c.idxs) byFirst[i].push(c);
  }
  const FULL = (1 << 14) - 1;
  const dead = new Set();
  const chosen = [];
  function solve(mask) {
    if (mask === FULL) return true;
    if (dead.has(mask)) return false;
    let first = 0;
    while (mask & (1 << first)) first++;
    for (const c of byFirst[first]) {
      if (c.mask & mask) continue;
      chosen.push(c);
      if (solve(mask | c.mask)) return true;
      chosen.pop();
    }
    dead.add(mask);
    return false;
  }
  if (solve(0)) return { ok: true, mode: 'runs', melds: chosen.map(c => c.tiles) };
  return null;
}

export function canLayoff(tile, meld, okey, allowWrap = false) {
  const rawTiles = meld.tiles.map(x => ({ id: x.id, c: x.c, n: x.n, fake: x.fake }));
  const nextTiles = [...rawTiles, tile];
  if (meld.kind === 'pair') {
    if (nextTiles.length !== 3) return null;
    // Extending a pair into a set requires distinct colors, wait: pairs have SAME color! So in 101 you lay off onto pairs ONLY to discard matching pair? No: in 101 you can lay off onto runs or sets, OR matching tile onto a pair? Wait: standard 101 pairs have 2 identical tiles (no 3rd copy exists in 2 decks!) unless using wild Okey! So pair extension is not applicable.
    return null;
  }
  if (meld.kind === 'set') return validSet(nextTiles, okey);
  if (meld.kind === 'run') return validRun(nextTiles, okey, allowWrap);
  return null;
}

export function create(code, opts = {}) {
  return {
    v: VERSION, game: 'okey', code, host: uid(), leader: null, players: [], phase: 'lobby', turn: 0,
    lang: typeof opts.lang === 'string' ? opts.lang.slice(0, 2) : 'tr',
    rules: { ...RULES, ...(opts.variant ? { variant: opts.variant === 'classic' ? 'classic' : '101' } : {}) },
    deck: [], indicator: null, okey: null, cur: 0, step: 'draw', mustOpen: false,
    tableMelds: [], gifts: [], chat: [],
    deadline: 0, botAt: 0, last: null, round: 0, result: null, seen: {}
  };
}

function seat(r, p) {
  if (r.phase !== 'lobby') fail('started', 409);
  if (r.players.length >= MAX) fail('full', 409);
  if (r.players.some(x => x.name.toLocaleLowerCase('tr') === p.name.toLocaleLowerCase('tr'))) fail('duplicate', 409);
  r.players.push(Object.assign(p, { score: 0, hand: [], discards: [], opened: false, openedPairs: false }));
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

const curP = r => r.players[r.cur];
const prevIndex = (r, i = r.cur) => (i - 1 + r.players.length) % r.players.length;
const nextIndex = (r, i = r.cur) => (i + 1) % r.players.length;

function handValue(hand, okey) {
  return hand.reduce((sum, t) => sum + (isOkey(t, okey) ? 101 : effTile(t, okey).n), 0);
}

function schedule(r, now) {
  const p = curP(r);
  r.deadline = p && !p.bot ? now + TURN_SECS * 1000 : 0;
  r.botAt = p && p.bot ? now + BOT_MS[0] + randInt(BOT_MS[1] - BOT_MS[0]) : 0;
}

function deal(r, now) {
  const d = makeDeck();
  const indIdx = d.findIndex(t => !t.fake);
  r.indicator = d.splice(indIdx, 1)[0];
  r.okey = { c: r.indicator.c, n: r.indicator.n === 13 ? 1 : r.indicator.n + 1 };
  const baseCount = r.rules.variant === '101' ? 21 : 14;
  const starter = r.round % r.players.length;
  for (let i = 0; i < r.players.length; i++) {
    const p = r.players[i];
    p.hand = d.splice(0, baseCount + (i === starter ? 1 : 0));
    p.discards = [];
    p.opened = false;
    p.openedPairs = false;
  }
  r.deck = d;
  r.tableMelds = [];
  r.cur = starter;
  r.step = 'play'; // starter begins with 15 or 22 tiles, discards first
  r.mustOpen = false;
  r.round++;
  r.phase = 'play';
  r.result = null;
  r.last = { type: 'deal', by: r.players[starter].id, n: (r.last?.n || 0) + 1 };
  schedule(r, now);
  r.turn++;
}

function finishHand(r, winner, viaOkey, pairsWin, drawOut, now) {
  const deltas = {};
  if (drawOut || !winner) {
    for (const p of r.players) deltas[p.id] = 0;
  } else if (r.rules.variant === '101') {
    const mult = (viaOkey || pairsWin) ? 2 : 1;
    deltas[winner.id] = -101 * mult;
    winner.score += deltas[winner.id];
    for (const p of r.players) {
      if (p.id === winner.id) continue;
      const ownMult = p.opened && p.openedPairs ? 2 : 1;
      const pen = p.opened ? handValue(p.hand, r.okey) * mult * ownMult : 202 * mult;
      deltas[p.id] = pen;
      p.score += pen;
    }
  } else {
    const gain = (viaOkey || pairsWin) ? 4 : 2;
    deltas[winner.id] = gain;
    winner.score += gain;
    for (const p of r.players) if (p.id !== winner.id) deltas[p.id] = 0;
  }

  const final = r.round >= r.rules.rounds;
  let matchWinner = null;
  if (final) {
    const sorted = [...r.players].sort((a, b) => r.rules.variant === '101' ? a.score - b.score : b.score - a.score);
    matchWinner = sorted[0]?.id || null;
  }
  r.phase = final ? 'end' : 'round';
  r.deadline = final ? 0 : now + ROUND_SECS * 1000;
  r.botAt = 0;
  r.result = { winner: winner?.id || null, matchWinner, viaOkey: !!viaOkey, pairsWin: !!pairsWin, drawOut: !!drawOut, deltas };
  r.turn++;
}

function doDraw(r, p, from, now) {
  if (r.step !== 'draw') fail('stale', 409);
  let tile = null;
  if (from === 'side') {
    const prev = r.players[prevIndex(r)];
    if (!prev.discards.length) fail('empty', 409);
    const candidate = prev.discards.at(-1);
    if (r.rules.variant === '101' && !p.opened) {
      const m = bestMelds([...p.hand, candidate], r.okey, false);
      if (m.runsSum < 101 && m.pairsCount < 5) fail('cantTakeSide', 409);
      r.mustOpen = true;
    }
    tile = prev.discards.pop();
  } else {
    if (!r.deck.length) {
      finishHand(r, null, false, false, true, now);
      return;
    }
    r.mustOpen = false;
    tile = r.deck.pop();
  }
  p.hand.push(tile);
  r.step = 'play';
  r.last = { type: 'draw', from, by: p.id, n: (r.last?.n || 0) + 1 };
  schedule(r, now);
  r.turn++;
}

function doOpen(r, p, mode, rawMelds, now) {
  if (r.rules.variant !== '101' || r.step !== 'play') fail('cantOpen', 409);
  if (p.opened && p.openedPairs && mode !== 'pairs') fail('cantOpen', 409);
  if (p.opened && !p.openedPairs && mode === 'pairs') fail('cantOpen', 409);
  const wasOpened = p.opened;
  const allowWrap = false;
  if (Array.isArray(rawMelds) && rawMelds.length) {
    // Validate custom explicit melds of tile IDs
    const seen = new Set();
    const built = [];
    let total = 0;
    for (const group of rawMelds) {
      const tiles = group.map(id => {
        if (seen.has(id)) fail('invalid');
        const t = p.hand.find(x => x.id === id);
        if (!t) fail('invalid');
        seen.add(id);
        return t;
      });
      const res = mode === 'pairs' ? validPair(tiles, r.okey) : (validSet(tiles, r.okey) || validRun(tiles, r.okey, allowWrap));
      if (!res) fail('invalidMeld');
      total += res.sum;
      built.push(res);
    }
    if (!wasOpened && mode === 'pairs' && built.length < 5) fail('needFivePairs');
    if (!wasOpened && mode !== 'pairs' && total < 101) fail('need101');
    if (wasOpened && !built.length) fail('cantOpen', 409);
    p.hand = p.hand.filter(t => !seen.has(t.id));
    for (const m of built) r.tableMelds.push({ id: uid(), owner: p.id, kind: m.kind, tiles: m.tiles });
    p.opened = true;
    p.openedPairs = p.openedPairs || mode === 'pairs';
  } else {
    const m = bestMelds(p.hand, r.okey, allowWrap);
    if (mode === 'pairs') {
      if (!wasOpened && m.pairsCount < 5) fail('needFivePairs');
      if (wasOpened && m.pairsCount < 1) fail('cantOpen', 409);
      const used = new Set();
      for (const pair of m.pairs) {
        pair.idxs.forEach(i => used.add(p.hand[i].id));
        r.tableMelds.push({ id: uid(), owner: p.id, kind: 'pair', tiles: pair.tiles });
      }
      p.hand = p.hand.filter(t => !used.has(t.id));
      p.opened = true;
      p.openedPairs = true;
    } else {
      if (!wasOpened && m.runsSum < 101) fail('need101');
      if (wasOpened && !m.runs.length) fail('cantOpen', 409);
      const used = new Set();
      for (const grp of m.runs) {
        grp.idxs.forEach(i => used.add(p.hand[i].id));
        r.tableMelds.push({ id: uid(), owner: p.id, kind: grp.kind, tiles: grp.tiles });
      }
      p.hand = p.hand.filter(t => !used.has(t.id));
      p.opened = true;
    }
  }
  r.mustOpen = false;
  r.last = { type: 'open', mode: p.openedPairs ? 'pairs' : 'runs', by: p.id, n: (r.last?.n || 0) + 1 };
  if (p.hand.length === 0) finishHand(r, p, false, p.openedPairs, false, now);
  else {
    schedule(r, now);
    r.turn++;
  }
}

function doLayoff(r, p, tileId, meldIdx, now) {
  if (r.rules.variant !== '101' || r.step !== 'play' || !p.opened || p.openedPairs) fail('cantLayoff', 409);
  const idx = p.hand.findIndex(t => t.id === tileId);
  if (idx < 0) fail('stale', 409);
  const tile = p.hand[idx];
  const tryOrder = Number.isInteger(meldIdx) && r.tableMelds[meldIdx] ? [meldIdx] : r.tableMelds.map((_, i) => i);

  // Authentic Okey swap ("okey alma"): if tile matches a wildcard okey acting on table meld, take the okey back to hand
  if (!isOkey(tile, r.okey)) {
    const e = effTile(tile, r.okey);
    for (const mi of tryOrder) {
      const meld = r.tableMelds[mi];
      if (!meld || meld.kind === 'pair') continue;
      const wi = meld.tiles.findIndex(mt => mt.wildAs && mt.wildAs.c === e.c && mt.wildAs.n === e.n);
      if (wi >= 0) {
        const wildTile = meld.tiles[wi];
        const nextTiles = meld.tiles.map((mt, i) => (i === wi ? { ...tile, ec: e.c, en: e.n } : mt));
        r.tableMelds[mi] = { ...meld, tiles: nextTiles };
        p.hand.splice(idx, 1);
        p.hand.push({ id: wildTile.id, c: wildTile.c, n: wildTile.n, fake: wildTile.fake });
        r.last = { type: 'layoff', by: p.id, tile, meld: mi, n: (r.last?.n || 0) + 1 };
        schedule(r, now);
        r.turn++;
        return;
      }
    }
  }

  for (const mi of tryOrder) {
    const res = canLayoff(tile, r.tableMelds[mi], r.okey, false);
    if (res) {
      p.hand.splice(idx, 1);
      r.tableMelds[mi] = { ...r.tableMelds[mi], kind: res.kind, tiles: res.tiles };
      r.last = { type: 'layoff', by: p.id, tile, meld: mi, n: (r.last?.n || 0) + 1 };
      if (p.hand.length === 0) finishHand(r, p, false, p.openedPairs, false, now);
      else {
        schedule(r, now);
        r.turn++;
      }
      return;
    }
  }
  fail('cantLayoff', 409);
}

function doDiscard(r, p, tileId, now) {
  if (r.step !== 'play') fail('stale', 409);
  if (r.rules.variant === '101' && r.mustOpen && !p.opened) fail('mustOpen', 409);
  const idx = p.hand.findIndex(t => t.id === tileId);
  if (idx < 0) fail('stale', 409);
  const [tile] = p.hand.splice(idx, 1);
  p.discards.push(tile);
  r.mustOpen = false;
  r.last = { type: 'discard', by: p.id, tile, n: (r.last?.n || 0) + 1 };

  if (r.rules.variant === '101' && p.hand.length === 0) {
    finishHand(r, p, isOkey(tile, r.okey), p.openedPairs, false, now);
    return;
  }
  if (!r.deck.length) {
    finishHand(r, null, false, false, true, now);
    return;
  }
  r.cur = nextIndex(r);
  r.step = 'draw';
  schedule(r, now);
  r.turn++;
}

function doFinishClassic(r, p, tileId, now) {
  if (r.rules.variant !== 'classic' || r.step !== 'play') fail('stale', 409);
  const idx = p.hand.findIndex(t => t.id === tileId);
  if (idx < 0) fail('stale', 409);
  const rest = p.hand.filter((_, i) => i !== idx);
  const sol = canFinishClassic(rest, r.okey);
  if (!sol) fail('cantFinish', 409);
  const [discarded] = p.hand.splice(idx, 1);
  p.discards.push(discarded);
  r.tableMelds = sol.melds.map(tiles => ({ id: uid(), owner: p.id, kind: sol.mode === 'pairs' ? 'pair' : 'run', tiles }));
  r.last = { type: 'finish', by: p.id, tile: discarded, n: (r.last?.n || 0) + 1 };
  finishHand(r, p, isOkey(discarded, r.okey), sol.mode === 'pairs', false, now);
}

function scoreHandProgress(hand, okey, allowWrap) {
  const m = bestMelds(hand, okey, allowWrap);
  return Math.max(m.runs.reduce((s, g) => s + g.idxs.length * 10, 0) + m.runsSum * 0.1, m.pairsCount * 16);
}

function pickBotDiscard(p, okey, allowWrap) {
  const m = bestMelds(p.hand, okey, allowWrap);
  const inMeld = new Set();
  for (const g of m.runs) g.idxs.forEach(i => inMeld.add(p.hand[i].id));
  if (m.pairsCount >= 5) for (const pr of m.pairs) pr.idxs.forEach(i => inMeld.add(p.hand[i].id));

  const ranked = p.hand
    .filter(t => !isOkey(t, okey))
    .map(t => {
      const rest = p.hand.filter(x => x.id !== t.id);
      const keep = scoreHandProgress(rest, okey, allowWrap);
      const breakPen = inMeld.has(t.id) ? -120 : 0;
      const e = effTile(t, okey);
      // Higher keep is better; slight preference to shed isolated high tiles in 101
      return { t, val: keep + breakPen + e.n * 0.25 };
    })
    .sort((a, b) => b.val - a.val);

  if (!ranked.length) return p.hand[0];
  // ~16% human-like imperfection: pick 2nd best deadwood when >=2 deadwood options exist
  if (ranked.length >= 2 && randInt(100) < 16) return ranked[1].t;
  return ranked[0].t;
}

function botTurn(r, p, now) {
  const allowWrap = r.rules.variant === 'classic';
  if (r.step === 'draw') {
    const prev = r.players[prevIndex(r)];
    const side = prev.discards.at(-1);
    let takeSide = false;
    if (side) {
      if (r.rules.variant === '101') {
        if (p.opened) {
          const layOk = r.tableMelds.some(m => canLayoff(side, m, r.okey, false));
          const improved = scoreHandProgress([...p.hand, side], r.okey, false) > scoreHandProgress(p.hand, r.okey, false) + 8;
          takeSide = (layOk || improved) && randInt(100) < 88;
        } else {
          const m = bestMelds([...p.hand, side], r.okey, false);
          if (m.runsSum >= 101 || m.pairsCount >= 5) takeSide = true;
        }
      } else {
        const before = scoreHandProgress(p.hand, r.okey, true);
        const after = scoreHandProgress([...p.hand, side], r.okey, true);
        if (after > before + 9 && randInt(100) < 85) takeSide = true;
      }
    }
    return doDraw(r, p, takeSide ? 'side' : 'deck', now);
  }

  // r.step === 'play'
  if (r.rules.variant === 'classic') {
    for (const candidate of p.hand) {
      const rest = p.hand.filter(x => x.id !== candidate.id);
      if (canFinishClassic(rest, r.okey)) return doFinishClassic(r, p, candidate.id, now);
    }
    const drop = pickBotDiscard(p, r.okey, true);
    return doDiscard(r, p, drop.id, now);
  }

  // 101 Okey play step
  const m = bestMelds(p.hand, r.okey, false);
  if (!p.opened) {
    if (m.runsSum >= 101) {
      doOpen(r, p, 'runs', null, now);
      if (r.phase !== 'play') return;
    } else if (m.pairsCount >= 5) {
      doOpen(r, p, 'pairs', null, now);
      if (r.phase !== 'play') return;
    }
  } else {
    if (!p.openedPairs && m.runs.length) {
      doOpen(r, p, 'runs', null, now);
      if (r.phase !== 'play') return;
    } else if (p.openedPairs && m.pairsCount) {
      doOpen(r, p, 'pairs', null, now);
      if (r.phase !== 'play') return;
    }
  }
  if (p.opened && !p.openedPairs && randInt(100) < 92) {
    for (const t of [...p.hand]) {
      if (p.hand.length <= 1) break;
      const mi = r.tableMelds.findIndex(md => canLayoff(t, md, r.okey, false));
      if (mi >= 0) {
        doLayoff(r, p, t.id, mi, now);
        if (r.phase !== 'play') return;
      }
    }
  }
  if (p.hand.length === 1) return doDiscard(r, p, p.hand[0].id, now);
  const drop = pickBotDiscard(p, r.okey, false);
  return doDiscard(r, p, drop.id, now);
}

export function tick(r, now = Date.now()) {
  let dirty = false;
  if (r.phase === 'round' && r.deadline && now >= r.deadline) {
    deal(r, now);
    return true;
  }
  while (r.phase === 'play') {
    const p = curP(r);
    if (!p) break;
    if (p.bot && r.botAt && now >= r.botAt) {
      botTurn(r, p, now);
      dirty = true;
      continue;
    }
    if (!p.bot && r.deadline && now >= r.deadline) {
      if (r.step === 'draw') doDraw(r, p, 'deck', now);
      if (r.phase === 'play' && curP(r) === p && r.step === 'play') {
        if (r.rules.variant === '101' && r.mustOpen && !p.opened) {
          const m = bestMelds(p.hand, r.okey, false);
          if (m.runsSum >= 101) doOpen(r, p, 'runs', null, now);
          else if (m.pairsCount >= 5) doOpen(r, p, 'pairs', null, now);
          else { p.score += 101; r.mustOpen = false; }
        }
        if (r.phase === 'play' && curP(r) === p && r.step === 'play' && p.hand.length) {
          const drop = pickBotDiscard(p, r.okey, r.rules.variant === 'classic');
          doDiscard(r, p, drop.id, now);
        }
      }
      dirty = true;
      continue;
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

  // Social: gifts & chat are always valid in any active phase (by any seated player or TV host)
  if (t === 'gift') {
    const to = r.players.find(x => x.id === a.to);
    if (!to || !GIFTS.includes(a.item)) fail('invalid');
    r.gifts.push({ id: uid(), from: p ? p.id : 'host', fromName: p ? p.name : 'TV', to: to.id, item: a.item, at: now });
    if (r.gifts.length > 8) r.gifts.shift();
    r.turn++;
    return;
  }
  if (t === 'chat') {
    const text = clean(a.text, 80);
    if (!text) return false;
    r.chat.push({ id: uid(), by: p ? p.id : 'host', name: p ? p.name : 'TV', text, at: now });
    if (r.chat.length > 25) r.chat.shift();
    r.turn++;
    return;
  }

  if (['start', 'again', 'rules', 'settings', 'bot', 'unbot', 'remove', 'close', 'next'].includes(t)) {
    if (!admin) fail('auth', 403);
    if (t === 'close') { r.closed = true; return; }
    if (t === 'again' && r.phase === 'end') {
      for (const x of r.players) { x.score = 0; x.hand = []; x.discards = []; x.opened = false; x.openedPairs = false; }
      r.round = 0; r.tableMelds = []; r.result = null; r.phase = 'lobby'; r.turn++; return;
    }
    if (t === 'next' && r.phase === 'round') return deal(r, now);
    if (r.phase !== 'lobby') fail('stale', 409);
    if (t === 'start') { if (r.players.length < 2) fail('few', 409); return deal(r, now); }
    if (t === 'rules' || t === 'settings') {
      if (['101', 'classic'].includes(a.variant)) r.rules.variant = a.variant;
      if ([1, 3, 5].includes(a.rounds)) r.rules.rounds = a.rounds;
      if (typeof a.lang === 'string' && /^[a-z]{2}$/.test(a.lang)) r.lang = a.lang;
    }
    if (t === 'bot') {
      const name = BOT_NAMES.find(n => !r.players.some(x => x.name === n));
      if (!name || r.players.length >= MAX) fail('full', 409);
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
  if (r.phase !== 'play') fail('stale', 409);
  if (p !== curP(r)) fail('notYourTurn', 409);

  if (t === 'draw') return doDraw(r, p, a.from === 'side' ? 'side' : 'deck', now);
  if (t === 'open') return doOpen(r, p, a.mode === 'pairs' ? 'pairs' : 'runs', a.melds, now);
  if (t === 'layoff') return doLayoff(r, p, a.tile, a.meld, now);
  if (t === 'discard') return doDiscard(r, p, a.tile, now);
  if (t === 'finish') return doFinishClassic(r, p, a.tile, now);
  fail('invalid');
}

export function view(r, token) {
  const who = actor(r, token);
  if (!who) fail('auth', 403);
  const me = r.players.find(x => x.id === who);
  const cur = r.players[r.cur]?.id || null;
  const myTurn = !!me && me.id === cur && r.phase === 'play';
  let canOpenRuns = 0, canOpenPairs = 0, canFinish = false;
  if (myTurn && r.step === 'play') {
    if (r.rules.variant === '101') {
      const m = bestMelds(me.hand, r.okey, false);
      if (!me.opened) {
        canOpenRuns = m.runsSum;
        canOpenPairs = m.pairsCount;
      } else if (!me.openedPairs) {
        canOpenRuns = m.runsSum;
      } else {
        canOpenPairs = m.pairsCount;
      }
    } else if (r.rules.variant === 'classic' && me.hand.length === 15) {
      canFinish = me.hand.some(d => !!canFinishClassic(me.hand.filter(x => x.id !== d.id), r.okey));
    }
  }
  const prevTop = me && myTurn && r.step === 'draw' ? r.players[prevIndex(r)]?.discards.at(-1) || null : null;
  let canTakeSide = !!prevTop;
  if (canTakeSide && r.rules.variant === '101' && !me.opened) {
    const m = bestMelds([...me.hand, prevTop], r.okey, false);
    canTakeSide = m.runsSum >= 101 || m.pairsCount >= 5;
  }
  return {
    game: 'okey', code: r.code, phase: r.phase, turn: r.turn, now: Date.now(), deadline: r.deadline, timer: TURN_SECS,
    lang: r.lang, leader: r.leader, me: who, role: who === 'host' ? 'tv' : 'player', canControl: who === 'host' || who === r.leader,
    rules: r.rules, round: r.round, cur, step: r.step, mustOpen: !!r.mustOpen,
    indicator: r.indicator, okey: r.okey, deckLeft: r.deck.length, tableMelds: r.tableMelds,
    gifts: r.gifts, chat: r.chat, last: r.last, result: r.result,
    players: r.players.map(x => ({
      id: x.id, name: x.name, avatar: x.avatar, image: x.image, bot: x.bot, score: x.score,
      count: x.hand.length, opened: x.opened, openedPairs: x.openedPairs,
      topDiscard: x.discards.at(-1) || null, discardCount: x.discards.length
    })),
    hand: me ? me.hand : [],
    prevTop, canOpenRuns, canOpenPairs, canFinish, canTakeSide,
    data: {}
  };
}
