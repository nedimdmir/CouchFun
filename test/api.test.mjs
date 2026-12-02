import test from 'node:test';
import assert from 'node:assert/strict';
import { api, ROOM_LIFETIME } from '../server/api.mjs';
import { playCard, tick, VERSION } from '../server/game.mjs';
import { jpeg, memoryStore, answerFor } from './helpers.mjs';

const HOST = 'http://192.168.1.42:4173';
const post = (store, path, body, token) => api(new Request(HOST + '/api' + path, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}) },
  body: JSON.stringify(body)
}), store, HOST, '*');
const get = (store, path, token) => api(new Request(HOST + '/api' + path, { headers: token ? { Authorization: 'Bearer ' + token } : {} }), store, HOST, '*');
let op = 0;
const action = (store, code, token, turn, body) => post(store, `/rooms/${code}/action`, { turn, op: 'x' + ++op, ...body }, token);

async function makeRoom(store, names = ['Zeynep', 'Kerem', 'Ada']) {
  const created = await (await post(store, '/rooms', { lang: 'tr' })).json();
  const players = [];
  for (const name of names) players.push(await (await post(store, `/rooms/${created.code}/join`, { name, avatar: 1, image: jpeg(name) })).json());
  return { code: created.code, host: created.token, players };
}
const state = async (store, code, token) => (await (await get(store, `/rooms/${code}`, token)).json()).state;

// Edits the stored room the way a test harness would (to open a specific card).
async function patchRoom(store, code, fn) {
  const row = store.get(code);
  const room = JSON.parse(row.data);
  fn(room);
  assert.ok(store.update(code, row.rev, room, Date.now() + ROOM_LIFETIME));
}

test('TV creates a room, phones join, polling returns 204 when nothing changed, LAN origins work', async () => {
  const store = memoryStore();
  const res = await api(new Request(HOST + '/api/rooms', { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: 'null' }, body: '{"lang":"tr"}' }), store, HOST, '*');
  assert.equal(res.status, 201);
  const created = await res.json();
  assert.equal(created.joinBase, HOST);
  assert.match(created.code, /^[A-Z2-9]{5}$/);
  const j = await (await post(store, `/rooms/${created.code}/join`, { name: 'Zeynep', avatar: 4, image: jpeg() })).json();
  assert.ok(j.token && j.state.players[0].image.startsWith('m:'), 'photos are references, not inline data');
  const poll = await get(store, `/rooms/${created.code}?rev=${j.rev}`, created.token);
  assert.equal(poll.status, 204);
  assert.equal((await get(store, `/rooms/${created.code}`)).status, 403, 'no token, no state');
});

test('media is served only to members of its own room, without EXIF, GPS or file name', async () => {
  const store = memoryStore();
  const a = await makeRoom(store);
  const b = await makeRoom(store, ['Mert']);
  const st = await state(store, a.code, a.host);
  const ref = st.players[0].image.slice(2);

  const ok = await get(store, `/rooms/${a.code}/media/${ref}`, a.players[1].token);
  assert.equal(ok.status, 200);
  assert.equal(ok.headers.get('content-type'), 'image/jpeg');
  assert.match(ok.headers.get('cache-control'), /no-store/);
  const bytes = Buffer.from(await ok.arrayBuffer());
  assert.equal(bytes.subarray(0, 2).toString('hex'), 'ffd8');
  assert.ok(!bytes.includes('GPS-SECRET') && !bytes.includes('secret.jpg') && !bytes.includes('Exif'), 'metadata stripped');

  assert.equal((await get(store, `/rooms/${a.code}/media/${ref}`)).status, 403, 'the URL alone is not enough');
  assert.equal((await get(store, `/rooms/${a.code}/media/${ref}`, b.players[0].token)).status, 403, 'a member of another room is refused');
  assert.equal((await get(store, `/rooms/${b.code}/media/${ref}`, b.players[0].token)).status, 404, 'a file id from another room is not found');
  assert.equal((await get(store, `/rooms/${b.code}`, a.host)).status, 403, 'state of another room is refused');
  assert.equal((await action(store, b.code, a.players[0].token, 1, { type: 'start' })).status, 403, 'actions in another room are refused');
  const bState = await state(store, b.code, b.host);
  assert.ok(!JSON.stringify(bState).includes('Zeynep'), 'room B never sees room A\'s players');
});

test('a whole match over HTTP: round media is deleted at the end, old addresses stop working, profile photos stay', async () => {
  const store = memoryStore();
  const { code, host, players } = await makeRoom(store);
  let s = await state(store, code, host);
  await action(store, code, host, s.turn, { type: 'start' });
  // Open a selfie round so the match produces media of its own.
  await patchRoom(store, code, r => { while (r.phase === 'intro') tick(r, r.deadline); playCard(r, 'selfie-gen-1'); });
  s = await state(store, code, host);
  for (const p of players) assert.equal((await action(store, code, p.token, s.turn, { type: 'answer', value: jpeg('selfie') })).status, 200);
  s = await state(store, code, host);
  assert.equal(s.phase, 'vote');
  const selfies = s.data.gallery.map(g => g.img.slice(2));
  assert.equal(store.countMedia(code), 3 + 3);
  // Finish the match by letting every timer run out.
  for (let i = 0; i < 400 && s.phase !== 'end'; i++) {
    await patchRoom(store, code, r => {
      for (const p of r.players) if (!r.entries[p.id] && ['who', 'buy', 'guess'].includes(r.phase)) r.entries[p.id] = { value: answerFor(r, { ...p }) };
      r.deadline = 1;
    });
    s = await state(store, code, host);
  }
  assert.equal(s.phase, 'end');
  assert.equal(store.countMedia(code), 3, 'only the three profile photos remain');
  for (const id of selfies) assert.equal((await get(store, `/rooms/${code}/media/${id}`, players[0].token)).status, 404, 'old selfie address no longer works');

  // Closing the room wipes everything, including profile photos.
  const profile = s.players[0].image.slice(2);
  const closed = await (await action(store, code, host, s.turn, { type: 'close' })).json();
  assert.deepEqual(closed, { closed: true });
  assert.equal(store.countMedia(code), 0);
  assert.equal((await get(store, `/rooms/${code}/media/${profile}`, players[0].token)).status, 404);
  assert.equal((await get(store, `/rooms/${code}`, host)).status, 404);
});

test('leaving deletes the player\'s photo; interrupted cleanups and abandoned uploads are swept later', async () => {
  const store = memoryStore();
  const { code, host, players } = await makeRoom(store);
  const s = await state(store, code, host);
  const kerem = s.players[1].image.slice(2);
  await action(store, code, players[1].token, s.turn, { type: 'leave' });
  assert.equal((await get(store, `/rooms/${code}/media/${kerem}`, players[0].token)).status, 404);
  assert.equal(store.countMedia(code), 2);

  // A file stored by a request that never saved its room is dropped once it is 10 minutes old.
  store.putMedia(code, [{ id: '00000000-0000-4000-8000-000000000001', mime: 'image/jpeg', data: 'AA==' }], Date.now() - 1);
  // A committed file the room no longer lists (cleanup cut short) is removed on the next write.
  store.putMedia(code, [{ id: '00000000-0000-4000-8000-000000000002', mime: 'image/jpeg', data: 'AA==' }], 0);
  assert.equal(store.countMedia(code), 4);
  store.prune(Date.now());
  assert.equal(store.countMedia(code), 3);
  await action(store, code, players[0].token, s.turn, { type: 'custom', kind: 'who', text: 'Kim kampta sos unutur?' });
  assert.equal(store.countMedia(code), 2);

  // Expired rooms take their files with them.
  const row = store.get(code);
  store.update(code, row.rev, JSON.parse(row.data), 1);
  store.prune(Date.now());
  assert.equal(store.countMedia(code), 0);
});

test('a request that loses the save race leaves no copy of its upload behind', async () => {
  const store = memoryStore();
  const { code, host, players } = await makeRoom(store);
  const s = await state(store, code, host);
  await action(store, code, host, s.turn, { type: 'start' });
  await patchRoom(store, code, r => { while (r.phase === 'intro') tick(r, r.deadline); playCard(r, 'selfie-gen-2'); });
  const before = store.countMedia(code);
  // Two phones answer at once: the first save attempt loses to the other phone, then retries.
  let lost = 0;
  const racing = { ...store, update: (...a) => (lost++ === 0 ? false : store.update(...a)) };
  const turn = (await state(store, code, host)).turn;
  const res = await action(racing, code, players[0].token, turn, { type: 'answer', value: jpeg('race') });
  assert.equal(res.status, 200);
  assert.equal(lost, 2, 'one lost attempt, one successful retry');
  assert.equal(store.countMedia(code), before + 1, 'only the retry\'s copy is stored');
});

test('bad input is refused before anything is stored', async () => {
  const store = memoryStore();
  const { code, host, players } = await makeRoom(store, ['Ada', 'Can']);
  const big = await post(store, `/rooms/${code}/join`, { name: 'Big', image: 'data:image/jpeg;base64,' + 'A'.repeat(99990) });
  assert.equal(big.status, 413);
  const bad = await post(store, `/rooms/${code}/join`, { name: 'Bad', image: 'data:image/jpeg;base64,' + Buffer.from('not a jpeg').toString('base64') });
  assert.equal((await bad.json()).error, 'invalidMedia');
  assert.equal(store.countMedia(code), 2);
  const s = await state(store, code, host);
  const long = await action(store, code, players[0].token, s.turn, { type: 'custom', kind: 'who', text: 'x'.repeat(200) });
  assert.equal((await long.json()).error, 'cLong');
  const stale = await action(store, code, players[0].token, s.turn + 5, { type: 'start' });
  assert.equal(stale.status, 409);
  assert.equal(JSON.parse(store.get(code).data).v, VERSION);
});
