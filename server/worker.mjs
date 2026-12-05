import { api } from './api.mjs';

function workerOriginAllowed(origin, corsOrigin) {
  if (!origin || !corsOrigin) return false;
  return corsOrigin.split(',').map(s => s.trim()).filter(Boolean).includes(origin);
}

export default {
  async fetch(request, env) {
    const p = new URL(request.url).pathname;
    if (!p.startsWith('/api/')) return serveAsset(p, request.method);
    const origin = request.headers.get('Origin');
    if (request.method === 'OPTIONS') {
      if (!workerOriginAllowed(origin, env.CORS_ORIGIN)) return new Response(null, { status: 403 });
      return new Response(null, {
        status: 204,
        headers: {
          'Access-Control-Allow-Origin': origin,
          'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
          'Access-Control-Allow-Headers': 'Authorization, Content-Type',
          'Access-Control-Max-Age': '86400',
          'Vary': 'Origin'
        }
      });
    }
    const response = await api(request, d1Store(env.DB), '', env.CORS_ORIGIN || '');
    if (workerOriginAllowed(origin, env.CORS_ORIGIN)) {
      const headers = new Headers(response.headers);
      headers.set('Access-Control-Allow-Origin', origin);
      headers.set('Vary', 'Origin');
      return new Response(response.body, {
        status: response.status,
        statusText: response.statusText,
        headers
      });
    }
    return response;
  },
  // Cron (wrangler.toml): rooms nobody closed still vanish soon after they expire, even if no new room is made.
  async scheduled(_event, env) {
    await d1Store(env.DB).prune(Date.now());
  }
};

export function d1Store(db) {
  return {
    prune: n => db.batch([
      db.prepare('DELETE FROM rooms WHERE expires<?').bind(n),
      // Also catches media left behind by a deletion that was interrupted.
      db.prepare('DELETE FROM media WHERE room NOT IN (SELECT code FROM rooms)')
    ]),
    insert: async (c, r, e) => (await db.prepare('INSERT OR IGNORE INTO rooms (code,rev,expires,data) VALUES (?,1,?,?)').bind(c, e, JSON.stringify(r)).run()).meta.changes > 0,
    get: c => db.prepare('SELECT * FROM rooms WHERE code=?').bind(c).first(),
    update: async (c, v, r, e) => (await db.prepare('UPDATE rooms SET data=?,expires=?,rev=rev+1 WHERE code=? AND rev=?').bind(JSON.stringify(r), e, c, v).run()).meta.changes > 0,
    putMedia: (id, room, owner, parent, data) => db.prepare('INSERT OR REPLACE INTO media (id,room,owner,parent,data) VALUES (?,?,?,?,?)').bind(id, room, owner, parent, data).run(),
    getMedia: async (room, id) => (await db.prepare('SELECT data FROM media WHERE room=? AND id=?').bind(room, id).first())?.data ?? null,
    dropRoomMedia: room => db.prepare('DELETE FROM media WHERE room=?').bind(room).run(),
    dropPlayerMedia: (room, owner, photo) => db.prepare('DELETE FROM media WHERE room=? AND (owner=? OR (parent<>\'\' AND parent=?))').bind(room, owner, photo || '').run()
  };
}
