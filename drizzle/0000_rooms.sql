CREATE TABLE rooms (code TEXT PRIMARY KEY, rev INTEGER NOT NULL, expires INTEGER NOT NULL, data TEXT NOT NULL);
CREATE INDEX rooms_expiry ON rooms(expires);

