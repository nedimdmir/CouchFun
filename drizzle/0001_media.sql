-- Photos, drawings and recordings live next to their room, never inside a public bucket.
-- expires > 0: stored by a request that has not been attached to its room yet (dropped after 10 minutes).
-- expires = 0: attached; deleted as soon as the room stops referencing it, the room closes or expires.
CREATE TABLE media (id TEXT PRIMARY KEY, room TEXT NOT NULL, mime TEXT NOT NULL, data TEXT NOT NULL, expires INTEGER NOT NULL);
CREATE INDEX media_room ON media(room);
