import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { api } from '../server/api.mjs';
import worker, { d1Store } from '../server/worker.mjs';

const photo = 'data:image/jpeg;base64,' + Buffer.from('face').toString('base64');

// A tiny D1 stand-in over node:sqlite, so the Worker's real SQL and migrations are what the tests run.
function makeD1() {
  const db = new DatabaseSync(':memory:');
  const dir = new URL('../drizzle/', import.meta.url);
  for (const f of readdirSync(dir).filter(f => f.endsWith('.sql')).sort()) db.exec(readFileSync(new URL(f, dir), 'utf8'));
  const prepare = sql => ({
    bind: (...args) => {
      const s = db.prepare(sql);
      return {
        exec: () => s.run(...args),
        run: async () => ({ meta: { changes: s.run(...args).changes } }),
        first: async () => s.get(...args) ?? null
      };
    }
  });
  return { prepare: sql => Object.assign(prepare(sql), prepare(sql).bind()), batch: async list => list.map(x => x.exec()), raw: db };
}

function makeMemoryStore() {
  const d1 = makeD1();
  return Object.assign(d1Store(d1), { raw: d1.raw, d1 });
}

test('TV-only room creation, join, TV polling with 204 rev caching, and LAN Origin null handling', async () => {
  const store = makeMemoryStore();

  // 1. TV creates room without host player
  const createReq = new Request('http://192.168.1.42:4173/api/rooms', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: 'null' },
    body: JSON.stringify({ lang: 'tr' })
  });
  const createRes = await api(createReq, store, 'http://192.168.1.42:4173', '*');
  assert.equal(createRes.status, 201);
  const created = await createRes.json();
    assert.equal(created.joinBase, 'http://192.168.1.42:4173');
  assert.match(created.code, /^[A-Z2-9]{5}$/);

  // 2. Two phones join
  const j1 = await api(
    new Request(`http://192.168.1.42:4173/api/rooms/${created.code}/join`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Zeynep', avatar: 4, image: photo })
    }),
    store
  );
  assert.equal(j1.status, 200);
  const p1 = await j1.json();

  const j2 = await api(
    new Request(`http://192.168.1.42:4173/api/rooms/${created.code}/join`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Kerem', avatar: 5, image: photo })
    }),
    store
  );
  assert.equal(j2.status, 200);

  // 3. TV polls and caches via rev -> 204
  const tv1 = await api(
    new Request(`http://192.168.1.42:4173/api/rooms/${created.code}`, { headers: { Authorization: "Bearer " + created.token } }),
    store
  );
  assert.equal(tv1.status, 200);
  const tvBody = await tv1.json();
  assert.equal(tvBody.state.role, 'tv');
  assert.equal(tvBody.state.players.length, 2);

  const tv2 = await api(
    new Request(`http://192.168.1.42:4173/api/rooms/${created.code}?rev=${tvBody.rev}`, { headers: { Authorization: "Bearer " + created.token } }),
    store
  );
  assert.equal(tv2.status, 204);

  // 4. First player (VIP leader) starts game
  const startRes = await api(
    new Request(`http://192.168.1.42:4173/api/rooms/${created.code}/action`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer ' + p1.token
      },
      body: JSON.stringify({ type: 'start', turn: tvBody.state.turn, op: crypto.randomUUID() })
    }),
    store
  );
  assert.equal(startRes.status, 200);
  const started = await startRes.json();
  assert.equal(started.state.phase, 'intro');
});

test('CORS rejects disallowed origin when restricted', async () => {
  const store = makeMemoryStore();
  const req = new Request('https://worker.example.com/api/rooms', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: 'https://evil.example.com' },
    body: JSON.stringify({ hostName: 'Host', avatar: 0 })
  });
  const res = await api(req, store, '', 'https://nedimdmir.github.io');
  assert.equal(res.status, 403);
  const body = await res.json();
  assert.equal(body.error, 'origin');
});

test('closing a room wipes it, photos included', async () => {
  const store = makeMemoryStore();
  const post = (path, body, token) => api(new Request('http://localhost/api' + path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}) },
    body: JSON.stringify(body)
  }), store);
  const room = await (await post('/rooms', {})).json();
  await post('/rooms/' + room.code + '/join', { name: 'Ada', image: photo });
  const closed = await post('/rooms/' + room.code + '/action', { type: 'close', turn: 0, op: 'x' }, room.token);
  assert.deepEqual(await closed.json(), { closed: true });
  const row = await store.get(room.code);
  assert.equal(row.data.includes('base64'), false);
  const gone = await api(new Request('http://localhost/api/rooms/' + room.code, { headers: { Authorization: 'Bearer ' + room.token } }), store);
  assert.equal(gone.status, 404);
});

test('a retried action is not saved again', async () => {
  const store = makeMemoryStore();
  const post = (path, body, token) => api(new Request('http://localhost/api' + path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}) },
    body: JSON.stringify(body)
  }), store);
  const room = await (await post('/rooms', {})).json();
  const ada = await (await post('/rooms/' + room.code + '/join', { name: 'Ada' })).json();
  const action = { type: 'custom', text: 'Kim en geç kalkar?', turn: 0, op: 'q1' };
  const first = await (await post('/rooms/' + room.code + '/action', action, ada.token)).json();
  const again = await (await post('/rooms/' + room.code + '/action', action, ada.token)).json();
  assert.equal(again.rev, first.rev);
  assert.equal(again.state.customCount, 1);
});

test('the scheduled job deletes expired rooms and their pictures', async () => {
  const store = makeMemoryStore();
  await store.insert('OLD22', { v: 3 }, Date.now() - 1);
  await store.insert('NEW22', { v: 3 }, Date.now() + 60000);
  await store.putMedia('m_' + crypto.randomUUID(), 'OLD22', 'p', '', photo);
  await store.putMedia('m_' + crypto.randomUUID(), 'NEW22', 'p', '', photo);
  await worker.scheduled({}, { DB: store.d1 });
  assert.deepEqual(store.raw.prepare('SELECT code FROM rooms').all().map(r => r.code), ['NEW22']);
  assert.deepEqual(store.raw.prepare('SELECT room FROM media').all().map(r => r.room), ['NEW22']);
});

const post = (store, path, body, token) => api(new Request('http://localhost/api' + path, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}) },
  body: JSON.stringify(body)
}), store);
const get = (store, path, token) => api(new Request('http://localhost/api' + path, { headers: token ? { Authorization: 'Bearer ' + token } : {} }), store);

test('pictures leave the room state and are served only to members of that room', async () => {
  const store = makeMemoryStore();
  const a = await (await post(store, '/rooms', {})).json();
  const b = await (await post(store, '/rooms', {})).json();
  const ada = await (await post(store, '/rooms/' + a.code + '/join', { name: 'Ada', image: photo })).json();
  const bob = await (await post(store, '/rooms/' + b.code + '/join', { name: 'Bob', image: photo })).json();

  const state = await (await get(store, '/rooms/' + a.code, a.token)).text();
  assert.equal(state.includes('base64'), false, 'no picture bytes in the state poll');
  const id = JSON.parse(state).state.players[0].image;
  assert.match(id, /^m_/);

  const ok = await get(store, '/rooms/' + a.code + '/media/' + id, ada.token);
  assert.equal(ok.status, 200);
  assert.equal(await ok.text(), photo);
  assert.equal(ok.headers.get('Cache-Control'), 'no-store');
  assert.equal((await get(store, '/rooms/' + a.code + '/media/' + id)).status, 403, 'no token');
  assert.equal((await get(store, '/rooms/' + a.code + '/media/' + id, bob.token)).status, 403, 'member of another room');
  const bobPhoto = (await (await get(store, '/rooms/' + b.code, b.token)).json()).state.players[0].image;
  assert.equal((await get(store, '/rooms/' + a.code + '/media/' + bobPhoto, ada.token)).status, 404, 'id from another room');

  // Clients may not point at an existing picture; ids come from the server only.
  assert.equal((await post(store, '/rooms/' + a.code + '/join', { name: 'Cem', image: id })).status, 400);
});

test('closing a room and removing a player delete their pictures for good', async () => {
  const store = makeMemoryStore();
  const room = await (await post(store, '/rooms', {})).json();
  const ada = await (await post(store, '/rooms/' + room.code + '/join', { name: 'Ada', image: photo })).json();
  const bob = await (await post(store, '/rooms/' + room.code + '/join', { name: 'Bob', image: photo })).json();
  const ids = (await (await get(store, '/rooms/' + room.code, room.token)).json()).state.players.map(p => p.image);
  // A drawing Bob made on Ada's photo goes with Ada's photo.
  await store.putMedia('m_' + crypto.randomUUID(), room.code, bob.id, ids[0], photo);

  const turn = (await (await get(store, '/rooms/' + room.code, room.token)).json()).state.turn;
  await post(store, '/rooms/' + room.code + '/action', { type: 'remove', id: ada.id, turn, op: 'r1' }, room.token);
  assert.deepEqual(store.raw.prepare('SELECT id FROM media').all().map(r => r.id), [ids[1]]);
  assert.equal((await get(store, '/rooms/' + room.code + '/media/' + ids[0], bob.token)).status, 404);

  await post(store, '/rooms/' + room.code + '/action', { type: 'close', turn, op: 'c1' }, room.token);
  assert.equal(store.raw.prepare('SELECT count(*) n FROM media').get().n, 0);
  assert.equal((await get(store, '/rooms/' + room.code + '/media/' + ids[1], bob.token)).status, 404);
});
