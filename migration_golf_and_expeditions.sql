-- Migration: Extend Parks Local Diving for Golf & Self-Led Expeditions (Diving + Golf MVP)
-- Safe additive migration for Cloudflare D1 (does not alter existing diving order data)

ALTER TABLE paid_order_items ADD COLUMN activity_type TEXT NOT NULL DEFAULT 'diving';
ALTER TABLE paid_order_items ADD COLUMN metadata_json TEXT;

CREATE INDEX IF NOT EXISTS idx_paid_order_items_activity_type
  ON paid_order_items(activity_type);

CREATE TABLE IF NOT EXISTS expeditions (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  country TEXT NOT NULL,
  city TEXT NOT NULL,
  activity_type TEXT NOT NULL DEFAULT 'expedition',
  start_date TEXT,
  end_date TEXT,
  duration_label TEXT NOT NULL,
  max_seats INTEGER NOT NULL DEFAULT 8,
  confirmed_seats INTEGER NOT NULL DEFAULT 0,
  deposit_krw INTEGER,
  total_price_krw INTEGER,
  status TEXT NOT NULL DEFAULT 'pre_registration',
  summary TEXT NOT NULL,
  itinerary_json TEXT NOT NULL,
  includes_json TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS expedition_inquiries (
  id TEXT PRIMARY KEY,
  expedition_id TEXT NOT NULL,
  expedition_title TEXT NOT NULL,
  user_id TEXT,
  customer_name TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  customer_email TEXT,
  guests INTEGER NOT NULL DEFAULT 1,
  diving_level TEXT,
  golf_level TEXT,
  preferred_window TEXT,
  memo TEXT,
  status TEXT NOT NULL DEFAULT 'pending',
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
);

CREATE INDEX IF NOT EXISTS idx_expeditions_slug_status
  ON expeditions(slug, status);
CREATE INDEX IF NOT EXISTS idx_expedition_inquiries_expedition_created
  ON expedition_inquiries(expedition_id, created_at);

INSERT OR IGNORE INTO expeditions (
  id, slug, title, country, city, activity_type, duration_label, max_seats, status, summary, itinerary_json, includes_json
) VALUES (
  'exp-cebu-2027-spring',
  'cebu-2027-spring',
  '2027 상반기 1기 세부 다이빙+골프 원정대',
  '필리핀',
  '세부 (막탄)',
  'expedition',
  '3박 5일 (연차 1~2일 활용)',
  8,
  'pre_registration',
  '오전엔 에메랄드빛 바다, 다음 날엔 필드 라운딩 — 대표 직접 인솔 소수정예 8명',
  '[]',
  '[]'
);

INSERT OR IGNORE INTO expeditions (
  id, slug, title, country, city, activity_type, duration_label, max_seats, status, summary, itinerary_json, includes_json
) VALUES (
  'exp-phuket-2027-autumn',
  'phuket-2027-autumn',
  '2027 하반기 2기 푸켓 다이빙+골프 원정대 (예고)',
  '태국',
  '푸켓',
  'expedition',
  '4박 6일',
  10,
  'pre_registration',
  '안다만해 시야 최상 시즌 다이빙 + 푸켓 명문 코스 라운딩',
  '[]',
  '[]'
);
