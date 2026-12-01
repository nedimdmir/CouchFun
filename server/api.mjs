import { create, join, act, tick, view, actor, Fault, VERSION } from './game.mjs';

const jsonResponse = (obj, status = 200) =>
  Response.json(obj, { status, headers: { 'Cache-Control': 'no-store' } });

const codeAlphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const newCode = () => Array.from(crypto.getRandomValues(new Uint8Array(5)), v => codeAlphabet[v % codeAlphabet.length]).join('');
// Rooms (and the photos inside them) vanish 3 hours after their last activity.
const roomLifetime = 3 * 3600 * 1000;
export const BODY_LIMIT = 100000;

function originAllowed(rawOrigin, urlOrigin, allowedOrigin) {
  if (!rawOrigin || allowedOrigin === '*') return true;
  let parsed = rawOrigin;
  if (rawOrigin !== 'null') {
    try { parsed = new URL(rawOrigin).origin; } catch { return false; }
  }
  if (parsed === urlOrigin) return true;
  return (allowedOrigin || '').split(',').map(s => s.trim()).filter(Boolean).includes(parsed);
}

// Routes:
//   POST /api/rooms               -> the TV/display creates a room, gets the host token
//   POST /api/rooms/CODE/join     -> a phone joins with name/avatar/selfie
//   POST /api/rooms/CODE/action   -> any game action (Authorization: Bearer token)
//   GET  /api/rooms/CODE?rev=N    -> state poll; 204 when nothing changed
export async function api(req, store, joinBase = '', allowedOrigin = '') {
  try {
    const url = new URL(req.url);
    const token = (req.headers.get('Authorization') || '').replace(/^Bearer /, '');
    const post = req.method === 'POST';
    if (!post && req.method !== 'GET') throw new Fault('method', 405);
    let data = {};
    if (post) {
      if (!req.headers.get('content-type')?.startsWith('application/json') || !originAllowed(req.headers.get('origin'), url.origin, allowedOrigin)) {
        throw new Fault('origin', 403);
      }
      const raw = await req.text();
      if (raw.length > BODY_LIMIT) throw new Fault('tooLarge', 413);
      try { data = JSON.parse(raw); } catch { throw new Fault('invalid'); }
      if (!data || typeof data !== 'object') throw new Fault('invalid');
    }
    const base = joinBase || url.origin;

    if (url.pathname === '/api/rooms' && post) {
      await store.prune(Date.now());
      for (let i = 0; i < 5; i++) {
        const code = newCode();
        const room = create(code, data);
        if (await store.insert(code, room, Date.now() + roomLifetime)) {
          return jsonResponse({ code, token: room.host, joinBase: base, rev: 1, state: view(room, room.host) }, 201);
        }
      }
      throw new Fault('busy', 503);
    }

    const m = url.pathname.match(/^\/api\/rooms\/([A-Z2-9]{5})(?:\/(join|action))?$/);
    if (!m || (post !== Boolean(m[2]))) throw new Fault('unknown', 404);

    // Optimistic concurrency: retry when another request bumped the revision first.
    for (let n = 0; n < 10; n++) {
      const row = await store.get(m[1]);
      if (!row || row.expires < Date.now()) throw new Fault('noRoom', 404);
      const room = JSON.parse(row.data);
      if (room.v !== VERSION) throw new Fault('noRoom', 404);
      if (m[2] !== 'join' && !actor(room, token)) throw new Fault('auth', 403);

      let dirty = tick(room);
      let outToken = token;
      let joined = null;
      let problem = null;
      if (m[2] === 'join') {
        await store.prune(Date.now());
        joined = join(room, data);
        outToken = joined.token;
        dirty = true;
      } else if (m[2] === 'action') {
        try {
          act(room, token, data);
          dirty = true;
        } catch (e) {
          if (!dirty) throw e;
          problem = e;
        }
      }

      if (room.closed) {
        // Overwrite the row with an empty, already-expired stub so no photo or answer survives the close.
        if (!(await store.update(room.code, row.rev, { v: VERSION, code: room.code, closed: true }, 0))) continue;
        return jsonResponse({ closed: true });
      }
      if (dirty && !(await store.update(room.code, row.rev, room, Date.now() + roomLifetime))) continue;
      if (problem) throw problem;
      const rev = row.rev + Number(dirty);
      if (!post && url.searchParams.get('rev') === String(rev)) {
        return new Response(null, { status: 204, headers: { 'Cache-Control': 'no-store' } });
      }
      return jsonResponse({ state: view(room, outToken), rev, ...(joined || {}), joinBase: base });
    }
    throw new Fault('busy', 409);
  } catch (e) {
    if (!(e instanceof Fault)) console.error(e);
    return jsonResponse({ error: e instanceof Fault ? e.message : 'server' }, e instanceof Fault ? e.status : 500);
  }
}
