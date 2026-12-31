ALTER TABLE playlists ADD COLUMN position INTEGER NOT NULL DEFAULT -1;
CREATE INDEX playlists_by_artist_order ON playlists (artist_id, position, created_at DESC);
