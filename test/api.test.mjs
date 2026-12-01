import test from 'node:test';
import assert from 'node:assert/strict';
import { api } from '../server/api.mjs';

const photo = 'data:image/jpeg;base64,' + Buffer.from('face').toString('base64');

function makeMemoryStore() {
  const rows = new Map();
  return {
    prune: now => {
      for (const [k, v] of rows) if (v.expires < now) rows.delete(k);
    },
    insert: async (code, room, expires) => {
      if (rows.has(code)) return false;
      rows.set(code, { code, rev: 1, expires, data: JSON.stringify(room) });
      return true;
    },
    get: async code => rows.get(code) || null,
    update: async (code, rev, room, expires) => {
      const cur = rows.get(code);
      if (!cur || cur.rev !== rev) return false;
      rows.set(code, { code, rev: rev + 1, expires, data: JSON.stringify(room) });
      return true;
    }
  };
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
