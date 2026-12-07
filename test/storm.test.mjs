import test from 'node:test';
import assert from 'node:assert/strict';
import { create, join, act, tick, view, deck, flipDeck, canPlay } from '../server/storm.mjs';

const op = () => crypto.randomUUID();
const send = (r, token, a, now) => act(r, token, { op: op(), ...a }, now);
const C = (c, v, id = 'x' + Math.random()) => ({ id, c, v });

function table(n = 3, rules = {}) {
  const r = create('ST0RM');
  const ps = Array.from({ length: n }, (_, i) => join(r, { name: 'P' + i }));
  send(r, r.host, { type: 'rules', flip: false, ...rules }); // the one-faced classic deck unless a test asks for the flip
  send(r, r.host, { type: 'start' });
  return { r, ps, P: i => r.players[i] };
}
// put known cards in hands and on the pile
function set(r, hands, topCard, color = topCard.c) {
  hands.forEach((h, i) => { r.players[i].hand = h; r.players[i].safe = false; });
  r.pile = [topCard];
  r.color = color;
  r.cur = 0; r.dir = 1; r.pending = 0; r.drawn = null; r.exposed = null;
}
const F = (a, b, id = 'f' + Math.random()) => ({ id, a, b }); // a two-faced card: light face, dark face

test('deck: 108 cards, 25 per colour, 8 wild', () => {
  const d = deck();
  assert.equal(d.length, 108);
  for (let c = 0; c < 4; c++) assert.equal(d.filter(x => x.c === c).length, 25);
  assert.equal(d.filter(x => x.c === null).length, 8);
  assert.equal(new Set(d.map(x => x.id)).size, 108);
});

test('deal: seven each, a number card starts, others never see your hand', () => {
  const { r, ps } = table(3);
  assert.equal(r.phase, 'play');
  assert.ok(r.players.every(p => p.hand.length === 7));
  assert.match(r.pile[0].v, /^\d$/);
  const v = view(r, ps[1].token);
  assert.equal(v.hand.length, 7);
  assert.ok(!JSON.stringify(v.players).includes(r.players[0].hand[0].id));
  assert.ok(!JSON.stringify(view(r, r.host)).includes(r.players[0].hand[0].id), 'the TV sees counts only');
});

test('matching colour or symbol; the +4 only without the table colour; not your turn is refused', () => {
  const { r, ps, P } = table(3);
  set(r, [[C(0, '5', 'a'), C(1, '3', 'b'), C(null, 'w4', 'c')], [C(2, '9')], [C(3, '1')]], C(0, '3'));
  assert.ok(canPlay(r, P(0), P(0).hand[0]) && canPlay(r, P(0), P(0).hand[1]));
  assert.ok(!canPlay(r, P(0), P(0).hand[2]), '+4 blocked while holding the colour');
  assert.throws(() => send(r, ps[1].token, { type: 'play', card: P(1).hand[0].id }), /notYourTurn/);
  send(r, ps[0].token, { type: 'play', card: 'b' });
  assert.equal(r.color, 1);
  assert.equal(r.cur, 1);
});

test('wild needs a colour; +2 hits the next player and skips them', () => {
  const { r, ps, P } = table(3);
  set(r, [[C(null, 'wild', 'w'), C(0, 'd2', 'd'), C(0, '1')], [C(2, '9')], [C(3, '1')]], C(0, '3'));
  assert.throws(() => send(r, ps[0].token, { type: 'play', card: 'w' }), /color/);
  send(r, ps[0].token, { type: 'play', card: 'd' });
  assert.equal(P(1).hand.length, 3);
  assert.equal(r.cur, 2);
});

test('two players: reverse and stop both give another turn', () => {
  const { r, ps } = table(2);
  set(r, [[C(0, 'rev', 'r'), C(0, 'skip', 's'), C(0, '1')], [C(2, '9')]], C(0, '3'));
  send(r, ps[0].token, { type: 'play', card: 'r' });
  assert.equal(r.cur, 0);
  send(r, ps[0].token, { type: 'play', card: 's' });
  assert.equal(r.cur, 0);
});

test('draw: a fitting card may be played at once, otherwise pass', () => {
  const { r, ps, P } = table(2);
  set(r, [[C(2, '9')], [C(2, '1')]], C(0, '3'));
  r.deck.push(C(0, '7', 'fit'));
  send(r, ps[0].token, { type: 'draw' });
  assert.equal(view(r, ps[0].token).drawn, 'fit');
  assert.deepEqual(view(r, ps[0].token).playable, ['fit']);
  send(r, ps[0].token, { type: 'pass' });
  assert.equal(r.cur, 1);
  assert.equal(P(0).hand.length, 2);
});

test('stacking rule: +2 on +2 adds up, the one who cannot answer draws it all', () => {
  const { r, ps, P } = table(3, { stack: true });
  set(r, [[C(0, 'd2', 'a'), C(0, '1')], [C(1, 'd2', 'b'), C(1, '1')], [C(3, '1')]], C(0, '3'));
  send(r, ps[0].token, { type: 'play', card: 'a' });
  send(r, ps[1].token, { type: 'play', card: 'b' });
  assert.equal(r.pending, 4);
  send(r, ps[2].token, { type: 'draw' });
  assert.equal(P(2).hand.length, 5);
  assert.equal(r.pending, 0);
  assert.equal(r.cur, 0);
});

test('last card: forget to call and anyone can catch you for two cards; calling in time is safe', () => {
  const { r, ps, P } = table(3);
  set(r, [[C(0, '1', 'a'), C(0, '2')], [C(0, '4', 'b'), C(0, '6')], [C(3, '1')]], C(0, '3'));
  send(r, ps[0].token, { type: 'play', card: 'a' });
  assert.equal(r.exposed, P(0).id);
  send(r, ps[2].token, { type: 'catch' });
  assert.equal(P(0).hand.length, 3);
  send(r, ps[1].token, { type: 'last' });
  send(r, ps[1].token, { type: 'play', card: 'b' });
  assert.equal(r.exposed, null);
  assert.equal(send(r, ps[2].token, { type: 'catch' }), false, 'a catch with nobody to catch does nothing');
  assert.equal(P(1).hand.length, 1);
});

test('7-0 rule: a 7 swaps hands with a chosen player, a 0 passes every hand along', () => {
  const { r, ps, P } = table(3, { sevenZero: true });
  set(r, [[C(0, '7', 'a'), C(0, '0', 'z'), C(1, '1')], [C(0, '4'), C(0, '5'), C(0, '6'), C(0, '8')], [C(3, '1')]], C(0, '3'));
  send(r, ps[0].token, { type: 'play', card: 'a', with: P(2).id });
  assert.equal(P(0).hand.length, 1);
  assert.equal(P(2).hand.length, 2);
  const before = r.players.map(p => p.hand.length);
  r.cur = 2;
  r.players[2].hand.push(C(0, '0', 'z2'));
  send(r, ps[2].token, { type: 'play', card: 'z2' });
  const after = r.players.map(p => p.hand.length);
  assert.deepEqual(after, [before[2], before[0], before[1]]);
});

test('jump-in rule: the very same card can be thrown in out of turn', () => {
  const { r, ps } = table(3, { jumpIn: true });
  set(r, [[C(1, '1')], [C(2, '2')], [C(0, '3', 'same'), C(3, '3')]], C(0, '3'));
  send(r, ps[2].token, { type: 'play', card: 'same' });
  assert.equal(r.cur, 0, 'play goes on after the one who jumped in');
});

test('a table of bots plays a whole game to the end on its own; points go to the winner', () => {
  const r = create('B0TS1');
  join(r, { name: 'Ben' }); // the human who never touches the phone: the clock plays for them
  for (let i = 0; i < 3; i++) send(r, r.host, { type: 'bot' });
  send(r, r.host, { type: 'rules', target: 200, stack: true, sevenZero: true });
  send(r, r.host, { type: 'start' });
  let now = Date.now();
  for (let i = 0; i < 20000 && r.phase !== 'end'; i++) { now += 3000; tick(r, now); }
  assert.equal(r.phase, 'end');
  const w = r.players.find(p => p.id === r.result.winner);
  assert.ok(w.score >= 200);
  const cards = r.players.reduce((s, p) => s + p.hand.length, 0) + r.deck.length + r.pile.length;
  assert.equal(cards, 112, 'no card lost or doubled (the two-faced deck)');
});

test('flip deck: 112 cards, both faces complete, light and dark colours apart', () => {
  const d = flipDeck();
  assert.equal(d.length, 112);
  for (const s of ['a', 'b']) {
    const off = s === 'a' ? 0 : 4;
    for (let c = 0; c < 4; c++) assert.equal(d.filter(x => x[s].c === c + off).length, 26, s + c);
    assert.equal(d.filter(x => x[s].c === null).length, 8);
  }
  assert.equal(d.filter(x => x.a.v === 'flip').length, 8);
  assert.equal(d.filter(x => x.b.v === 'skipAll').length, 8);
});

test('a flip card turns the table over: dark faces count, others see your light faces on the TV', () => {
  const { r, ps, P } = table(3, { flip: true });
  set(r, [[F({ c: 0, v: 'flip' }, { c: 5, v: '3' }, 'fl'), F({ c: 2, v: '4' }, { c: 6, v: '8' }, 'x')], [F({ c: 1, v: '1' }, { c: 4, v: 'd5' })], [F({ c: 3, v: '1' }, { c: 7, v: '1' })]], F({ c: 0, v: '5' }, { c: 4, v: '2' }), 0);
  send(r, ps[0].token, { type: 'play', card: 'fl' });
  assert.equal(r.side, 'b');
  assert.equal(r.color, 5, 'the flip card shows its dark face now');
  assert.deepEqual(view(r, ps[0].token).hand.map(c => c.v), ['8']);
  assert.deepEqual(view(r, r.host).players[0].backs, [{ c: 2, v: '4' }], 'the TV shows the light backs');
  assert.equal(view(r, ps[0].token).players[0].backs, null, 'phones do not get the backs');
  assert.throws(() => send(r, ps[1].token, { type: 'play', card: P(1).hand[0].id }), /cantPlay/);
});

test('dark side: +5 stacks, skip-everyone plays again, wild draw-colour digs for the colour', () => {
  const { r, ps, P } = table(3, { flip: true, stack: true });
  r.side = 'b';
  set(r, [[F({ c: 0, v: '1' }, { c: 4, v: 'd5' }, 'a'), F({ c: 0, v: '2' }, { c: 5, v: 'skipAll' }, 's'), F({ c: 0, v: '3' }, { c: null, v: 'wdc' }, 'w'), F({ c: 0, v: '4' }, { c: 4, v: '1' })],
    [F({ c: 1, v: '1' }, { c: 5, v: 'd5' }, 'b'), F({ c: 1, v: '2' }, { c: 5, v: '2' })], [F({ c: 3, v: '1' }, { c: 7, v: '1' })]], F({ c: 0, v: '5' }, { c: 4, v: '2' }), 4);
  send(r, ps[0].token, { type: 'play', card: 'a' });
  send(r, ps[1].token, { type: 'play', card: 'b' });
  assert.equal(r.pending, 10);
  send(r, ps[2].token, { type: 'draw' });
  assert.equal(P(2).hand.length, 11);
  send(r, ps[0].token, { type: 'play', card: 's' });
  assert.equal(r.cur, 0, 'everyone skipped');
  assert.throws(() => send(r, ps[0].token, { type: 'play', card: 'w', color: 1 }), /color/, 'light colours are off on the dark side');
  r.deck.push(F({ c: 0, v: '9' }, { c: 6, v: '9' }), F({ c: 0, v: '8' }, { c: 7, v: '8' }));
  send(r, ps[0].token, { type: 'play', card: 'w', color: 6 });
  assert.equal(P(1).hand.length, 3, 'drew until the tangerine card came');
  assert.equal(r.cur, 2);
});

test('the card game speaks every interface language, with the same keys as Turkish', async () => {
  const { readFile } = await import('node:fs/promises');
  const vm = await import('node:vm');
  const ctx = { document: {}, navigator: {} };
  ctx.globalThis = ctx;
  vm.runInNewContext(await readFile(new URL('../public/storm.js', import.meta.url), 'utf8'), ctx);
  const tr = ctx.MasaStorm.text('tr');
  const keys = o => Object.keys(o).sort().join();
  for (const l of ['en', 'de', 'es', 'fr', 'ar']) {
    const x = ctx.MasaStorm.text(l);
    if (l !== 'en') assert.notEqual(x.name, ctx.MasaStorm.text('en').name, l + ' has its own text, not the English fallback');
    assert.equal(keys(x), keys(tr), l);
    assert.equal(keys(x.rule), keys(tr.rule), l + ' rules');
    assert.equal(x.colors.length, 8);
  }
});

test('every penalty card hits the next player for its full count and skips them (no stacking)', () => {
  const cases = [['a', { c: 0, v: 'd1' }, 1], ['a', { c: null, v: 'w2' }, 2], ['b', { c: 4, v: 'd5' }, 5]];
  for (const [side, f, n] of cases) {
    const { r, ps, P } = table(3, { flip: true });
    r.side = side;
    const off = side === 'b' ? 4 : 0, other = side === 'a' ? 'b' : 'a';
    const mk = (fc, id) => side === 'a' ? F(fc, { c: 4, v: '1' }, id) : F({ c: 0, v: '1' }, fc, id);
    set(r, [[mk(f, 'p'), mk({ c: off + 1, v: '2' })], [mk({ c: off + 2, v: '3' })], [mk({ c: off + 3, v: '4' })]], mk({ c: off, v: '5' }), off);
    if (f.c === null) P(0).hand[1] = mk({ c: off + 1, v: '2' }); // wild penalties only without the table's colour
    send(r, ps[0].token, { type: 'play', card: 'p', color: off + 2 });
    assert.equal(P(1).hand.length, 1 + n, f.v + ' gives ' + n);
    assert.equal(r.cur, 2, f.v + ' skips the one who drew');
    assert.deepEqual(r.last.hit, { id: P(1).id, n }, f.v + ' tells the table who was hit');
    assert.equal(r.last.by, P(0).id);
    void other;
  }
});

test('wild penalties need a hand without the table colour', () => {
  const { r, ps, P } = table(3, { flip: true });
  set(r, [[F({ c: null, v: 'w2' }, { c: 4, v: '1' }, 'w'), F({ c: 0, v: '9' }, { c: 4, v: '1' })], [F({ c: 1, v: '1' }, { c: 4, v: '1' })], [F({ c: 1, v: '1' }, { c: 4, v: '1' })]], F({ c: 0, v: '5' }, { c: 4, v: '2' }), 0);
  assert.throws(() => send(r, ps[0].token, { type: 'play', card: 'w', color: 1 }), /cantPlay/);
  P(0).hand[1] = F({ c: 2, v: '9' }, { c: 4, v: '1' });
  send(r, ps[0].token, { type: 'play', card: 'w', color: 1 });
  assert.equal(P(1).hand.length, 3);
});

test('skip, reverse and skip-everyone move the turn the right way', () => {
  const { r, ps } = table(4, { flip: true });
  set(r, [[F({ c: 0, v: 'skip' }, { c: 4, v: '1' }, 's'), F({ c: 0, v: '1' }, { c: 4, v: '1' })], [F({ c: 0, v: '2' }, { c: 4, v: '1' })], [F({ c: 0, v: 'rev' }, { c: 4, v: '1' }, 'r'), F({ c: 0, v: '1' }, { c: 4, v: '1' })], [F({ c: 0, v: '3' }, { c: 4, v: '1' })]], F({ c: 0, v: '5' }, { c: 4, v: '2' }), 0);
  send(r, ps[0].token, { type: 'play', card: 's' });
  assert.equal(r.cur, 2);
  send(r, ps[2].token, { type: 'play', card: 'r' });
  assert.equal(r.cur, 1, 'reversed: back to the one before');
});
