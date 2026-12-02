import { MEDIA_SQL } from './api.mjs';

// Room + media store on node:sqlite (local server and tests). The Worker has the same API on D1.
export function sqliteStore(db) {
  // busy_timeout: wait briefly instead of failing when another process (a backup, a second server) holds the file.
  db.exec(`PRAGMA secure_delete=ON; PRAGMA journal_mode=WAL; PRAGMA busy_timeout=3000;
    CREATE TABLE IF NOT EXISTS rooms(code TEXT PRIMARY KEY, rev INTEGER, expires INTEGER, data TEXT);
    CREATE TABLE IF NOT EXISTS media(id TEXT PRIMARY KEY, room TEXT NOT NULL, mime TEXT NOT NULL, data TEXT NOT NULL, expires INTEGER NOT NULL);
    CREATE INDEX IF NOT EXISTS media_room ON media(room);`);
  const q = sql => db.prepare(sql);
  return {
    prune: now => {
      q('DELETE FROM rooms WHERE expires<?').run(now);
      return q(MEDIA_SQL.prune).run(now).changes;
    },
    insert: (code, r, e) => q('INSERT OR IGNORE INTO rooms VALUES (?,1,?,?)').run(code, e, JSON.stringify(r)).changes > 0,
    get: code => q('SELECT * FROM rooms WHERE code=?').get(code),
    update: (code, rev, r, e) => q('UPDATE rooms SET data=?,expires=?,rev=rev+1 WHERE code=? AND rev=?').run(JSON.stringify(r), e, code, rev).changes > 0,
    putMedia: (code, rows, expires) => { const st = q(MEDIA_SQL.put); for (const m of rows) st.run(m.id, code, m.mime, m.data, expires); },
    syncMedia: code => { q(MEDIA_SQL.commit).run(code); return q(MEDIA_SQL.sweep).run(code).changes; },
    getMedia: (code, id) => q(MEDIA_SQL.get).get(id, code),
    dropMedia: code => q(MEDIA_SQL.drop).run(code).changes,
    unputMedia: (code, ids) => q(MEDIA_SQL.unput).run(code, JSON.stringify(ids)).changes,
    countMedia: code => q('SELECT COUNT(*) AS n FROM media WHERE room=?').get(code).n
  };
}
