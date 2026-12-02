import { api, MEDIA_SQL } from './api.mjs';

function workerOriginAllowed(origin, corsOrigin) {
  if (!origin || !corsOrigin) return false;
  return corsOrigin.split(',').map(s => s.trim()).filter(Boolean).includes(origin);
}

function d1Store(db) {
  return {
    prune: n => db.batch([db.prepare('DELETE FROM rooms WHERE expires<?').bind(n), db.prepare(MEDIA_SQL.prune).bind(n)]),
    insert: async (c, r, e) => (await db.prepare('INSERT OR IGNORE INTO rooms VALUES (?,1,?,?)').bind(c, e, JSON.stringify(r)).run()).meta.changes > 0,
    get: c => db.prepare('SELECT * FROM rooms WHERE code=?').bind(c).first(),
    update: async (c, v, r, e) => (await db.prepare('UPDATE rooms SET data=?,expires=?,rev=rev+1 WHERE code=? AND rev=?').bind(JSON.stringify(r), e, c, v).run()).meta.changes > 0,
    putMedia: (c, rows, e) => db.batch(rows.map(m => db.prepare(MEDIA_SQL.put).bind(m.id, c, m.mime, m.data, e))),
    syncMedia: c => db.batch([db.prepare(MEDIA_SQL.commit).bind(c), db.prepare(MEDIA_SQL.sweep).bind(c)]),
    getMedia: (c, id) => db.prepare(MEDIA_SQL.get).bind(id, c).first(),
    dropMedia: c => db.prepare(MEDIA_SQL.drop).bind(c).run(),
    unputMedia: (c, ids) => db.prepare(MEDIA_SQL.unput).bind(c, JSON.stringify(ids)).run()
  };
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
  // Cron trigger (wrangler.toml): removes expired rooms, their files and abandoned uploads even when nobody plays.
  async scheduled(_event, env) {
    await d1Store(env.DB).prune(Date.now());
  }
};
