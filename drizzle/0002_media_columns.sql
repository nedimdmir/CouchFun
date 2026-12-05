-- The live table was created by an older draft (id, room, mime, data, expires) and positional inserts put the
-- picture in the wrong column. Pictures only live as long as a room, so rebuilding the table loses nothing lasting.
DROP TABLE IF EXISTS media;
CREATE TABLE media (id TEXT PRIMARY KEY, room TEXT NOT NULL, owner TEXT NOT NULL, parent TEXT NOT NULL DEFAULT '', data TEXT NOT NULL);
CREATE INDEX media_room ON media(room);
