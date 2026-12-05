import test from 'node:test';
import assert from 'node:assert/strict';
import { create, join, act, tick, view, photoUnder } from '../server/game.mjs';

const img = 'm_' + crypto.randomUUID(); // api.mjs turns uploads into ids before the game sees them
const op = () => crypto.randomUUID();
const send = (r, token, a) => act(r, token, { op: op(), turn: r.turn, ...a });

function room(n = 3, length = 'short') {
  const r = create('AB23C', { length });
  const ps = Array.from({ length: n }, (_, i) => ({ ...join(r, { name: 'Oyuncu' + i, avatar: i, image: img }) }));
  return { r, ps };
}

test('lobby: validation, duplicate names, first player leads, settings', () => {
  const r = create('AB23C');
  assert.throws(() => join(r, { name: '  ', image: img }), /name/);
  assert.equal(create('ZZ99Z').players.length, 0);
  const noPhoto = create('ZZ99Z');
  join(noPhoto, { name: 'Fotoğrafsız' });
  assert.equal(noPhoto.players[0].image, '', 'photo is optional');
  const a = join(r, { name: 'İrem', image: img });
  assert.throws(() => join(r, { name: 'irem', image: img }), /duplicate/);
  assert.equal(r.leader, a.id);
  const b = join(r, { name: 'Deniz', image: img });
  assert.throws(() => send(r, b.token, { type: 'start' }), /auth/);
  send(r, a.token, { type: 'settings', length: 'long' });
  assert.equal(r.length, 'long');
  send(r, r.host, { type: 'remove', id: a.id });
  assert.equal(r.leader, b.id);
  assert.throws(() => send(r, r.host, { type: 'start' }), /needPlayers/);
});

test('full game plays through every phase to the podium', () => {
  const { r, ps } = room(3);
  send(r, r.host, { type: 'start' });
  assert.equal(r.plan.length, 3 * 9 + 1);
  const seenPhases = new Set();
  let guard = 0;
  while (r.phase !== 'end' && guard++ < 200) {
    seenPhases.add(r.phase);
    const k = r.phase;
    if (['intro', 'reveal', 'standings'].includes(k)) { send(r, r.host, { type: 'next' }); continue; }
    for (const p of ps) {
      if (!r.players.length || r.phase !== k) break;
      const v = view(r, p.token);
      if (!v.needed.includes(p.id) || v.answered.includes(p.id)) continue;
      const value = {
        who: ps[0].id,
        guess: 1, rather: 0, picture: 2, truth: 0, scale: 5, author: ps[0].id,
        word: 'kelime ' + p.id.slice(0, 4), caption: 'altyazı ' + p.id.slice(0, 4), write: 'yazı ' + p.id.slice(0, 4),
        draw: img, sketch: img, selfie: img, mimic: img, final: img,
        vote: v.data.gallery?.find(g => !v.data.mine.includes(g.key))?.key
      }[k];
      send(r, p.token, { type: 'answer', value });
    }
  }
  for (const k of ['intro', 'who', 'guess', 'rather', 'truth', 'picture', 'vote', 'reveal', 'standings', 'final']) assert.ok(seenPhases.has(k), 'missing phase ' + k);
  assert.equal(r.phase, 'end');
  assert.ok(r.data.winners.length >= 1);
  assert.ok(r.data.awards.some(a => a.title === 'Masanın Yıldızı' && a.id === ps[0].id));
  send(r, ps[0].token, { type: 'again' });
  assert.equal(r.phase, 'lobby');
  assert.ok(r.players.every(p => p.score === 0 && p.jokers === 2));
});

test('who: consensus scoring with joker, guess: matching the focus player', () => {
  const { r, ps } = room(3);
  send(r, r.host, { type: 'start' });
  send(r, r.host, { type: 'next' }); // intro -> who
  assert.equal(r.phase, 'who');
  send(r, ps[0].token, { type: 'answer', value: ps[1].id, joker: true });
  send(r, ps[1].token, { type: 'answer', value: ps[1].id });
  send(r, ps[2].token, { type: 'answer', value: ps[0].id });
  assert.equal(r.phase, 'reveal');
  assert.deepEqual(r.data.points, { [ps[0].id]: 200, [ps[1].id]: 100, [ps[2].id]: 0 });
  assert.equal(r.players[0].jokers, 1);

  send(r, r.host, { type: 'next' });
  assert.equal(r.phase, 'guess');
  const focus = r.data.focus;
  const others = ps.filter(p => p.id !== focus);
  send(r, ps.find(p => p.id === focus).token, { type: 'answer', value: 2 });
  send(r, others[0].token, { type: 'answer', value: 2 });
  send(r, others[1].token, { type: 'answer', value: 0 });
  assert.equal(r.data.truth, 2);
  assert.equal(r.data.points[others[0].id], 200);
  assert.equal(r.data.points[focus], 50);
  assert.equal(r.data.points[others[1].id], undefined);
});

test('votes cannot pick your own entry and pay the author', () => {
  const { r, ps } = room(2, 'long');
  send(r, r.host, { type: 'start' });
  while (!['draw', 'sketch', 'selfie', 'mimic'].includes(r.phase)) send(r, r.host, { type: 'next' });
  const k = r.phase;
  for (const p of ps) send(r, p.token, { type: 'answer', value: img });
  assert.equal(r.phase, 'vote');
  const mine = view(r, ps[0].token).data.mine[0];
  assert.throws(() => send(r, ps[0].token, { type: 'answer', value: mine }), /own/);
  const other = r.data.gallery.find(g => g.key !== mine).key;
  send(r, ps[0].token, { type: 'answer', value: other });
  send(r, ps[1].token, { type: 'answer', value: mine });
  assert.equal(r.phase, 'reveal');
  assert.equal(r.data.points[ps[0].id], 100);
  assert.equal(r.data.points[ps[1].id], 100);
});

test('timers advance the game without input', () => {
  const { r } = room(2);
  send(r, r.host, { type: 'start' });
  assert.equal(r.phase, 'intro');
  assert.equal(tick(r, r.deadline - 1), false);
  assert.equal(tick(r, r.deadline), true);
  assert.equal(r.phase, 'who');
  tick(r, r.deadline);
  assert.equal(r.phase, 'reveal');
});

test('focus scale scoring, who-wrote-it queue, custom questions, english, relay mode', () => {
  const { r, ps } = room(3, 'long');
  send(r, r.host, { type: 'settings', lang: 'en', mode: 'classic' });
  send(r, ps[1].token, { type: 'custom', text: 'Who would adopt ten cats?' });
  assert.throws(() => send(r, ps[1].token, { type: 'custom', text: '   ' }), /invalid/);
  send(r, r.host, { type: 'start' });
  assert.equal(r.plan.length, 9 * 9 + 1);
  for (const k of ['draw', 'word', 'selfie', 'sketch', 'caption', 'mimic', 'write', 'rather', 'truth', 'picture', 'scale']) assert.ok(r.plan.some(s => s.k === k), 'long game has ' + k);
  assert.match(r.data.theme.blurb, /[a-z]/);

  while (r.phase !== 'scale') send(r, r.host, { type: 'next' });
  const focus = r.data.focus;
  const [a, b] = ps.filter(p => p.id !== focus);
  send(r, ps.find(p => p.id === focus).token, { type: 'answer', value: 7 });
  send(r, a.token, { type: 'answer', value: 7 });
  send(r, b.token, { type: 'answer', value: 9 });
  assert.equal(r.data.points[a.id], 300);
  assert.equal(r.data.points[b.id], 50);
  assert.equal(r.data.points[focus], 100);

  while (r.phase !== 'write') send(r, r.host, { type: 'next' });
  for (const p of ps) send(r, p.token, { type: 'answer', value: 'answer of ' + p.id });
  assert.equal(r.phase, 'author');
  const author = r.secret.author;
  assert.equal(view(r, ps.find(p => p.id === author).token).needed.includes(author), false);
  for (const p of ps.filter(p => p.id !== author)) send(r, p.token, { type: 'answer', value: author });
  assert.equal(r.phase, 'reveal');
  assert.equal(r.data.kind, 'author');
  send(r, r.host, { type: 'next' });
  assert.equal(r.phase, 'author', 'next queued answer');

  const relay = room(3);
  send(relay.r, relay.r.host, { type: 'settings', mode: 'relay' });
  send(relay.r, relay.r.host, { type: 'start' });
  assert.equal(relay.r.phase, 'final');
  assert.equal(relay.r.plan.filter(s => s.k === 'final').length, 4);
});

test('turkish genitive suffix follows vowel harmony', async () => {
  const { genitive } = await import('../server/game.mjs');
  assert.deepEqual(['Ayşe', 'Mert', 'Oğuz', 'Gül', 'Ali', 'Irmak', 'Umut', 'Deniz'].map(n => n + "'" + genitive(n)),
    ["Ayşe'nin", "Mert'in", "Oğuz'un", "Gül'ün", "Ali'nin", "Irmak'ın", "Umut'un", "Deniz'in"]);
});

test('content: languages line up, draw tasks target the focus player', async () => {
  const { bank } = await import('../server/content.mjs');
  const [tr, en] = [bank.tr, bank.en];
  assert.deepEqual(tr.themes.map(t => t.id), en.themes.map(t => t.id));
  for (const key of ['rather', 'picture', 'truth', 'scale', 'write', 'caption', 'mimic', 'finals']) assert.equal(tr[key].length, en[key].length, key);
  for (const L of [tr, en]) {
    for (const t of L.themes) {
      assert.ok(t.who.length >= 6, t.id + ' who');
      assert.ok(t.guess.every(q => q.o.length === 4 && q.q.includes('{name}')), t.id + ' guess');
      assert.ok(t.draw.every(d => d.includes('{name}')), t.id + ' draw must be about the focus player');
      assert.ok([t.word, t.draw, t.selfie].every(list => list.length >= 2), t.id + ' creative');
    }
    // only the genitive suffix may follow {name} directly in Turkish
    if (L === tr) for (const s of JSON.stringify(tr).match(/\{name\}'[^\s,.!?"]+/g) || []) assert.equal(s, "{name}'ın");
  }
});

test('a drawing is linked to the photo it was drawn on', () => {
  const r = create('AB23C', { length: 'long' });
  const photos = ['m_' + crypto.randomUUID(), 'm_' + crypto.randomUUID()];
  const ps = photos.map((image, i) => join(r, { name: 'P' + i, image }));
  send(r, r.host, { type: 'start' });
  assert.equal(photoUnder(r, ps[0].id), '', 'nothing is drawn on in the intro');
  // A long game cycles through every creative round, so "draw" always comes up.
  while (r.phase !== 'draw' && r.phase !== 'end') send(r, r.host, { type: 'next' });
  assert.equal(r.phase, 'draw');
  assert.equal(photoUnder(r, ps[1].id), r.players.find(p => p.id === r.data.focus).image);
});
