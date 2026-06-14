-- Gifture Database Schema
-- Flower & Gift Platform

-- Users (customers + staff + admin + drivers)
CREATE TABLE users (
  id TEXT PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  phone TEXT,
  name TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'customer', -- admin | staff | customer | driver
  avatar_url TEXT,
  points INTEGER NOT NULL DEFAULT 0,
  total_spent REAL NOT NULL DEFAULT 0,
  referral_code TEXT UNIQUE,
  referred_by TEXT REFERENCES users(id),
  is_vip INTEGER NOT NULL DEFAULT 0,
  language TEXT NOT NULL DEFAULT 'en', -- en | dv
  push_token TEXT,
  whatsapp_optin INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL,
  last_login TEXT,
  is_active INTEGER NOT NULL DEFAULT 1
);

-- Categories
CREATE TABLE categories (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  name_dv TEXT,
  slug TEXT UNIQUE NOT NULL,
  description TEXT,
  image_url TEXT,
  parent_id TEXT REFERENCES categories(id),
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_active INTEGER NOT NULL DEFAULT 1
);

-- Products (flowers, bouquets, gifts, add-ons)
CREATE TABLE products (
  id TEXT PRIMARY KEY,
  category_id TEXT REFERENCES categories(id),
  name TEXT NOT NULL,
  name_dv TEXT,
  slug TEXT UNIQUE NOT NULL,
  description TEXT,
  description_dv TEXT,
  price REAL NOT NULL,
  compare_price REAL,
  cost_price REAL,
  sku TEXT UNIQUE,
  barcode TEXT,
  type TEXT NOT NULL DEFAULT 'product', -- product | bouquet | subscription | addon | gift
  stock INTEGER NOT NULL DEFAULT 0,
  low_stock_alert INTEGER NOT NULL DEFAULT 5,
  track_stock INTEGER NOT NULL DEFAULT 1,
  weight REAL, -- for bouquets
  is_customizable INTEGER NOT NULL DEFAULT 0,
  care_guide TEXT,
  flower_meaning TEXT,
  lifespan_days INTEGER,
  is_seasonal INTEGER NOT NULL DEFAULT 0,
  season_start TEXT,
  season_end TEXT,
  is_featured INTEGER NOT NULL DEFAULT 0,
  is_bestseller INTEGER NOT NULL DEFAULT 0,
  is_new_arrival INTEGER NOT NULL DEFAULT 0,
  is_active INTEGER NOT NULL DEFAULT 1,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

-- Product images
CREATE TABLE product_images (
  id TEXT PRIMARY KEY,
  product_id TEXT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  url TEXT NOT NULL,
  alt TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_primary INTEGER NOT NULL DEFAULT 0
);

-- Product variants (size, color, etc.)
CREATE TABLE product_variants (
  id TEXT PRIMARY KEY,
  product_id TEXT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  name TEXT NOT NULL, -- e.g. "Small", "Medium", "Large"
  price_modifier REAL NOT NULL DEFAULT 0,
  stock INTEGER NOT NULL DEFAULT 0,
  sku TEXT,
  is_active INTEGER NOT NULL DEFAULT 1
);

-- Flowers (encyclopedia)
CREATE TABLE flowers (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  name_dv TEXT,
  scientific_name TEXT,
  meaning TEXT,
  symbolism TEXT,
  best_occasions TEXT, -- JSON array
  colors TEXT, -- JSON array
  scent_level INTEGER, -- 1-5
  lifespan_days INTEGER,
  care_guide TEXT,
  water_frequency_days INTEGER,
  sunlight TEXT, -- full | partial | shade
  pet_safe INTEGER NOT NULL DEFAULT 0,
  child_safe INTEGER NOT NULL DEFAULT 1,
  is_seasonal INTEGER NOT NULL DEFAULT 0,
  origin_country TEXT,
  image_url TEXT,
  is_available INTEGER NOT NULL DEFAULT 1
);

-- Occasion tags
CREATE TABLE occasions (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  name_dv TEXT,
  icon TEXT,
  color TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0
);

-- Product occasions mapping
CREATE TABLE product_occasions (
  product_id TEXT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  occasion_id TEXT NOT NULL REFERENCES occasions(id) ON DELETE CASCADE,
  PRIMARY KEY (product_id, occasion_id)
);

-- Add-ons (chocolates, teddies, balloons, etc.)
CREATE TABLE addons (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  name_dv TEXT,
  category TEXT NOT NULL, -- chocolate | perfume | teddy | balloon | cake | plant | giftbox | card | other
  price REAL NOT NULL,
  image_url TEXT,
  stock INTEGER NOT NULL DEFAULT 999,
  is_active INTEGER NOT NULL DEFAULT 1
);

-- Customer addresses
CREATE TABLE addresses (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  label TEXT, -- Home | Work | Other
  island TEXT NOT NULL,
  atoll TEXT,
  address_line TEXT NOT NULL,
  apartment TEXT,
  landmark TEXT,
  is_default INTEGER NOT NULL DEFAULT 0
);

-- Saved recipients
CREATE TABLE recipients (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  phone TEXT,
  relationship TEXT, -- partner | parent | friend | colleague | other
  birthday TEXT, -- MM-DD
  anniversary TEXT, -- MM-DD
  flower_preferences TEXT, -- JSON
  notes TEXT
);

-- Reminders
CREATE TABLE reminders (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  recipient_id TEXT REFERENCES recipients(id),
  occasion TEXT NOT NULL,
  occasion_date TEXT NOT NULL, -- YYYY-MM-DD
  recurring INTEGER NOT NULL DEFAULT 1,
  remind_days_before INTEGER NOT NULL DEFAULT 3,
  is_active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL
);

-- Wishlists
CREATE TABLE wishlists (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  product_id TEXT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  created_at TEXT NOT NULL,
  UNIQUE(user_id, product_id)
);

-- Subscriptions
CREATE TABLE subscriptions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id),
  product_id TEXT NOT NULL REFERENCES products(id),
  plan TEXT NOT NULL, -- weekly | biweekly | monthly
  delivery_day INTEGER, -- 0-6 (day of week)
  address_id TEXT REFERENCES addresses(id),
  recipient_name TEXT,
  recipient_phone TEXT,
  message TEXT,
  price REAL NOT NULL,
  next_delivery TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'active', -- active | paused | cancelled
  created_at TEXT NOT NULL,
  cancelled_at TEXT
);

-- Coupons / Discount codes
CREATE TABLE coupons (
  id TEXT PRIMARY KEY,
  code TEXT UNIQUE NOT NULL,
  type TEXT NOT NULL, -- percentage | fixed | free_delivery
  value REAL NOT NULL,
  min_order REAL NOT NULL DEFAULT 0,
  max_discount REAL,
  uses_limit INTEGER,
  uses_count INTEGER NOT NULL DEFAULT 0,
  per_user_limit INTEGER NOT NULL DEFAULT 1,
  valid_from TEXT NOT NULL,
  valid_until TEXT,
  is_active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL
);

-- Gift cards
CREATE TABLE gift_cards (
  id TEXT PRIMARY KEY,
  code TEXT UNIQUE NOT NULL,
  amount REAL NOT NULL,
  balance REAL NOT NULL,
  purchased_by TEXT REFERENCES users(id),
  assigned_to TEXT REFERENCES users(id),
  message TEXT,
  expires_at TEXT,
  created_at TEXT NOT NULL
);

-- Orders
CREATE TABLE orders (
  id TEXT PRIMARY KEY,
  order_number TEXT UNIQUE NOT NULL,
  user_id TEXT REFERENCES users(id),
  status TEXT NOT NULL DEFAULT 'pending',
  -- pending | confirmed | preparing | ready | assigned | picked_up | on_the_way | nearby | delivered | cancelled

  -- Delivery info
  delivery_type TEXT NOT NULL DEFAULT 'standard', -- standard | express | midnight | sunrise | scheduled | inter_island
  delivery_date TEXT,
  delivery_time_slot TEXT,
  delivery_island TEXT NOT NULL,
  delivery_atoll TEXT,
  delivery_address TEXT NOT NULL,
  delivery_apartment TEXT,
  delivery_landmark TEXT,
  delivery_notes TEXT,

  -- Recipient
  recipient_name TEXT NOT NULL,
  recipient_phone TEXT NOT NULL,
  is_anonymous INTEGER NOT NULL DEFAULT 0,
  surprise_mode INTEGER NOT NULL DEFAULT 0,
  greeting_message TEXT,

  -- Sender
  sender_name TEXT,
  sender_phone TEXT,

  -- Pricing
  subtotal REAL NOT NULL,
  delivery_fee REAL NOT NULL DEFAULT 0,
  discount REAL NOT NULL DEFAULT 0,
  gift_card_used REAL NOT NULL DEFAULT 0,
  points_used INTEGER NOT NULL DEFAULT 0,
  points_discount REAL NOT NULL DEFAULT 0,
  total REAL NOT NULL,

  -- Payment
  payment_method TEXT, -- bml | mib | ooredoo | visa | mastercard | cod | gift_card
  payment_status TEXT NOT NULL DEFAULT 'pending', -- pending | paid | failed | refunded
  payment_ref TEXT,
  paid_at TEXT,

  -- Assignment
  driver_id TEXT REFERENCES users(id),
  driver_assigned_at TEXT,
  driver_pickup_at TEXT,
  driver_location_lat REAL,
  driver_location_lng REAL,

  -- Timestamps
  created_at TEXT NOT NULL,
  confirmed_at TEXT,
  prepared_at TEXT,
  delivered_at TEXT,
  cancelled_at TEXT,
  cancel_reason TEXT,

  -- Extras
  coupon_id TEXT REFERENCES coupons(id),
  points_earned INTEGER NOT NULL DEFAULT 0,
  special_instructions TEXT,
  delivery_photo_url TEXT,
  delivery_video_url TEXT,
  review_requested INTEGER NOT NULL DEFAULT 0
);

-- Order items
CREATE TABLE order_items (
  id TEXT PRIMARY KEY,
  order_id TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id TEXT REFERENCES products(id),
  variant_id TEXT REFERENCES product_variants(id),
  name TEXT NOT NULL,
  price REAL NOT NULL,
  quantity INTEGER NOT NULL DEFAULT 1,
  customization TEXT, -- JSON (colors, flowers chosen, etc.)
  addons TEXT -- JSON array of {addon_id, name, price, qty}
);

-- Order status history
CREATE TABLE order_status_history (
  id TEXT PRIMARY KEY,
  order_id TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  status TEXT NOT NULL,
  note TEXT,
  location_lat REAL,
  location_lng REAL,
  created_at TEXT NOT NULL,
  created_by TEXT REFERENCES users(id)
);

-- Delivery tracking (driver GPS pings)
CREATE TABLE delivery_pings (
  id TEXT PRIMARY KEY,
  order_id TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  driver_id TEXT NOT NULL REFERENCES users(id),
  lat REAL NOT NULL,
  lng REAL NOT NULL,
  speed REAL,
  heading REAL,
  created_at TEXT NOT NULL
);

-- Reviews
CREATE TABLE reviews (
  id TEXT PRIMARY KEY,
  order_id TEXT NOT NULL REFERENCES orders(id),
  user_id TEXT NOT NULL REFERENCES users(id),
  product_id TEXT REFERENCES products(id),
  rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  title TEXT,
  body TEXT,
  photo_urls TEXT, -- JSON array
  driver_rating INTEGER,
  is_approved INTEGER NOT NULL DEFAULT 0,
  is_featured INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL
);

-- Loyalty points ledger
CREATE TABLE points_ledger (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id),
  amount INTEGER NOT NULL, -- positive = earned, negative = spent
  type TEXT NOT NULL, -- purchase | referral | birthday | promo | redeem | expire
  reference TEXT, -- order_id or other ref
  description TEXT,
  created_at TEXT NOT NULL
);

-- Drivers
CREATE TABLE drivers (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL UNIQUE REFERENCES users(id),
  vehicle_type TEXT, -- bike | car | speedlaunch | boat
  vehicle_reg TEXT,
  license_no TEXT,
  rating REAL NOT NULL DEFAULT 5.0,
  total_deliveries INTEGER NOT NULL DEFAULT 0,
  is_available INTEGER NOT NULL DEFAULT 1,
  current_lat REAL,
  current_lng REAL,
  current_island TEXT,
  last_location_at TEXT
);

-- Inventory / Stock movements
CREATE TABLE stock_movements (
  id TEXT PRIMARY KEY,
  product_id TEXT NOT NULL REFERENCES products(id),
  variant_id TEXT REFERENCES product_variants(id),
  type TEXT NOT NULL, -- purchase | sale | adjustment | waste | return
  quantity INTEGER NOT NULL,
  note TEXT,
  created_at TEXT NOT NULL,
  created_by TEXT REFERENCES users(id)
);

-- Suppliers
CREATE TABLE suppliers (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  contact_name TEXT,
  email TEXT,
  phone TEXT,
  country TEXT,
  products_supplied TEXT, -- JSON
  payment_terms TEXT,
  notes TEXT,
  is_active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL
);

-- Purchase orders (from suppliers)
CREATE TABLE purchase_orders (
  id TEXT PRIMARY KEY,
  supplier_id TEXT NOT NULL REFERENCES suppliers(id),
  status TEXT NOT NULL DEFAULT 'draft', -- draft | ordered | received | cancelled
  expected_date TEXT,
  received_date TEXT,
  total_cost REAL NOT NULL DEFAULT 0,
  notes TEXT,
  created_at TEXT NOT NULL,
  created_by TEXT REFERENCES users(id)
);

-- Event / wedding requests
CREATE TABLE event_requests (
  id TEXT PRIMARY KEY,
  user_id TEXT REFERENCES users(id),
  contact_name TEXT NOT NULL,
  contact_phone TEXT NOT NULL,
  contact_email TEXT,
  event_type TEXT NOT NULL, -- wedding | birthday | corporate | engagement | graduation | funeral | other
  event_date TEXT NOT NULL,
  venue TEXT,
  island TEXT NOT NULL,
  budget_range TEXT,
  description TEXT NOT NULL,
  inspiration_photos TEXT, -- JSON array of URLs
  status TEXT NOT NULL DEFAULT 'new', -- new | reviewing | quoted | confirmed | completed | cancelled
  quoted_amount REAL,
  notes TEXT,
  created_at TEXT NOT NULL
);

-- Promotional campaigns
CREATE TABLE campaigns (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  type TEXT NOT NULL, -- flash_sale | seasonal | birthday | referral | email | whatsapp | sms | push
  description TEXT,
  discount_type TEXT, -- percentage | fixed | bogo
  discount_value REAL,
  target_segment TEXT, -- all | vip | new | inactive | JSON filter
  valid_from TEXT NOT NULL,
  valid_until TEXT NOT NULL,
  is_active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL
);

-- Notifications log
CREATE TABLE notifications (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id),
  type TEXT NOT NULL, -- order | promo | reminder | system
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  channel TEXT NOT NULL, -- push | whatsapp | sms | email
  is_read INTEGER NOT NULL DEFAULT 0,
  sent_at TEXT,
  read_at TEXT,
  reference TEXT, -- order_id etc
  created_at TEXT NOT NULL
);

-- Blog / Flower guides
CREATE TABLE articles (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  title_dv TEXT,
  slug TEXT UNIQUE NOT NULL,
  content TEXT NOT NULL,
  content_dv TEXT,
  category TEXT NOT NULL, -- guide | blog | news | care-tip
  cover_image TEXT,
  tags TEXT, -- JSON array
  is_published INTEGER NOT NULL DEFAULT 0,
  published_at TEXT,
  created_at TEXT NOT NULL,
  created_by TEXT REFERENCES users(id)
);

-- Settings
CREATE TABLE settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

-- Indexes
CREATE INDEX idx_orders_user ON orders(user_id);
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_orders_driver ON orders(driver_id);
CREATE INDEX idx_orders_date ON orders(delivery_date);
CREATE INDEX idx_products_category ON products(category_id);
CREATE INDEX idx_products_slug ON products(slug);
CREATE INDEX idx_reviews_product ON reviews(product_id);
CREATE INDEX idx_points_user ON points_ledger(user_id);
CREATE INDEX idx_notifications_user ON notifications(user_id);

-- Seed data
INSERT INTO settings (key, value, updated_at) VALUES
  ('shop_name', 'Gifture', datetime('now')),
  ('shop_tagline', 'Gift Someone Special', datetime('now')),
  ('shop_currency', 'MVR', datetime('now')),
  ('shop_phone', '+960 300 0000', datetime('now')),
  ('shop_whatsapp', '+960 300 0000', datetime('now')),
  ('shop_email', 'hello@gifture.mv', datetime('now')),
  ('shop_island', 'Male', datetime('now')),
  ('delivery_fee_local', '50', datetime('now')),
  ('delivery_fee_express', '100', datetime('now')),
  ('delivery_fee_midnight', '150', datetime('now')),
  ('loyalty_mvr_per_point', '1', datetime('now')),
  ('loyalty_points_per_mvr', '1', datetime('now')),
  ('min_order_amount', '150', datetime('now'));

INSERT INTO categories (id, name, name_dv, slug, sort_order, is_active) VALUES
  ('cat_fresh', 'Fresh Flowers', 'ތާޒާ މަލެ', 'fresh-flowers', 1, 1),
  ('cat_bouquet', 'Bouquets', 'ބޮނދިތައް', 'bouquets', 2, 1),
  ('cat_arrangements', 'Arrangements', 'ތަތ ތަތ', 'arrangements', 3, 1),
  ('cat_plants', 'Plants', 'ގަސްތައް', 'plants', 4, 1),
  ('cat_gifts', 'Gifts', 'ހަދިޔާ', 'gifts', 5, 1),
  ('cat_chocolates', 'Chocolates', 'ޗޮކްލެޓް', 'chocolates', 6, 1),
  ('cat_subscriptions', 'Subscriptions', 'ސަބްސްކްރިޕްޝަންތައް', 'subscriptions', 7, 1),
  ('cat_wedding', 'Wedding', 'ކ结婚', 'wedding', 8, 1);

INSERT INTO occasions (id, name, name_dv, icon, color, sort_order) VALUES
  ('occ_birthday', 'Birthday', 'ދުވަސް', '🎂', '#FF6B9D', 1),
  ('occ_anniversary', 'Anniversary', 'ހަނދާންވާ ދުވަސް', '💑', '#E8527A', 2),
  ('occ_valentines', "Valentine's Day", 'ލޯބި ދުވަސް', '❤️', '#FF2D55', 3),
  ('occ_mothers', "Mother's Day", 'މަންމަ ދުވަސް', '🌸', '#FF9ECA', 4),
  ('occ_wedding', 'Wedding', 'ކ结婚', '💍', '#FFD700', 5),
  ('occ_graduation', 'Graduation', 'ސެޓިފިކެޓް', '🎓', '#5856D6', 6),
  ('occ_newbaby', 'New Baby', 'ތުއްތު ދަރި', '👶', '#34C759', 7),
  ('occ_apology', 'Apology', 'މާފު', '🥀', '#8E8E93', 8),
  ('occ_congrats', 'Congratulations', 'ތަހުނިޔާ', '🎉', '#FF9500', 9),
  ('occ_funeral', 'Sympathy', 'ތައުލިބު', '🕊️', '#6D6D80', 10),
  ('occ_corporate', 'Corporate', 'ވިޔަފާރި', '🏢', '#007AFF', 11);

-- Admin user
INSERT INTO users (id, email, phone, name, password_hash, role, points, referral_code, created_at) VALUES
  ('usr_admin', 'admin@gifture.mv', '+9601234567', 'Gifture Admin', '1234', 'admin', 0, 'ADMIN001', datetime('now'));
