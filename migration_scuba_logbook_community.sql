-- Migration: Scuba Diving Dedicated Platform (Member Dive Logbook & Regional Diver Community)

CREATE TABLE IF NOT EXISTS dive_logs (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  dive_number INTEGER,
  branch_id TEXT NOT NULL,
  dive_site TEXT NOT NULL,
  dive_date TEXT NOT NULL,
  max_depth_m REAL,
  dive_time_min INTEGER,
  visibility_m REAL,
  water_temp_c REAL,
  suit_type TEXT,
  weight_kg REAL,
  tank_type TEXT,
  buddy_or_guide TEXT,
  marine_life TEXT,
  notes TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_dive_logs_user_date
  ON dive_logs (user_id, dive_date DESC, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_dive_logs_branch
  ON dive_logs (branch_id);

CREATE TABLE IF NOT EXISTS community_posts (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  author_name TEXT NOT NULL,
  author_cert TEXT,
  branch_id TEXT NOT NULL,
  category TEXT NOT NULL,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  travel_date TEXT,
  visibility_m REAL,
  water_temp_c REAL,
  like_count INTEGER NOT NULL DEFAULT 0,
  comment_count INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_community_posts_branch_created
  ON community_posts (branch_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_community_posts_category_created
  ON community_posts (category, created_at DESC);

CREATE TABLE IF NOT EXISTS community_comments (
  id TEXT PRIMARY KEY,
  post_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  author_name TEXT NOT NULL,
  author_cert TEXT,
  content TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (post_id) REFERENCES community_posts(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_community_comments_post
  ON community_comments (post_id, created_at ASC);

CREATE TABLE IF NOT EXISTS community_post_likes (
  post_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (post_id, user_id),
  FOREIGN KEY (post_id) REFERENCES community_posts(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
