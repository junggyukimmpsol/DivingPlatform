ALTER TABLE paid_orders ADD COLUMN cancelled_amount_krw INTEGER NOT NULL DEFAULT 0;
ALTER TABLE paid_orders ADD COLUMN cancelled_at TEXT;
