-- Wedding quote requests
CREATE TABLE wedding_quotes (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT,
  wedding_date TEXT NOT NULL,
  guests TEXT NOT NULL,
  island TEXT NOT NULL,
  venue TEXT,
  package TEXT,
  style TEXT,
  message TEXT,
  budget TEXT,
  whatsapp_preferred INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'new',  -- new | contacted | quoted | confirmed | completed
  notes TEXT,
  created_at TEXT NOT NULL
);

-- Password reset tokens
CREATE TABLE password_reset_tokens (
  token TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at TEXT NOT NULL,
  used_at TEXT
);

-- Flower subscriptions (plan-based, not product-based)
CREATE TABLE flower_subscriptions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id),
  plan_id TEXT NOT NULL,                 -- weekly | biweekly | monthly | office
  price REAL NOT NULL,
  delivery_island TEXT NOT NULL,
  delivery_address TEXT NOT NULL,
  delivery_day INTEGER NOT NULL DEFAULT 0,
  recipient_name TEXT,
  preferences TEXT,
  status TEXT NOT NULL DEFAULT 'active', -- active | paused | cancelled
  next_delivery_at TEXT,
  created_at TEXT NOT NULL,
  cancelled_at TEXT
);

-- Standalone delivery staff (no user account required)
CREATE TABLE delivery_staff (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'available', -- available | busy | offline
  vehicle_type TEXT,
  notes TEXT,
  created_at TEXT NOT NULL
);

-- Add slug to occasions (used by web pages)
ALTER TABLE occasions ADD COLUMN slug TEXT;

-- Update existing occasions with slugs
UPDATE occasions SET slug = 'birthday'    WHERE id = 'occ_birthday';
UPDATE occasions SET slug = 'anniversary' WHERE id = 'occ_anniversary';
UPDATE occasions SET slug = 'valentines'  WHERE id = 'occ_valentines';
UPDATE occasions SET slug = 'mothers'     WHERE id = 'occ_mothers';
UPDATE occasions SET slug = 'wedding'     WHERE id = 'occ_wedding';
UPDATE occasions SET slug = 'graduation'  WHERE id = 'occ_graduation';
UPDATE occasions SET slug = 'newbaby'     WHERE id = 'occ_newbaby';
UPDATE occasions SET slug = 'apology'     WHERE id = 'occ_apology';
UPDATE occasions SET slug = 'congrats'    WHERE id = 'occ_congrats';
UPDATE occasions SET slug = 'sympathy'    WHERE id = 'occ_funeral';
UPDATE occasions SET slug = 'corporate'   WHERE id = 'occ_corporate';

-- Add created_at to addresses (missing from original schema)
ALTER TABLE addresses ADD COLUMN created_at TEXT;

-- Make reviews.order_id optional (originally NOT NULL which is too strict)
-- SQLite doesn't support ALTER COLUMN, so we recreate:
CREATE TABLE reviews_new (
  id TEXT PRIMARY KEY,
  order_id TEXT REFERENCES orders(id),   -- nullable: users can review without an order
  user_id TEXT NOT NULL REFERENCES users(id),
  product_id TEXT REFERENCES products(id),
  rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  title TEXT,
  body TEXT,
  pros TEXT,
  cons TEXT,
  photo_url TEXT,
  reviewer_name TEXT,
  anonymous INTEGER NOT NULL DEFAULT 0,
  is_approved INTEGER NOT NULL DEFAULT 0,
  is_featured INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL
);
INSERT INTO reviews_new SELECT id, order_id, user_id, product_id, rating, title, body, NULL, NULL, NULL, NULL, 0, is_approved, is_featured, created_at FROM reviews;
DROP TABLE reviews;
ALTER TABLE reviews_new RENAME TO reviews;
CREATE INDEX idx_reviews_product_new ON reviews(product_id);
