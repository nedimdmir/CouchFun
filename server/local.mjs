import http from 'node:http';
import os from 'node:os';
import { readFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';
import { api, BODY_LIMIT } from './api.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
await mkdir(path.join(root, '.data'), { recursive: true });
const db = new DatabaseSync(path.join(root, '.data', 'rooms.sqlite'));
// secure_delete zero-fills deleted rows so closed rooms leave no photo bytes on disk.
db.exec('PRAGMA secure_delete=ON; PRAGMA journal_mode=WAL; CREATE TABLE IF NOT EXISTS rooms(code TEXT PRIMARY KEY,rev INTEGER,expires INTEGER,data TEXT); CREATE INDEX IF NOT EXISTS rooms_expiry ON rooms(expires); CREATE TABLE IF NOT EXISTS media(id TEXT PRIMARY KEY,room TEXT NOT NULL,owner TEXT NOT NULL,parent TEXT NOT NULL DEFAULT \'\',data TEXT NOT NULL); CREATE INDEX IF NOT EXISTS media_room ON media(room);');

// WAL keeps old page copies (photos) in rooms.sqlite-wal until a checkpoint; TRUNCATE folds them in and empties it.
const flushWal = () => db.exec('PRAGMA wal_checkpoint(TRUNCATE)');

const store = {
  prune: now => {
    const gone = db.prepare('DELETE FROM rooms WHERE expires<?').run(now).changes
      + db.prepare('DELETE FROM media WHERE room NOT IN (SELECT code FROM rooms)').run().changes;
    if (gone > 0) flushWal();
  },
  putMedia: (id, room, owner, parent, data) => db.prepare('INSERT OR REPLACE INTO media (id,room,owner,parent,data) VALUES (?,?,?,?,?)').run(id, room, owner, parent, data),
  getMedia: (room, id) => db.prepare('SELECT data FROM media WHERE room=? AND id=?').get(room, id)?.data ?? null,
  dropRoomMedia: room => { db.prepare('DELETE FROM media WHERE room=?').run(room); flushWal(); },
  dropPlayerMedia: (room, owner, photo) => { db.prepare("DELETE FROM media WHERE room=? AND (owner=? OR (parent<>'' AND parent=?))").run(room, owner, photo || ''); flushWal(); },
  insert: (code, r, e) => db.prepare('INSERT OR IGNORE INTO rooms (code,rev,expires,data) VALUES (?,1,?,?)').run(code, e, JSON.stringify(r)).changes > 0,
  get: code => db.prepare('SELECT * FROM rooms WHERE code=?').get(code),
  update: (code, rev, r, e) => {
    return db.prepare('UPDATE rooms SET data=?,expires=?,rev=rev+1 WHERE code=? AND rev=?').run(JSON.stringify(r), e, code, rev).changes > 0;
  }
};

// Rooms nobody closed still vanish soon after they expire, even if no new room is made.
setInterval(() => store.prune(Date.now()), 10 * 60 * 1000).unref();

const mime = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.webmanifest': 'application/manifest+json',
  '.mp3': 'audio/mpeg',
  '.ogg': 'audio/ogg',
  '.wav': 'audio/wav',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
  '.apk': 'application/vnd.android.package-archive'
};

const port = Number(process.env.PORT || 4173);
const ips = Object.values(os.networkInterfaces())
  .flat()
  .filter(x => x?.family === 'IPv4' && !x.internal)
  .map(x => x.address)
  // Home Wi-Fi ranges first, so VPN/virtual adapters don't end up in the QR code.
  .sort((a, b) => Number(!a.startsWith('192.168.')) - Number(!b.startsWith('192.168.')));

function lanCorsHeaders(origin) {
  return {
    'Access-Control-Allow-Origin': origin || '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Authorization, Content-Type',
    'Access-Control-Allow-Private-Network': 'true',
    'Access-Control-Max-Age': '86400',
    'Vary': 'Origin'
  };
}

const app = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://' + (req.headers.host || 'localhost:' + port));
    const origin = req.headers.origin;

    if (url.pathname.startsWith('/api/')) {
      if (req.method === 'OPTIONS') {
        res.writeHead(204, lanCorsHeaders(origin));
        return res.end();
      }
      let size = 0;
      const parts = [];
      for await (const part of req) {
        size += part.length;
        if (size > BODY_LIMIT + 1024) {
          res.writeHead(413, lanCorsHeaders(origin));
          return res.end();
        }
        parts.push(part);
      }
      const request = new Request(url, {
        method: req.method,
        headers: req.headers,
        ...(req.method === 'POST' ? { body: Buffer.concat(parts) } : {})
      });
      const base = process.env.PUBLIC_URL || (['localhost', '127.0.0.1'].includes(url.hostname) && ips[0] ? 'http://' + ips[0] + ':' + port : url.origin);
      const out = await api(request, store, base, '*');
      const headers = Object.fromEntries(out.headers);
      if (origin) Object.assign(headers, lanCorsHeaders(origin));
      res.writeHead(out.status, headers);
      return res.end(Buffer.from(await out.arrayBuffer()));
    }

    const rel = decodeURIComponent(url.pathname).slice(1) || 'index.html';
    const base = path.resolve(root, 'public');
    const name = path.resolve(base, rel);
    if (!name.startsWith(base + path.sep) || !['GET', 'HEAD'].includes(req.method)) {
      res.writeHead(404);
      return res.end();
    }
    const buf = await readFile(name);
    res.writeHead(200, {
      'Content-Type': mime[path.extname(name)] || 'application/octet-stream',
      'Cache-Control': 'no-cache',
      'X-Content-Type-Options': 'nosniff'
    });
    res.end(req.method === 'HEAD' ? undefined : buf);
  } catch {
    res.writeHead(404);
    res.end();
  }
});

app.listen(port, '0.0.0.0', () =>
  console.log('MASA! hazır.\n  TV/bilgisayar ekranı: http://localhost:' + port + '/?tv=1\n  Ağdaki adres(ler): ' + ips.map(ip => 'http://' + ip + ':' + port).join('  '))
);
