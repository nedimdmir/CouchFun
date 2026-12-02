import { create, join, act, tick, view, actor, sweepMedia, Fault, VERSION } from './game.mjs';

const jsonResponse = (obj, status = 200) =>
  Response.json(obj, { status, headers: { 'Cache-Control': 'no-store' } });

const codeAlphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const newCode = () => Array.from(crypto.getRandomValues(new Uint8Array(5)), v => codeAlphabet[v % codeAlphabet.length]).join('');
// Rooms (and every photo, drawing and recording inside them) vanish 3 hours after their last activity.
export const ROOM_LIFETIME = 3 * 3600 * 1000;
// A media row that was stored but never attached to a saved room (an interrupted request) is dropped after this.
export const PENDING_LIFETIME = 10 * 60 * 1000;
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

// Media rows: SQL shared by the local SQLite store and Cloudflare D1. The room row's "media" array is
// the single list of files a room may serve; anything else in the table for that room is deleted.
const ROOM_MEDIA = "(SELECT value FROM json_each(COALESCE((SELECT json_extract(data, '$.media') FROM rooms WHERE code = ?1), '[]')))";
export const MEDIA_SQL = {
  put: 'INSERT INTO media (id, room, mime, data, expires) VALUES (?1, ?2, ?3, ?4, ?5)',
  commit: `UPDATE media SET expires = 0 WHERE room = ?1 AND expires > 0 AND id IN ${ROOM_MEDIA}`,
  sweep: `DELETE FROM media WHERE room = ?1 AND expires = 0 AND id NOT IN ${ROOM_MEDIA}`,
  get: 'SELECT mime, data FROM media WHERE id = ?1 AND room = ?2 AND expires = 0',
  drop: 'DELETE FROM media WHERE room = ?1',
  // A request that lost the race to save its room removes the uploads it stored before retrying.
  unput: 'DELETE FROM media WHERE room = ?1 AND expires > 0 AND id IN (SELECT value FROM json_each(?2))',
  prune: 'DELETE FROM media WHERE (expires > 0 AND expires < ?1) OR room NOT IN (SELECT code FROM rooms)'
};

function bytes(b64) {
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

// Routes:
//   POST /api/rooms                  -> the TV/display creates a room, gets the host token
//   POST /api/rooms/CODE/join        -> a phone joins with name/avatar/photo
//   POST /api/rooms/CODE/action      -> any game action (Authorization: Bearer token)
//   GET  /api/rooms/CODE?rev=N       -> state poll; 204 when nothing changed
//   GET  /api/rooms/CODE/media/ID    -> a photo/drawing/recording, only for members of that room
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
        if (await store.insert(code, room, Date.now() + ROOM_LIFETIME)) {
          return jsonResponse({ code, token: room.host, joinBase: base, rev: 1, state: view(room, room.host) }, 201);
        }
      }
      throw new Fault('busy', 503);
    }

    const media = url.pathname.match(/^\/api\/rooms\/([A-Z2-9]{5})\/media\/([0-9a-f-]{36})$/);
    if (media && !post) {
      const row = await store.get(media[1]);
      if (!row || row.expires < Date.now()) throw new Fault('noRoom', 404);
      const room = JSON.parse(row.data);
      // Membership of this very room is required; a file id from another room is simply not found.
      if (room.v !== VERSION || !actor(room, token)) throw new Fault('auth', 403);
      if (!room.media?.includes(media[2])) throw new Fault('gone', 404);
      const file = await store.getMedia(media[1], media[2]);
      if (!file) throw new Fault('gone', 404);
      return new Response(bytes(file.data), {
        headers: { 'Content-Type': file.mime, 'Cache-Control': 'no-store, private', 'X-Content-Type-Options': 'nosniff', 'Content-Disposition': 'inline' }
      });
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
          room._new = null;
          problem = e;
        }
      }

      if (room.closed) {
        // Overwrite the row with an empty, already-expired stub, then delete every file of the room.
        if (!(await store.update(room.code, row.rev, { v: VERSION, code: room.code, closed: true, media: [] }, 0))) continue;
        await store.dropMedia(room.code);
        return jsonResponse({ closed: true });
      }
      if (dirty) {
        sweepMedia(room);
        const fresh = room._new || [];
        delete room._new;
        if (fresh.length) await store.putMedia(room.code, fresh, Date.now() + PENDING_LIFETIME);
        if (!(await store.update(room.code, row.rev, room, Date.now() + ROOM_LIFETIME))) {
          // Someone else saved first: drop this attempt's copies now; the retry stores its own.
          if (fresh.length) await store.unputMedia(room.code, fresh.map(m => m.id));
          continue;
        }
        // Attach new files and delete the ones the room no longer references (safe to repeat).
        await store.syncMedia(room.code);
      }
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
