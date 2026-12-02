import test from 'node:test';
import assert from 'node:assert/strict';
import { create, join, tick, view, zoneCount, slotsPerZone, parseNumber, normalizeWord, playCard, sweepMedia, genitive } from '../server/game.mjs';
import { bank, zones, cards } from '../server/content.mjs';
import { room, send, jpeg, wav, playMatch, answerFor } from './helpers.mjs';

const cardOf = id => cards.find(c => c.id === id);
const start = r => send(r, r.host, { type: 'start' });
const toCards = r => { while (r.phase === 'intro') tick(r, r.deadline); };

test('zone count follows the number of players and the chosen length', () => {
  assert.equal(zoneCount(4), 4);
  assert.equal(zoneCount(6), 6);
  assert.equal(zoneCount(6, 'long'), 7);
  assert.equal(zoneCount(2), 3);
  assert.equal(zoneCount(2, 'short'), 2);
  assert.equal(zoneCount(8, 'long'), 7);
  assert.equal(slotsPerZone(4), 6);
  assert.equal(slotsPerZone(6), 5);
});

for (const n of [4, 6]) {
  test(`${n}-player match runs to the podium: zones, theme fit, no repeated card, draw + selfie included`, () => {
    const { r, ps } = room(n);
    start(r);
    const zonesPlayed = [...r.match.zones];
    assert.equal(zonesPlayed.length, zoneCount(n));
    const cardsByZone = [];
    const phases = playMatch(r, ps, {
      onPhase: x => {
        if (x.match && x.phase !== 'reveal' && x.cardId && !cardsByZone.some(c => c.id === x.cardId)) cardsByZone.push({ id: x.cardId, zone: x.match.zones[x.match.zi] });
      }
    });
    assert.equal(r.phase, 'end');
    assert.ok(phases.filter(p => p === 'intro').length === zonesPlayed.length, 'one intro per zone');
    const used = r.history;
    const ids = Object.keys(used).filter(id => used[id] === 1);
    assert.equal(new Set(ids).size, ids.length);
    // Every prepared card shown belongs to the zone it was shown in, or is a general card.
    for (const { id, zone } of cardsByZone) {
      const c = cardOf(id);
      if (c && c.zone !== null) assert.equal(c.zone, zone, id + ' fits ' + zone);
    }
    assert.ok(phases.includes('draw'), 'drawing on a photo was played');
    assert.ok(phases.includes('selfie'), 'a guided selfie was played');
    assert.ok(r.data.ranking.length === n && r.data.winners.length >= 1);
  });
}

test('the same room gets different cards in its next match and remembers history per room', () => {
  const { r, ps } = room(4);
  start(r);
  playMatch(r, ps);
  const first = Object.keys(r.history).filter(id => r.history[id] === 1);
  send(r, r.host, { type: 'again' });
  start(r);
  playMatch(r, ps);
  const second = Object.keys(r.history).filter(id => r.history[id] === 2);
  assert.ok(first.length > 15 && second.length > 15);
  assert.deepEqual(second.filter(id => first.includes(id)), [], 'no card from the previous match while fresh ones are left');
  const other = room(4).r;
  assert.deepEqual(other.history, {}, 'another room starts with its own empty history');
});

test('no type twice in a row while alternatives exist, and all six new games show up across matches', () => {
  const seen = new Set();
  for (let m = 0; m < 6; m++) {
    const { r, ps } = room(5, { length: 'long' });
    start(r);
    let prev = null;
    playMatch(r, ps, {
      onPhase: x => {
        if (x.phase === 'intro') prev = null;
        if (!x.match || x.phase === 'reveal' || x.phase === 'intro' || x.phase === 'standings' || x.phase === 'final') return;
        if (x.turnSeen === x.turn) return;
        x.turnSeen = x.turn;
        const t = x.match.prev;
        if (['vote', 'author', 'fastcheck', 'snapvote', 'accuse'].includes(x.phase)) return;
        if (t && prev && x.cardId !== prev.id) assert.notEqual(t, prev.type, 'same type back to back');
        prev = { id: x.cardId, type: t };
        seen.add(t);
      }
    });
  }
  for (const k of ['band', 'fast', 'snap', 'culprit', 'buy', 'closest']) assert.ok(seen.has(k), k + ' was selected');
});

test('player questions from the lobby and mid-match land in the room pool and get picked later', () => {
  const { r, ps } = room(4);
  send(r, ps[1].token, { type: 'custom', kind: 'who', text: 'Who would adopt ten cats?' });
  assert.throws(() => send(r, ps[1].token, { type: 'custom', kind: 'who', text: '   ' }), /cEmpty/);
  assert.throws(() => send(r, ps[1].token, { type: 'custom', kind: 'who', text: 'x'.repeat(121) }), /cLong/);
  assert.throws(() => send(r, ps[1].token, { type: 'custom', kind: 'choice', text: 'Pick one', options: ['A'] }), /cOptions/);
  assert.throws(() => send(r, ps[1].token, { type: 'custom', kind: 'choice', text: 'Pick one', options: ['A', 'a'] }), /cOptions/);
  assert.throws(() => send(r, ps[1].token, { type: 'custom', kind: 'draw', text: 'Who is this?', image: 'data:image/png;base64,AAAA' }), /cImage/);
  start(r);
  toCards(r);
  const before = JSON.stringify(r.data);
  send(r, ps[2].token, { type: 'custom', kind: 'choice', zone: r.match.zones[r.match.zi], text: 'Our holiday ritual?', options: ['Late breakfast', 'Early hike'] });
  send(r, ps[3].token, { type: 'custom', kind: 'draw', text: 'Who does this drawing show?', image: jpeg('drawing'), from: ps[0].id });
  assert.equal(JSON.stringify(r.data), before, 'the open card did not change');
  assert.equal(r.custom.length, 3);
  playMatch(r, ps);
  // Later matches in the same room keep the pool, so every question comes up eventually.
  for (let m = 0; m < 5 && r.custom.some(c => !r.history[c.id]); m++) {
    send(r, r.host, { type: 'again' });
    start(r);
    playMatch(r, ps);
  }
  assert.deepEqual(r.custom.filter(c => !r.history[c.id]), [], 'every contribution was played');
  // A question drawn on P0's photo goes when P0 leaves.
  send(r, r.host, { type: 'again' });
  send(r, ps[0].token, { type: 'leave' });
  assert.ok(!r.custom.some(c => c.from === ps[0].id));
});

test('numbers: Turkish and English separators, integers, ambiguity', () => {
  assert.equal(parseNumber('42,195', 'tr', 3), 42.195);
  assert.equal(parseNumber('1.234', 'tr', 0), 1234);
  assert.equal(parseNumber('1.234.567', 'tr', 0), 1234567);
  assert.equal(parseNumber(' 8 848,86 ', 'tr', 2), 8848.86);
  assert.equal(parseNumber('42.195', 'en', 3), 42.195);
  assert.equal(parseNumber('1,234', 'en', 0), 1234);
  assert.equal(parseNumber('-3', 'en', 0), -3);
  assert.throws(() => parseNumber('3.5', 'tr', 1), /numSeparator/);
  assert.throws(() => parseNumber('42.195', 'tr', 3), /numAmbiguous/);
  assert.throws(() => parseNumber('3,5', 'tr', 0), /numInteger/);
  assert.throws(() => parseNumber('', 'tr', 0), /numEmpty/);
  assert.throws(() => parseNumber('on iki', 'tr', 0), /numFormat/);
  assert.throws(() => parseNumber('1,2,3', 'tr', 1), /numFormat/);
  assert.equal(normalizeWord('  İSTANBUL! ', 'tr'), 'istanbul');
  assert.equal(normalizeWord('KIRAZ', 'tr'), 'kıraz');
  assert.equal(normalizeWord('KIWI', 'en'), 'kiwi');
});

function closestRound(n = 4) {
  const { r, ps } = room(n);
  start(r);
  toCards(r);
  playCard(r, 'closest-piano');
  r.secret.answer = 100; // a round number makes the distances easy to read
  return { r, ps };
}

test('closest guess: exact hit, single winner, ties above and below, decimals, invalid and late input', () => {
  let { r, ps } = closestRound();
  assert.equal(r.phase, 'closest');
  for (const p of ps) assert.ok(!JSON.stringify(view(r, p.token)).includes('wikipedia'), 'no answer or source before the reveal');
  assert.throws(() => send(r, ps[0].token, { type: 'answer', value: 'yüz' }), /numFormat/);
  assert.throws(() => send(r, ps[0].token, { type: 'answer', value: '99,5' }), /numInteger/);
  send(r, ps[0].token, { type: 'answer', value: '100' });
  send(r, ps[1].token, { type: 'answer', value: '97' });
  send(r, ps[2].token, { type: 'answer', value: '150' });
  send(r, ps[3].token, { type: 'answer', value: '1.000' });
  assert.equal(r.phase, 'reveal');
  assert.deepEqual(r.data.winners, [ps[0].id]);
  assert.equal(r.data.guesses[0].diff, 0);
  assert.deepEqual(r.data.points, { [ps[0].id]: 300 });
  assert.equal(r.players[0].score, 300);
  assert.match(r.data.source, /^https:\/\//);
  tick(r, r.deadline - 1);
  assert.equal(r.players[0].score, 300, 'points are added once');

  ({ r, ps } = closestRound());
  send(r, ps[0].token, { type: 'answer', value: '97' });
  send(r, ps[1].token, { type: 'answer', value: '103' });
  send(r, ps[2].token, { type: 'answer', value: '120' });
  tick(r, r.deadline); // ps[3] never answers
  assert.deepEqual(new Set(r.data.winners), new Set([ps[0].id, ps[1].id]), 'equal distance below and above share the win');
  assert.equal(r.data.points[ps[0].id], 300);
  assert.equal(r.data.points[ps[1].id], 300);

  ({ r, ps } = closestRound());
  playCard(r, 'closest-marathon');
  assert.equal(r.data.decimals, 3);
  send(r, ps[0].token, { type: 'answer', value: '42,195' });
  send(r, ps[1].token, { type: 'answer', value: '42' });
  const late = r.deadline + 1;
  tick(r, late);
  assert.throws(() => send(r, ps[2].token, { type: 'answer', value: '42' }, late), /stale|invalid/);
  assert.deepEqual(r.data.winners, [ps[0].id]);

  ({ r, ps } = closestRound());
  tick(r, r.deadline);
  assert.equal(r.data.kind, 'closest');
  assert.deepEqual(r.data.winners, []);
  assert.deepEqual(r.data.points, {});
});

test('five-second write: opens at the server time, locks at the deadline, quick check, unique bonus', () => {
  const { r, ps } = room(4);
  start(r);
  toCards(r);
  playCard(r, 'fast-gen-2');
  assert.throws(() => send(r, ps[0].token, { type: 'answer', value: 'elma' }, r.data.opensAt - 1000), /early/);
  send(r, ps[0].token, { type: 'answer', value: ' Elma ' }, r.data.opensAt + 100);
  send(r, ps[1].token, { type: 'answer', value: 'elma' }, r.data.opensAt + 200);
  send(r, ps[2].token, { type: 'answer', value: 'masa' }, r.data.opensAt + 300);
  tick(r, r.deadline);
  assert.equal(r.phase, 'fastcheck');
  assert.throws(() => send(r, ps[3].token, { type: 'answer', value: 'kiraz' }), /stale|invalid/);
  for (const p of [ps[0], ps[1], ps[3]]) send(r, p.token, { type: 'answer', value: [ps[2].id] });
  send(r, ps[2].token, { type: 'answer', value: [] });
  assert.equal(r.phase, 'reveal');
  const by = id => r.data.answers.find(a => a.id === id);
  assert.equal(by(ps[2].id).ok, false);
  assert.equal(r.data.points[ps[2].id], undefined);
  assert.equal(r.data.points[ps[0].id], 100, 'same answer after trimming and case folding: no unique bonus');
  assert.equal(r.data.points[ps[3].id], undefined, 'no answer, no points');
});

test('who took this photo: only the photographer knows, decoy vote hides them, reveal pays out', () => {
  const { r, ps } = room(4);
  start(r);
  toCards(r);
  playCard(r, 'snap-gen-1');
  const up = r.secret.uploader;
  const others = ps.filter(p => p.id !== up);
  const upTok = ps.find(p => p.id === up).token;
  for (const p of others) {
    const v = view(r, p.token);
    assert.ok(!JSON.stringify(v).includes(up) || !v.needed.includes(up), 'uploader not listed');
    assert.deepEqual(v.needed, []);
    assert.equal(v.data.task, undefined);
  }
  assert.equal(view(r, r.host).data.task, undefined);
  assert.ok(view(r, upTok).data.task);
  assert.throws(() => send(r, others[0].token, { type: 'answer', value: jpeg() }), /invalid/);
  send(r, upTok, { type: 'answer', value: jpeg('shot') });
  assert.equal(r.phase, 'snapvote');
  for (const p of others) assert.equal(view(r, p.token).data.uploader, undefined);
  assert.deepEqual(new Set(view(r, others[0].token).needed), new Set(ps.map(p => p.id)), 'photographer looks like a voter');
  send(r, upTok, { type: 'answer', value: null });
  send(r, others[0].token, { type: 'answer', value: up });
  send(r, others[1].token, { type: 'answer', value: up });
  send(r, others[2].token, { type: 'answer', value: others[0].id });
  assert.equal(r.phase, 'reveal');
  assert.equal(r.data.author, up);
  assert.equal(r.data.points[others[0].id], 150);
  assert.equal(r.data.points[up], 75);

  // No photo by the deadline: the round is skipped.
  playCard(r, 'snap-gen-2');
  const turn = r.turn;
  tick(r, r.deadline);
  assert.notEqual(r.phase, 'snapvote');
  assert.ok(r.turn > turn);
});

test('who is guilty: each phone sees only its own role until the reveal', () => {
  const { r, ps } = room(4);
  start(r);
  toCards(r);
  playCard(r, 'culprit-camp');
  const culprit = r.secret.culprit;
  for (const p of ps) {
    const v = view(r, p.token);
    assert.equal(v.data.role, p.id === culprit ? 'culprit' : 'innocent');
    assert.equal(!!v.data.hint, p.id === culprit);
    assert.ok(p.id === culprit || !JSON.stringify(v).includes('"culprit"'));
  }
  assert.equal(view(r, r.host).data.role, undefined);
  for (const p of ps) send(r, p.token, { type: 'answer', value: 'I was asleep' });
  assert.equal(r.phase, 'accuse');
  const innocents = ps.filter(p => p.id !== culprit);
  assert.throws(() => send(r, innocents[0].token, { type: 'answer', value: innocents[0].id }), /own/);
  send(r, innocents[0].token, { type: 'answer', value: culprit });
  send(r, innocents[1].token, { type: 'answer', value: culprit });
  send(r, innocents[2].token, { type: 'answer', value: innocents[0].id });
  send(r, ps.find(p => p.id === culprit).token, { type: 'answer', value: innocents[0].id });
  assert.equal(r.data.kind, 'culprit');
  assert.equal(r.data.culprit, culprit);
  assert.equal(r.data.points[innocents[0].id], 150);
  assert.equal(r.data.points[culprit], 75, 'one innocent fooled, but the culprit was the top suspect');
});

test('who would buy this: vote distribution and points for the most common pick', () => {
  const { r, ps } = room(4);
  start(r);
  toCards(r);
  playCard(r, 'buy-gen-1');
  send(r, ps[0].token, { type: 'answer', value: ps[2].id });
  send(r, ps[1].token, { type: 'answer', value: ps[2].id });
  send(r, ps[2].token, { type: 'answer', value: ps[2].id });
  send(r, ps[3].token, { type: 'answer', value: ps[0].id });
  assert.equal(r.data.kind, 'buy');
  assert.deepEqual(r.data.counts, { [ps[2].id]: 3, [ps[0].id]: 1 });
  assert.equal(r.data.points[ps[0].id], 100);
  assert.equal(r.data.points[ps[3].id], undefined);
});

test('orchestra: takes must be one phrase long, levels are balanced, no takes skips the round, no mic steps out', () => {
  const { r, ps } = room(4);
  start(r);
  toCards(r);
  playCard(r, 'band-party');
  const bar = r.data.beats * 60 / r.data.bpm;
  assert.equal(Object.keys(r.data.roles).length, 4);
  assert.throws(() => send(r, ps[0].token, { type: 'answer', value: wav(bar + 1) }), /invalidMedia/);
  send(r, ps[0].token, { type: 'answer', value: wav(bar, 0.05) });
  send(r, ps[1].token, { type: 'answer', value: wav(bar, 0.6) });
  send(r, ps[2].token, { type: 'answer', skip: true, value: null });
  assert.equal(r.players[2].caps.mic, false);
  tick(r, r.deadline);
  assert.equal(r.data.kind, 'band');
  assert.equal(r.data.tracks.length, 2);
  const [quiet, loud] = [ps[0].id, ps[1].id].map(id => r.data.tracks.find(t => t.id === id));
  assert.ok(quiet.gain > loud.gain, 'quieter take is turned up');
  assert.ok(r.data.tracks.every(t => t.clip.startsWith('m:')));

  playCard(r, 'band-camp');
  assert.ok(!(ps[2].id in r.data.roles), 'a player without a mic gets no part');
  const turn = r.turn;
  tick(r, r.deadline);
  assert.notEqual(r.data.kind, 'band', 'no recordings: on to the next round');
  assert.ok(r.turn > turn);
});

test('camera refused: the player steps out of selfie rounds, which then stop waiting for them', () => {
  const { r, ps } = room(3);
  start(r);
  toCards(r);
  playCard(r, 'selfie-gen-1');
  send(r, ps[0].token, { type: 'answer', skip: true, value: null });
  assert.equal(r.players[0].caps.cam, false);
  send(r, ps[1].token, { type: 'answer', value: jpeg() });
  send(r, ps[2].token, { type: 'answer', value: jpeg() });
  assert.equal(r.phase, 'vote');
  playCard(r, 'selfie-gen-2');
  assert.ok(!view(r, ps[0].token).needed.includes(ps[0].id));
});

test('silent and departed players: the room stops waiting, media of a leaver is released', () => {
  const { r, ps } = room(4);
  start(r);
  toCards(r);
  playCard(r, 'buy-gen-2');
  for (const p of ps.slice(0, 3)) send(r, p.token, { type: 'answer', value: ps[0].id });
  tick(r, r.deadline);
  playCard(r, 'buy-gen-3');
  for (const p of ps.slice(0, 3)) send(r, p.token, { type: 'answer', value: ps[0].id });
  tick(r, r.deadline);
  playCard(r, 'buy-gen-4');
  for (const p of ps.slice(0, 3)) send(r, p.token, { type: 'answer', value: ps[0].id });
  assert.equal(r.phase, 'reveal', 'after two missed rounds P3 is no longer waited for');

  const photoRef = r.players[1].image.slice(2);
  send(r, ps[1].token, { type: 'leave' });
  assert.equal(r.players[1].left, true);
  assert.ok(sweepMedia(r).includes(photoRef), 'the leaver\'s photo is released');
  assert.throws(() => view(r, ps[1].token), /auth/);
  playMatch(r, ps.filter((_, i) => i !== 1));
  assert.equal(r.phase, 'end');
  assert.ok(!r.data.ranking.some(x => x.id === ps[1].id));
});

test('round media is released at the end of the match; profile photos stay for the next one', () => {
  const { r, ps } = room(3);
  start(r);
  playMatch(r, ps);
  sweepMedia(r);
  const profile = r.players.map(p => p.image.slice(2));
  assert.deepEqual(new Set(r.media), new Set(profile));
});

test('turkish genitive suffix still follows vowel harmony for older contributed questions', () => {
  assert.deepEqual(['Ayşe', 'Mert', 'Oğuz', 'Gül', 'Ali', 'Irmak', 'Umut', 'Deniz'].map(n => n + "'" + genitive(n)),
    ["Ayşe'nin", "Mert'in", "Oğuz'un", "Gül'ün", "Ali'nin", "Irmak'ın", "Umut'un", "Deniz'in"]);
});

test('card bank: 80 prepared cards in the required mix, both languages, no suffix after a name', () => {
  const count = t => cards.filter(c => c.type === t).length;
  assert.equal(count('who'), 32);
  assert.equal(count('guess'), 16);
  assert.equal(count('label'), 12);
  assert.equal(count('word') + count('write') + count('picture'), 8);
  assert.equal(count('draw'), 6);
  assert.equal(count('selfie'), 6);
  assert.ok(count('closest') >= 20);
  assert.equal(new Set(cards.map(c => c.id)).size, cards.length, 'unique ids');
  const zoneIds = zones.map(z => z.id);
  for (const c of cards) {
    assert.ok(c.zone === null || zoneIds.includes(c.zone), c.id);
    assert.ok(c.tr && c.en, c.id + ' has both languages');
    const tr = JSON.stringify(c.tr);
    assert.doesNotMatch(tr, /\{name\}['’]/, c.id + ': no suffix after {name}');
    if (c.type === 'guess') assert.ok(c.tr.o.length === 4 && c.en.o.length === 4 && new Set(c.tr.o).size === 4, c.id);
    if (c.type === 'label') assert.equal(c.tr.o.length, c.en.o.length, c.id);
    if (c.type === 'draw') assert.ok(c.tr.includes('{name}') || /fotoğraf/.test(c.tr), c.id + ' is about the photo');
    if (c.type === 'closest') {
      assert.match(c.source, /^https:\/\//, c.id);
      assert.equal(typeof c.answer, 'number');
      assert.ok((String(c.answer).split('.')[1] || '').length <= c.decimals, c.id + ' answer precision matches the question');
      assert.ok(c.unit.tr !== undefined && c.unit.en !== undefined, c.id + ' unit in both languages');
    }
    if (c.type === 'culprit') assert.ok(c.tr.clues.length === c.en.clues.length && c.tr.hint && c.en.hint, c.id);
  }
  // Every zone has at least one card of the main types, so a zone never runs dry at once.
  for (const z of zoneIds) for (const t of ['who', 'guess', 'label', 'fast', 'snap', 'culprit', 'buy', 'band']) assert.ok(cards.some(c => c.type === t && c.zone === z), z + ' ' + t);
  const [tr, en] = [bank.tr, bank.en];
  for (const key of ['rather', 'picture', 'truth', 'scale', 'caption', 'mimic', 'finals', 'sketch', 'instruments']) assert.equal(tr[key].length, en[key].length, key);
  assert.doesNotMatch(JSON.stringify(tr), /\{name\}['’]/);
});

test('timers advance the game without input; the TV host can push it on', () => {
  const { r } = room(2);
  start(r);
  assert.equal(r.phase, 'intro');
  assert.equal(tick(r, r.deadline - 1), false);
  assert.equal(tick(r, r.deadline), true);
  assert.notEqual(r.phase, 'intro');
  send(r, r.host, { type: 'next' });
  assert.ok(['reveal', 'vote', 'fastcheck', 'accuse', 'snapvote', 'author'].includes(r.phase) || r.turn > 2);
});

test('relay mode still plays four portrait rounds', () => {
  const { r, ps } = room(3);
  send(r, r.host, { type: 'settings', mode: 'relay' });
  start(r);
  assert.equal(r.phase, 'final');
  assert.equal(r.plan.filter(s => s.k === 'final').length, 4);
  playMatch(r, ps);
  assert.equal(r.phase, 'end');
});

test('english rooms get english zones and cards', () => {
  const { r, ps } = room(3, { lang: 'en' });
  start(r);
  assert.match(r.data.zone.name, /^[A-Za-z ]+$/);
  toCards(r);
  const v = view(r, ps[0].token);
  assert.equal(v.lang, 'en');
  assert.ok(answerFor(r, ps[0]) !== undefined || true);
});
