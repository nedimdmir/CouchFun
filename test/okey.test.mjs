import test from 'node:test';
import assert from 'node:assert/strict';
import { create, join, act, tick, view, makeDeck, isOkey, validRun, validSet, bestMelds, canFinishClassic } from '../server/okey.mjs';

const op = () => crypto.randomUUID();
const send = (r, token, a, now) => act(r, token, { op: op(), ...a }, now);
const T = (c, n, id = 't' + Math.random()) => ({ id, c, n, fake: false });
const FAKE = (id = 'f' + Math.random()) => ({ id, c: 4, n: 0, fake: true });

test('deck: 106 tiles, 2 copies per color/number, 2 false jokers', () => {
  const d = makeDeck();
  assert.equal(d.length, 106);
  for (let c = 0; c < 4; c++) {
    for (let n = 1; n <= 13; n++) {
      assert.equal(d.filter(x => !x.fake && x.c === c && x.n === n).length, 2);
    }
  }
  assert.equal(d.filter(x => x.fake).length, 2);
  assert.equal(new Set(d.map(x => x.id)).size, 106);
});

test('deal counts and indicator -> okey relation for 101 and classic', () => {
  for (const variant of ['101', 'classic']) {
    const r = create('OKY11');
    const p1 = join(r, { name: 'Ada' });
    const p2 = join(r, { name: 'Bora' });
    send(r, r.host, { type: 'rules', variant, rounds: 3 });
    send(r, r.host, { type: 'start' });
    assert.equal(r.phase, 'play');
    assert.equal(r.step, 'play');
    const expectedStarter = variant === '101' ? 22 : 15;
    assert.equal(view(r, p1.token).hand.length, expectedStarter);
    assert.equal(view(r, p2.token).hand.length, expectedStarter - 1);
    assert.equal(r.okey.c, r.indicator.c);
    assert.equal(r.okey.n, r.indicator.n === 13 ? 1 : r.indicator.n + 1);
    // Secret hands never leak to host or other players
    assert.equal(view(r, r.host).hand.length, 0);
  }
});

test('runs, sets, false jokers, and wrap rule (classic vs 101)', () => {
  const okey = { c: 0, n: 5 }; // red 5 is wild
  assert.ok(isOkey(T(0, 5), okey));
  assert.ok(!isOkey(FAKE(), okey));

  // Classic allows 12-13-1 wrap; 101 disallows wrap
  const wrapTiles = [T(2, 12), T(2, 13), T(2, 1)];
  assert.ok(validRun(wrapTiles, okey, true));
  assert.equal(validRun(wrapTiles, okey, false), null);

  // Set needs 3-4 distinct colors of same number, wild fills missing color
  assert.ok(validSet([T(1, 10), T(2, 10), T(0, 5)], okey));
  assert.equal(validSet([T(1, 10), T(1, 10), T(2, 10)], okey), null);

  // False joker acts ONLY as exact okey tile (red 5), never as arbitrary wild
  assert.ok(validRun([T(0, 4), FAKE(), T(0, 6)], okey, false));
  assert.equal(validRun([T(2, 7), FAKE(), T(2, 9)], okey, false), null);
});

test('101 okey: open >= 101, side discard guard, layoff, and finish scoring', () => {
  const r = create('OKEY1');
  const p1 = join(r, { name: 'Ada' });
  const p2 = join(r, { name: 'Bora' });
  send(r, r.host, { type: 'rules', variant: '101', rounds: 1 });
  send(r, r.host, { type: 'start' });

  r.okey = { c: 0, n: 1 };
  // Give Ada 104 points of melds (9-10-11-12-13 gold = 55; 12-12-12 = 36; 4-5-6 blue = 15 => 106) + extra tile to discard
  r.players[0].hand = [
    T(1, 9, 'a1'), T(1, 10, 'a2'), T(1, 11, 'a3'), T(1, 12, 'a4'), T(1, 13, 'a5'),
    T(0, 12, 'b1'), T(2, 12, 'b2'), T(3, 12, 'b3'),
    T(2, 4, 'c1'), T(2, 5, 'c2'), T(2, 6, 'c3'),
    T(0, 2, 'd1')
  ];
  r.players[1].hand = [T(3, 12, 'x1'), T(2, 13, 'x2')];
  r.cur = 0; r.step = 'play';

  // Open runs -> >= 101 passes
  send(r, p1.token, { type: 'open', mode: 'runs' });
  assert.equal(r.players[0].opened, true);
  assert.equal(r.tableMelds.length, 3);
  assert.equal(r.players[0].hand.length, 1);

  // Ada still has d1 -> discards d1 -> hand empty -> Ada wins!
  send(r, p1.token, { type: 'discard', tile: 'd1' });
  assert.equal(r.phase, 'end');
  assert.equal(r.result.winner, r.players[0].id);
  assert.equal(r.players[0].score, -101);
  assert.equal(r.players[1].score, 202); // Bora hadn't opened
});

test('101 okey: side draw requires able to open when unopened, layoff extends table meld', () => {
  const r = create('OKEY2');
  const p1 = join(r, { name: 'Ada' });
  const p2 = join(r, { name: 'Bora' });
  send(r, r.host, { type: 'rules', variant: '101', rounds: 3 });
  send(r, r.host, { type: 'start' });
  r.okey = { c: 0, n: 1 };
  r.players[0].hand = [T(1, 2, 'h1'), T(3, 7, 'h2')];
  r.players[1].discards = [T(2, 5, 'side1')];
  r.cur = 0; r.step = 'draw';
  assert.throws(() => send(r, p1.token, { type: 'draw', from: 'side' }), /cantTakeSide/);

  // Once opened, p1 can lay off matching tile onto table meld
  r.players[0].opened = true;
  r.players[0].hand = [T(1, 12, 'lay1'), T(3, 9, 'keep1')];
  r.tableMelds = [{ id: 'm1', owner: r.players[0].id, kind: 'run', tiles: [T(1, 9, 'm9'), T(1, 10, 'm10'), T(1, 11, 'm11')] }];
  r.step = 'play';
  send(r, p1.token, { type: 'layoff', tile: 'lay1', meld: 0 });
  assert.equal(r.tableMelds[0].tiles.length, 4);
  assert.equal(r.last.tile.id, 'lay1', 'the TV flies this tile');
  assert.equal(r.last.meld, 0, 'onto this meld');
  assert.equal(r.players[0].hand.length, 1);
});

test('classic okey: exact 14-tile solver finishes round cleanly', () => {
  const r = create('OKEY3');
  const p1 = join(r, { name: 'Ada' });
  join(r, { name: 'Bora' });
  send(r, r.host, { type: 'rules', variant: 'classic', rounds: 3 });
  send(r, r.host, { type: 'start' });
  r.okey = { c: 0, n: 5 };
  r.players[0].hand = [
    T(1, 1, 'r1'), T(1, 2, 'r2'), T(1, 3, 'r3'),
    T(2, 12, 'w1'), T(2, 13, 'w2'), T(2, 1, 'w3'), // 12-13-1 wrap valid in classic
    T(0, 8, 's1'), T(1, 8, 's2'), T(2, 8, 's3'), T(3, 8, 's4'),
    T(3, 4, 'k1'), T(3, 5, 'k2'), T(3, 6, 'k3'), T(0, 5, 'wild1'), // red 5 wild fills k4 (black 7)
    T(1, 9, 'fin')
  ];
  r.cur = 0; r.step = 'play';
  assert.equal(view(r, p1.token).canFinish, true);
  send(r, p1.token, { type: 'finish', tile: 'fin' });
  assert.equal(r.phase, 'round');
  assert.equal(r.players[0].score, 2);
});

test('gifts and chat actions work any time and stay capped', () => {
  const r = create('OKEY4');
  const p1 = join(r, { name: 'Ada' });
  const p2 = join(r, { name: 'Bora' });
  send(r, r.host, { type: 'start' });
  send(r, p1.token, { type: 'gift', to: r.players[1].id, item: 'tea' });
  send(r, p2.token, { type: 'chat', text: '  Çaylar geldi!  ' });
  const v = view(r, r.host);
  assert.equal(v.gifts.length, 1);
  assert.equal(v.gifts[0].item, 'tea');
  assert.equal(v.chat.length, 1);
  assert.equal(v.chat[0].text, 'Çaylar geldi!');
});

test('bots play full okey round to completion', () => {
  for (const variant of ['classic', '101']) {
    const r = create('OKBOT');
    for (let i = 0; i < 4; i++) send(r, r.host, { type: 'bot' });
    send(r, r.host, { type: 'rules', variant, rounds: 1 });
    send(r, r.host, { type: 'start' });
    let now = Date.now(), guard = 0;
    while (r.phase === 'play' && guard++ < 600) {
      now += 2000;
      tick(r, now);
    }
    assert.equal(r.phase, 'end', `${variant} bots should finish 1-round game`);
  }
});

test('okey UI speaks all 6 languages with identical keys', async () => {
  await import('../public/okey.js');
  const { LANGS } = await import('../server/game.mjs');
  const keys = o => Object.entries(o).flatMap(([k, v]) => v && typeof v === 'object' && !Array.isArray(v) ? keys(v).map(x => k + '.' + x) : [k]).sort();
  const want = keys(globalThis.MasaOkey.text('tr'));
  for (const l of LANGS) assert.deepEqual(keys(globalThis.MasaOkey.text(l)), want, l);
});

test('101 okey: additional melds after opening, mustOpen after side draw, okey swap, and pair penalty', () => {
  const r = create('OK101R');
  const p1 = join(r, { name: 'Ada' });
  const p2 = join(r, { name: 'Bora' });
  send(r, r.host, { type: 'rules', variant: '101', rounds: 1 });
  send(r, r.host, { type: 'start' });
  r.okey = { c: 0, n: 5 }; // red 5 is wild okey

  // Side draw forces opening before discarding
  r.players[0].hand = [
    T(1, 9, 'a1'), T(1, 10, 'a2'), T(1, 11, 'a3'), T(1, 12, 'a4'),
    T(0, 12, 'b1'), T(2, 12, 'b2'), T(3, 12, 'b3'),
    T(2, 4, 'c1'), T(2, 5, 'c2'), T(2, 6, 'c3'),
    T(0, 2, 'd1')
  ];
  r.players[1].discards = [T(1, 13, 'side13')];
  r.cur = 0; r.step = 'draw';
  send(r, p1.token, { type: 'draw', from: 'side' });
  assert.equal(r.mustOpen, true);
  assert.throws(() => send(r, p1.token, { type: 'discard', tile: 'd1' }), /mustOpen/);

  // Open initial 106 pts -> clears mustOpen; later turn allows additional smaller meld (<101)
  send(r, p1.token, { type: 'open', mode: 'runs' });
  assert.equal(r.mustOpen, false);
  r.players[0].hand.push(T(3, 3, 'e1'), T(3, 4, 'e2'), T(3, 5, 'e3'));
  assert.ok(view(r, p1.token).canOpenRuns > 0);
  send(r, p1.token, { type: 'open', mode: 'runs' });
  assert.equal(r.tableMelds.length, 4);

  // Wildcard swap ("okey alma") returns wild okey to hand
  r.tableMelds.push({
    id: 'w1', owner: r.players[1].id, kind: 'run',
    tiles: [T(2, 7, 'w7'), { ...T(0, 5, 'wild5'), ec: 2, en: 8, wildAs: { c: 2, n: 8 } }, T(2, 9, 'w9')]
  });
  r.players[0].hand.push(T(2, 8, 'real8'));
  const mIdx = r.tableMelds.length - 1;
  send(r, p1.token, { type: 'layoff', tile: 'real8', meld: mIdx });
  assert.ok(r.players[0].hand.some(x => x.id === 'wild5'));
  assert.equal(r.tableMelds[mIdx].tiles.find(x => x.en === 8).id, 'real8');

  // Pair opener pays 2x leftover penalty on loss
  r.players[0].hand = [T(0, 2, 'd1')];
  r.players[1].opened = true;
  r.players[1].openedPairs = true;
  r.players[1].hand = [T(3, 10, 'p10')]; // 10 * 2 (own pairs) = 20
  send(r, p1.token, { type: 'discard', tile: 'd1' });
  assert.equal(r.phase, 'end');
  assert.equal(r.players[1].score, 20);
});

test('long runs (8+ tiles) work in bestMelds and canFinishClassic', () => {
  const okey = { c: 0, n: 13 };
  const longRun = Array.from({ length: 8 }, (_, k) => T(2, k + 1, 'l' + k));
  const m = bestMelds(longRun, okey, false);
  assert.equal(m.runs.length, 1);
  assert.equal(m.runs[0].tiles.length, 8);
  const hand14 = [...longRun, T(1, 5, 'x1'), T(1, 6, 'x2'), T(1, 7, 'x3'), T(3, 9, 'y1'), T(0, 9, 'y2'), T(2, 9, 'y3')];
  assert.ok(canFinishClassic(hand14, okey));
});
