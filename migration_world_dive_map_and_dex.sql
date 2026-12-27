-- Migration: World Dive Map Photo Pins, Daily Ocean Pulse (Conditions), and Marine Dex

CREATE TABLE IF NOT EXISTS dive_map_photos (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  author_name TEXT NOT NULL,
  author_cert TEXT,
  spot_id TEXT NOT NULL,
  dive_date TEXT NOT NULL,
  caption TEXT NOT NULL,
  visibility_m REAL,
  water_temp_c REAL,
  marine_life TEXT,
  image_key TEXT NOT NULL,
  image_mime_type TEXT NOT NULL,
  like_count INTEGER NOT NULL DEFAULT 0,
  comment_count INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_dive_map_photos_spot_date
  ON dive_map_photos (spot_id, dive_date DESC, created_at DESC);

CREATE TABLE IF NOT EXISTS dive_map_photo_comments (
  id TEXT PRIMARY KEY,
  photo_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  author_name TEXT NOT NULL,
  author_cert TEXT,
  content TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_dive_map_photo_comments_photo
  ON dive_map_photo_comments (photo_id, created_at ASC);

CREATE TABLE IF NOT EXISTS dive_map_photo_likes (
  photo_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (photo_id, user_id)
);

CREATE TABLE IF NOT EXISTS dive_condition_reports (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  author_name TEXT NOT NULL,
  author_cert TEXT,
  spot_id TEXT NOT NULL,
  report_date TEXT NOT NULL,
  visibility_m REAL NOT NULL,
  water_temp_c REAL NOT NULL,
  current_level TEXT NOT NULL DEFAULT 'calm',
  note TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_dive_condition_reports_spot_date
  ON dive_condition_reports (spot_id, report_date DESC, created_at DESC);

CREATE TABLE IF NOT EXISTS user_marine_dex (
  user_id TEXT NOT NULL,
  species_id TEXT NOT NULL,
  discovered_date TEXT,
  spot_id TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id, species_id)
);
