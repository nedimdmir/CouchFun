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
        guess: 1, label: 2, rather: 0, picture: 2, truth: 0, scale: 5, author: ps[0].id,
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
  assert.throws(() => send(r, ps[1].token, { type: 'custom', text: '   ' }), /emptyQuestion/);
  send(r, r.host, { type: 'start' });
  assert.equal(r.plan.length, 9 * 9 + 1);
  for (const k of ['draw', 'selfie', 'label', 'rather', 'truth', 'picture', 'scale']) assert.ok(r.plan.some(s => s.k === k), 'long game has ' + k);
  assert.equal(new Set(r.plan.map(s => s.k).filter(k => ['word', 'sketch', 'caption', 'mimic', 'write'].includes(k))).size, 3, 'three different other creative games');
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

  // Only three of the five other creative games fit in a long game; make the next one "write" for this check.
  const nextCreative = r.plan.findIndex((s, i) => i > r.step && i % 9 === 5);
  r.plan[nextCreative] = { ...r.plan[nextCreative], k: 'write' };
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

test('cards: every language complete, options line up, ids unique, emoji safe for TVs', async () => {
  const { CARDS, THEMES, MIMIC } = await import('../server/cards.mjs');
  const { LANGS } = await import('../server/game.mjs');
  assert.equal(new Set(CARDS.map(c => c.id)).size, CARDS.length, 'unique ids');
  const options = { guess: 4, label: 6, picture: 6, rather: 2 };
  const needsName = ['guess', 'label', 'picture', 'truth', 'scale', 'draw', 'word', 'sketch'];
  for (const c of CARDS) {
    assert.ok(c.theme === null || THEMES.some(t => t.id === c.theme), c.id + ' theme');
    for (const l of LANGS) {
      const t = c.text[l];
      assert.ok(t && (typeof t === 'string' ? t.trim() : t.every(x => x.trim())), c.id + ' has ' + l);
      if (options[c.kind]) assert.equal(t.length - (c.kind === 'rather' ? 0 : 1), options[c.kind], c.id + ' ' + l + ' options');
      const q = Array.isArray(t) ? t[0] : t;
      if (needsName.includes(c.kind)) assert.ok(q.includes('{name}'), c.id + ' ' + l + ' is about the star');
    }
    if (c.kind === 'label') assert.ok(['crowd', 'focus'].includes(c.mode), c.id + ' mode');
    // In Turkish the only suffix allowed right after {name} is the genitive the game inflects.
    for (const m of JSON.stringify(c.text.tr).match(/\{name\}'[^\s,.!?"]+/g) || []) assert.equal(m, "{name}'ın", c.id);
    // Emoji 12+ (U+1FA70-1FAFF) may not render on older TV browsers.
    assert.ok(!/[\u{1FA70}-\u{1FAFF}]/u.test(JSON.stringify(c.text)), c.id + ' emoji');
  }
  for (const t of THEMES) {
    const n = kind => CARDS.filter(c => c.theme === t.id && c.kind === kind).length;
    assert.ok(n('who') >= 6 && n('guess') >= 3 && n('draw') >= 2 && n('selfie') >= 2 && n('word') >= 2, t.id + ' has enough cards');
  }
  const count = kind => CARDS.filter(c => c.kind === kind).length;
  assert.ok(count('label') >= 20 && count('draw') >= 30 && count('selfie') >= 30 && CARDS.length >= 480, 'card bank size');
  assert.ok(MIMIC.length >= 12);
});

test('drawing and selfie rounds come up most and together; cards do not repeat in a room', () => {
  for (const [length, rounds] of [['short', 3], ['normal', 6], ['long', 9]]) {
    const { r } = room(3, length);
    send(r, r.host, { type: 'start' });
    const creative = r.plan.filter((s, i) => i % 9 === 5).map(s => s.k);
    assert.equal(creative.length, rounds);
    assert.ok(creative.includes('draw') && creative.includes('selfie'), length + ' has both photo games');
    assert.ok(creative.filter(k => k === 'draw' || k === 'selfie').length >= Math.ceil(rounds * 2 / 3), length + ' mostly photo games');
  }
  const { r } = room(3, 'long');
  send(r, r.host, { type: 'start' });
  const prompts = [];
  while (r.phase !== 'end') {
    if (r.phase === 'who') prompts.push(r.data.prompt);
    send(r, r.host, { type: 'next' });
  }
  assert.equal(new Set(prompts).size, prompts.length, 'no "who" card twice in one game');
});

test('label cards score as consensus or as a guess about the star', () => {
  const { r, ps } = room(3, 'long');
  send(r, r.host, { type: 'start' });
  while (r.phase !== 'label') send(r, r.host, { type: 'next' });
  r.data.mode = 'focus';
  const focus = r.data.focus;
  const [a, b] = ps.filter(p => p.id !== focus);
  send(r, ps.find(p => p.id === focus).token, { type: 'answer', value: 3 });
  send(r, a.token, { type: 'answer', value: 3 });
  send(r, b.token, { type: 'answer', value: 1 });
  assert.deepEqual([r.data.points[a.id], r.data.points[b.id] || 0, r.data.points[focus]], [200, 0, 50]);
  while (r.phase !== 'label') send(r, r.host, { type: 'next' });
  r.data.mode = 'crowd';
  for (const [p, v] of [[ps[0], 2], [ps[1], 2], [ps[2], 5]]) send(r, p.token, { type: 'answer', value: v });
  assert.deepEqual(ps.map(p => r.data.points[p.id] || 0), [100, 100, 0]);
});

test('a player without a camera can skip a selfie round', () => {
  const { r, ps } = room(3, 'long');
  send(r, r.host, { type: 'start' });
  while (r.phase !== 'selfie') send(r, r.host, { type: 'next' });
  send(r, ps[0].token, { type: 'answer', skip: true });
  assert.equal(view(r, ps[0].token).mine.value, null);
  send(r, ps[1].token, { type: 'answer', value: img });
  send(r, ps[2].token, { type: 'answer', value: img });
  assert.equal(r.phase, 'vote');
  assert.equal(r.data.gallery.length, 2, 'only the two real selfies are voted on');
  assert.throws(() => { const q = room(2); send(q.r, q.r.host, { type: 'start' }); send(q.r, q.ps[0].token, { type: 'answer', skip: true }); }, /invalid|stale/);
});

test('players add their own questions any time; they wait for a later round and leave with their author', () => {
  const { r, ps } = room(3, 'long');
  send(r, ps[0].token, { type: 'custom', text: 'Kim en çok kahve içer?' });
  send(r, ps[1].token, { type: 'custom', text: 'Tatilde en çok ne yapar?', options: ['Uyur', 'Gezer', 'Yer'] });
  assert.throws(() => send(r, ps[1].token, { type: 'custom', text: 'x'.repeat(121) }), /tooLong/);
  assert.throws(() => send(r, ps[1].token, { type: 'custom', text: 'Hangisi?', options: ['Aynı', 'aynı'] }), /badOptions/);
  assert.throws(() => send(r, ps[1].token, { type: 'custom', text: 'Hangisi?', options: ['Tek'] }), /badOptions/);
  assert.throws(() => send(r, ps[1].token, { type: 'custom', text: 'Bu kim?', value: 'data:image/png;base64,AAAA' }), /invalidMedia/);
  send(r, ps[2].token, { type: 'custom', text: 'Bu çizim kimi anlatıyor?', value: img, base: ps[0].id });
  assert.equal(view(r, ps[1].token).myCustom[0].options.length, 3);
  send(r, r.host, { type: 'start' });
  // Added mid-game, with an old turn number: still accepted, and the card on screen stays the same.
  const before = JSON.stringify(r.data);
  act(r, ps[2].token, { op: 'late', turn: r.turn - 1, type: 'custom', text: 'Kim en geç uyur?' });
  assert.equal(JSON.stringify(r.data), before);
  assert.equal(r.custom.length, 4);
  const seen = { who: new Set(), label: new Set() };
  let guard = 0;
  while (r.phase !== 'end' && guard++ < 400) {
    if (r.phase === 'who' || r.phase === 'label') seen[r.phase].add(r.data.prompt);
    send(r, r.host, { type: 'next' });
  }
  const used = r.used.custom || [];
  assert.ok(used.length >= 1, 'some own questions were played');
  for (const c of r.custom.filter(c => used.includes(c.id))) assert.ok(seen[c.options ? 'label' : 'who'].has(c.text), c.text + ' played in the right round');
  send(r, ps[0].token, { type: 'again' });
  send(r, r.host, { type: 'remove', id: ps[0].id });
  assert.deepEqual(r.custom.map(c => c.by).sort(), [ps[1].id, ps[2].id].sort().slice(0, r.custom.length).sort());
  assert.ok(!r.custom.some(c => c.base === ps[0].id), 'drawing on the removed player\'s photo is gone');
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
