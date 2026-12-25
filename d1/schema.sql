CREATE TABLE IF NOT EXISTS meta (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS products (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  price_kes INTEGER NOT NULL,
  pair_price_kes INTEGER,
  description TEXT NOT NULL,
  badge TEXT NOT NULL DEFAULT '',
  availability TEXT NOT NULL DEFAULT 'In stock',
  stock INTEGER NOT NULL DEFAULT 0,
  image_url TEXT NOT NULL,
  image_alt TEXT NOT NULL DEFAULT '',
  supports_vip_pass INTEGER NOT NULL DEFAULT 0,
  vip_pass_price_kes INTEGER,
  sort_order INTEGER NOT NULL DEFAULT 0,
  active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_products_sort ON products (sort_order, name);
CREATE INDEX IF NOT EXISTS idx_products_category ON products (category);
