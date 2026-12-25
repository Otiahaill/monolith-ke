import { DEFAULT_SETTINGS, seededProducts } from "./seed";
import type { Product, ProductInput, StoreSettings } from "./types";

type SqlValue = string | number | null;

type D1Like = {
  prepare: (query: string) => {
    bind: (...values: SqlValue[]) => {
      first: <T = Record<string, unknown>>() => Promise<T | null>;
      all: <T = Record<string, unknown>>() => Promise<{ results: T[] }>;
      run: () => Promise<unknown>;
    };
    first: <T = Record<string, unknown>>() => Promise<T | null>;
    all: <T = Record<string, unknown>>() => Promise<{ results: T[] }>;
    run: () => Promise<unknown>;
  };
  exec?: (query: string) => Promise<unknown>;
  batch?: (statements: unknown[]) => Promise<unknown>;
};

type R2Like = {
  put: (
    key: string,
    value: ArrayBuffer | Uint8Array,
    options?: { httpMetadata?: { contentType?: string } },
  ) => Promise<unknown>;
  get: (key: string) => Promise<{
    arrayBuffer: () => Promise<ArrayBuffer>;
    httpMetadata?: { contentType?: string };
  } | null>;
  delete: (key: string) => Promise<unknown>;
};

type CloudflareBindings = {
  DB?: D1Like;
  MEDIA?: R2Like;
};

const SCHEMA_STATEMENTS = [
  `CREATE TABLE IF NOT EXISTS meta (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS products (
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
  )`,
  `CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS idx_products_sort ON products (sort_order, name)`,
  `CREATE INDEX IF NOT EXISTS idx_products_category ON products (category)`,
];

type ProductRow = {
  id: string;
  slug: string;
  name: string;
  category: Product["category"];
  price_kes: number;
  pair_price_kes: number | null;
  description: string;
  badge: string;
  availability: string;
  stock: number;
  image_url: string;
  image_alt: string;
  supports_vip_pass: number;
  vip_pass_price_kes: number | null;
  sort_order: number;
  active: number;
  created_at: string;
  updated_at: string;
};

function mapProduct(row: ProductRow): Product {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    category: row.category,
    priceKes: Number(row.price_kes),
    pairPriceKes: row.pair_price_kes == null ? null : Number(row.pair_price_kes),
    description: row.description,
    badge: row.badge,
    availability: row.availability,
    stock: Number(row.stock),
    imageUrl: row.image_url,
    imageAlt: row.image_alt,
    supportsVipPass: Boolean(row.supports_vip_pass),
    vipPassPriceKes:
      row.vip_pass_price_kes == null ? null : Number(row.vip_pass_price_kes),
    sortOrder: Number(row.sort_order),
    active: Boolean(row.active),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

async function getCloudflareBindings(): Promise<CloudflareBindings | null> {
  try {
    const { getCloudflareContext } = await import("@opennextjs/cloudflare");
    const context = await getCloudflareContext({ async: true });
    const env = context?.env as CloudflareBindings | undefined;
    if (env?.DB) return env;
  } catch {
    // Local Node, next build, or a host without Cloudflare bindings.
  }
  return null;
}

type NodeSqlite = {
  exec: (sql: string) => void;
  prepare: (sql: string) => {
    get: (...params: SqlValue[]) => Record<string, unknown> | undefined;
    all: (...params: SqlValue[]) => Record<string, unknown>[];
    run: (...params: SqlValue[]) => unknown;
  };
};

let nodeDb: NodeSqlite | null = null;
let readyPromise: Promise<void> | null = null;

async function getNodeDb(): Promise<NodeSqlite> {
  if (nodeDb) return nodeDb;
  const fs = await import("node:fs");
  const path = await import("node:path");
  const { DatabaseSync } = await import("node:sqlite");
  const dataDir = path.join(process.cwd(), "data");
  fs.mkdirSync(dataDir, { recursive: true });
  fs.mkdirSync(path.join(dataDir, "media"), { recursive: true });
  const db = new DatabaseSync(path.join(dataDir, "monolith.sqlite")) as unknown as NodeSqlite;
  nodeDb = db;
  return db;
}

async function d1Run(db: D1Like, sql: string, params: SqlValue[] = []) {
  await db.prepare(sql).bind(...params).run();
}

async function d1All<T>(db: D1Like, sql: string, params: SqlValue[] = []): Promise<T[]> {
  const result = await db.prepare(sql).bind(...params).all<T>();
  return result.results ?? [];
}

async function d1First<T>(db: D1Like, sql: string, params: SqlValue[] = []): Promise<T | null> {
  return db.prepare(sql).bind(...params).first<T>();
}

async function ensureReady(): Promise<void> {
  if (!readyPromise) {
    readyPromise = initialiseStore().catch((error) => {
      readyPromise = null;
      throw error;
    });
  }
  await readyPromise;
}

async function initialiseStore(): Promise<void> {
  const cf = await getCloudflareBindings();
  if (cf?.DB) {
    for (const statement of SCHEMA_STATEMENTS) {
      await cf.DB.prepare(statement).bind().run();
    }
    await seedIfNeeded({ kind: "d1", db: cf.DB });
    await ensureSplitCandleCatalog({ kind: "d1", db: cf.DB });
    return;
  }

  const db = await getNodeDb();
  for (const statement of SCHEMA_STATEMENTS) db.exec(statement);
  await seedIfNeeded({ kind: "node", db });
  await ensureSplitCandleCatalog({ kind: "node", db });
}

async function seedIfNeeded(
  store:
    | { kind: "d1"; db: D1Like }
    | { kind: "node"; db: NodeSqlite },
): Promise<void> {
  const seeded =
    store.kind === "d1"
      ? await d1First<{ value: string }>(store.db, "SELECT value FROM meta WHERE key = ?", [
          "seeded",
        ])
      : (store.db.prepare("SELECT value FROM meta WHERE key = ?").get("seeded") as
          | { value: string }
          | undefined);

  if (seeded?.value === "1") {
    await ensureDefaultSettings(store);
    return;
  }

  const countRow =
    store.kind === "d1"
      ? await d1First<{ count: number }>(store.db, "SELECT COUNT(*) as count FROM products")
      : (store.db.prepare("SELECT COUNT(*) as count FROM products").get() as { count: number });

  if (Number(countRow?.count ?? 0) === 0) {
    for (const product of seededProducts()) {
      await insertProduct(store, product);
    }
  }

  await ensureDefaultSettings(store);

  if (store.kind === "d1") {
    await d1Run(store.db, "INSERT OR REPLACE INTO meta (key, value) VALUES (?, ?)", [
      "seeded",
      "1",
    ]);
  } else {
    store.db.prepare("INSERT OR REPLACE INTO meta (key, value) VALUES (?, ?)").run("seeded", "1");
  }
}

const PAIR_TRIO_SPLIT_KEY = "catalog_pair_trio_split";

async function readMeta(
  store: { kind: "d1"; db: D1Like } | { kind: "node"; db: NodeSqlite },
  key: string,
): Promise<string | null> {
  if (store.kind === "d1") {
    const row = await d1First<{ value: string }>(store.db, "SELECT value FROM meta WHERE key = ?", [
      key,
    ]);
    return row?.value ?? null;
  }
  const row = store.db.prepare("SELECT value FROM meta WHERE key = ?").get(key) as
    | { value: string }
    | undefined;
  return row?.value ?? null;
}

async function writeMeta(
  store: { kind: "d1"; db: D1Like } | { kind: "node"; db: NodeSqlite },
  key: string,
  value: string,
) {
  if (store.kind === "d1") {
    await d1Run(store.db, "INSERT OR REPLACE INTO meta (key, value) VALUES (?, ?)", [key, value]);
    return;
  }
  store.db.prepare("INSERT OR REPLACE INTO meta (key, value) VALUES (?, ?)").run(key, value);
}

async function findProductBySlug(
  store: { kind: "d1"; db: D1Like } | { kind: "node"; db: NodeSqlite },
  slug: string,
): Promise<ProductRow | null> {
  if (store.kind === "d1") {
    return d1First<ProductRow>(store.db, "SELECT * FROM products WHERE slug = ?", [slug]);
  }
  return (
    (store.db.prepare("SELECT * FROM products WHERE slug = ?").get(slug) as ProductRow | undefined) ??
    null
  );
}

async function ensureSplitCandleCatalog(
  store: { kind: "d1"; db: D1Like } | { kind: "node"; db: NodeSqlite },
) {
  if ((await readMeta(store, PAIR_TRIO_SPLIT_KEY)) === "1") return;

  const seeded = seededProducts();
  const pair = seeded.find((product) => product.slug === "monolith-concrete-candle-pair");
  const trio = seeded.find((product) => product.slug === "monolith-concrete-candle-trio");
  if (!pair || !trio) return;

  const existingPair = await findProductBySlug(store, pair.slug);
  if (!existingPair) {
    await insertProduct(store, pair);
  }

  const existingTrio = await findProductBySlug(store, trio.slug);
  if (existingTrio) {
    const sql = `UPDATE products SET
      name = ?, price_kes = ?, pair_price_kes = ?, description = ?, badge = ?,
      image_url = ?, image_alt = ?, sort_order = ?, updated_at = ?
      WHERE slug = ?`;
    const params: SqlValue[] = [
      trio.name,
      trio.priceKes,
      null,
      trio.description,
      trio.badge,
      trio.imageUrl,
      trio.imageAlt,
      trio.sortOrder,
      new Date().toISOString(),
      trio.slug,
    ];
    if (store.kind === "d1") await d1Run(store.db, sql, params);
    else store.db.prepare(sql).run(...params);
  }

  await writeMeta(store, PAIR_TRIO_SPLIT_KEY, "1");
}

async function ensureDefaultSettings(
  store:
    | { kind: "d1"; db: D1Like }
    | { kind: "node"; db: NodeSqlite },
) {
  const defaults: Record<string, string> = {
    whatsappNumber: DEFAULT_SETTINGS.whatsappNumber,
    batchRemaining: String(DEFAULT_SETTINGS.batchRemaining),
    batchTotal: String(DEFAULT_SETTINGS.batchTotal),
  };
  for (const [key, value] of Object.entries(defaults)) {
    if (store.kind === "d1") {
      await d1Run(store.db, "INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)", [
        key,
        value,
      ]);
    } else {
      store.db.prepare("INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)").run(key, value);
    }
  }
}

async function insertProduct(
  store:
    | { kind: "d1"; db: D1Like }
    | { kind: "node"; db: NodeSqlite },
  product: Product,
) {
  const sql = `INSERT INTO products (
    id, slug, name, category, price_kes, pair_price_kes, description, badge, availability,
    stock, image_url, image_alt, supports_vip_pass, vip_pass_price_kes, sort_order, active,
    created_at, updated_at
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
  const params: SqlValue[] = [
    product.id,
    product.slug,
    product.name,
    product.category,
    product.priceKes,
    product.pairPriceKes,
    product.description,
    product.badge,
    product.availability,
    product.stock,
    product.imageUrl,
    product.imageAlt,
    product.supportsVipPass ? 1 : 0,
    product.vipPassPriceKes,
    product.sortOrder,
    product.active ? 1 : 0,
    product.createdAt,
    product.updatedAt,
  ];
  if (store.kind === "d1") await d1Run(store.db, sql, params);
  else store.db.prepare(sql).run(...params);
}

async function withStore<T>(
  fn: (
    store:
      | { kind: "d1"; db: D1Like }
      | { kind: "node"; db: NodeSqlite },
  ) => Promise<T>,
): Promise<T> {
  await ensureReady();
  const cf = await getCloudflareBindings();
  if (cf?.DB) return fn({ kind: "d1", db: cf.DB });
  return fn({ kind: "node", db: await getNodeDb() });
}

export async function listProducts(options?: { includeInactive?: boolean }): Promise<Product[]> {
  return withStore(async (store) => {
    const sql = options?.includeInactive
      ? "SELECT * FROM products ORDER BY sort_order ASC, name ASC"
      : "SELECT * FROM products WHERE active = 1 ORDER BY sort_order ASC, name ASC";
    const rows =
      store.kind === "d1"
        ? await d1All<ProductRow>(store.db, sql)
        : (store.db.prepare(sql).all() as ProductRow[]);
    return rows.map(mapProduct);
  });
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  return withStore(async (store) => {
    const row =
      store.kind === "d1"
        ? await d1First<ProductRow>(store.db, "SELECT * FROM products WHERE slug = ?", [slug])
        : ((store.db.prepare("SELECT * FROM products WHERE slug = ?").get(slug) as
            | ProductRow
            | undefined) ?? null);
    return row ? mapProduct(row) : null;
  });
}

export async function getProductById(id: string): Promise<Product | null> {
  return withStore(async (store) => {
    const row =
      store.kind === "d1"
        ? await d1First<ProductRow>(store.db, "SELECT * FROM products WHERE id = ?", [id])
        : ((store.db.prepare("SELECT * FROM products WHERE id = ?").get(id) as
            | ProductRow
            | undefined) ?? null);
    return row ? mapProduct(row) : null;
  });
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export async function createProduct(input: ProductInput): Promise<Product> {
  const stamp = new Date().toISOString();
  const product: Product = {
    id: `prod_${crypto.randomUUID()}`,
    slug: slugify(input.slug || input.name),
    name: input.name.trim(),
    category: input.category,
    priceKes: Math.round(input.priceKes),
    pairPriceKes: input.pairPriceKes == null ? null : Math.round(input.pairPriceKes),
    description: input.description.trim(),
    badge: input.badge.trim(),
    availability: input.availability.trim() || "In stock",
    stock: Math.max(0, Math.round(input.stock)),
    imageUrl: input.imageUrl.trim(),
    imageAlt: (input.imageAlt || input.name).trim(),
    supportsVipPass: Boolean(input.supportsVipPass),
    vipPassPriceKes: input.supportsVipPass
      ? Math.round(input.vipPassPriceKes ?? 500)
      : null,
    sortOrder: Math.round(input.sortOrder),
    active: input.active !== false,
    createdAt: stamp,
    updatedAt: stamp,
  };

  await withStore(async (store) => {
    await insertProduct(store, product);
  });
  return product;
}

export async function updateProduct(id: string, input: ProductInput): Promise<Product | null> {
  const existing = await getProductById(id);
  if (!existing) return null;
  const updated: Product = {
    ...existing,
    slug: slugify(input.slug || input.name),
    name: input.name.trim(),
    category: input.category,
    priceKes: Math.round(input.priceKes),
    pairPriceKes: input.pairPriceKes == null ? null : Math.round(input.pairPriceKes),
    description: input.description.trim(),
    badge: input.badge.trim(),
    availability: input.availability.trim() || existing.availability,
    stock: Math.max(0, Math.round(input.stock)),
    imageUrl: input.imageUrl.trim() || existing.imageUrl,
    imageAlt: (input.imageAlt || input.name).trim(),
    supportsVipPass: Boolean(input.supportsVipPass),
    vipPassPriceKes: input.supportsVipPass
      ? Math.round(input.vipPassPriceKes ?? existing.vipPassPriceKes ?? 500)
      : null,
    sortOrder: Math.round(input.sortOrder),
    active: input.active !== false,
    updatedAt: new Date().toISOString(),
  };

  await withStore(async (store) => {
    const sql = `UPDATE products SET
      slug = ?, name = ?, category = ?, price_kes = ?, pair_price_kes = ?, description = ?,
      badge = ?, availability = ?, stock = ?, image_url = ?, image_alt = ?, supports_vip_pass = ?,
      vip_pass_price_kes = ?, sort_order = ?, active = ?, updated_at = ?
      WHERE id = ?`;
    const params: SqlValue[] = [
      updated.slug,
      updated.name,
      updated.category,
      updated.priceKes,
      updated.pairPriceKes,
      updated.description,
      updated.badge,
      updated.availability,
      updated.stock,
      updated.imageUrl,
      updated.imageAlt,
      updated.supportsVipPass ? 1 : 0,
      updated.vipPassPriceKes,
      updated.sortOrder,
      updated.active ? 1 : 0,
      updated.updatedAt,
      id,
    ];
    if (store.kind === "d1") await d1Run(store.db, sql, params);
    else store.db.prepare(sql).run(...params);
  });

  return updated;
}

export async function deleteProduct(id: string): Promise<boolean> {
  const existing = await getProductById(id);
  if (!existing) return false;
  await withStore(async (store) => {
    if (store.kind === "d1") await d1Run(store.db, "DELETE FROM products WHERE id = ?", [id]);
    else store.db.prepare("DELETE FROM products WHERE id = ?").run(id);
  });
  return true;
}

export async function getSettings(): Promise<StoreSettings> {
  return withStore(async (store) => {
    const rows =
      store.kind === "d1"
        ? await d1All<{ key: string; value: string }>(store.db, "SELECT key, value FROM settings")
        : (store.db.prepare("SELECT key, value FROM settings").all() as {
            key: string;
            value: string;
          }[]);
    const map = Object.fromEntries(rows.map((row) => [row.key, row.value]));
    return {
      whatsappNumber: map.whatsappNumber || DEFAULT_SETTINGS.whatsappNumber,
      batchRemaining: Number(map.batchRemaining ?? DEFAULT_SETTINGS.batchRemaining),
      batchTotal: Number(map.batchTotal ?? DEFAULT_SETTINGS.batchTotal),
    };
  });
}

export async function updateSettings(input: Partial<StoreSettings>): Promise<StoreSettings> {
  const current = await getSettings();
  const next: StoreSettings = {
    whatsappNumber: (input.whatsappNumber || current.whatsappNumber).replace(/\D/g, ""),
    batchRemaining:
      input.batchRemaining == null ? current.batchRemaining : Math.max(0, Math.round(input.batchRemaining)),
    batchTotal: input.batchTotal == null ? current.batchTotal : Math.max(0, Math.round(input.batchTotal)),
  };
  await withStore(async (store) => {
    const entries: [string, string][] = [
      ["whatsappNumber", next.whatsappNumber],
      ["batchRemaining", String(next.batchRemaining)],
      ["batchTotal", String(next.batchTotal)],
    ];
    for (const [key, value] of entries) {
      if (store.kind === "d1") {
        await d1Run(store.db, "INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)", [
          key,
          value,
        ]);
      } else {
        store.db
          .prepare("INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)")
          .run(key, value);
      }
    }
  });
  return next;
}

function safeMediaKey(key: string): string {
  const cleaned = key.replace(/\\/g, "/").replace(/^\/+/, "");
  if (!cleaned || cleaned.includes("..")) {
    throw new Error("Invalid media key");
  }
  return cleaned;
}

export async function saveMedia(
  key: string,
  bytes: Uint8Array,
  contentType: string,
): Promise<string> {
  const mediaKey = safeMediaKey(key);
  const cf = await getCloudflareBindings();
  if (cf?.MEDIA) {
    await cf.MEDIA.put(mediaKey, bytes, { httpMetadata: { contentType } });
    return `/api/media/${mediaKey}`;
  }

  const fs = await import("node:fs");
  const path = await import("node:path");
  const fullPath = path.join(process.cwd(), "data", "media", mediaKey);
  fs.mkdirSync(path.dirname(fullPath), { recursive: true });
  fs.writeFileSync(fullPath, bytes);
  fs.writeFileSync(`${fullPath}.type`, contentType);
  return `/api/media/${mediaKey}`;
}

export async function readMedia(
  key: string,
): Promise<{ bytes: Uint8Array; contentType: string } | null> {
  const mediaKey = safeMediaKey(key);
  const cf = await getCloudflareBindings();
  if (cf?.MEDIA) {
    const object = await cf.MEDIA.get(mediaKey);
    if (!object) return null;
    return {
      bytes: new Uint8Array(await object.arrayBuffer()),
      contentType: object.httpMetadata?.contentType || "application/octet-stream",
    };
  }

  const fs = await import("node:fs");
  const path = await import("node:path");
  const fullPath = path.join(process.cwd(), "data", "media", mediaKey);
  if (!fs.existsSync(fullPath)) return null;
  const typePath = `${fullPath}.type`;
  return {
    bytes: new Uint8Array(fs.readFileSync(fullPath)),
    contentType: fs.existsSync(typePath)
      ? fs.readFileSync(typePath, "utf8")
      : "application/octet-stream",
  };
}

export async function resetStoreForTests(): Promise<void> {
  readyPromise = null;
  const cf = await getCloudflareBindings();
  if (cf?.DB) {
    await cf.DB.prepare("DELETE FROM products").run();
    await cf.DB.prepare("DELETE FROM settings").run();
    await cf.DB.prepare("DELETE FROM meta").run();
    await initialiseStore();
    return;
  }
  const fs = await import("node:fs");
  const path = await import("node:path");
  nodeDb = null;
  const dataDir = path.join(process.cwd(), "data");
  fs.rmSync(dataDir, { recursive: true, force: true });
  await ensureReady();
}
