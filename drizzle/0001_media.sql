-- Photos and drawings live apart from the room row; parent = the photo a drawing was made on.
CREATE TABLE media (id TEXT PRIMARY KEY, room TEXT NOT NULL, owner TEXT NOT NULL, parent TEXT NOT NULL DEFAULT '', data TEXT NOT NULL);
CREATE INDEX media_room ON media(room);
