# Monolith KE

Nairobi studio storefront for hand-cast concrete candles and Edison filament lamps. The site is a portable Next.js 15 app: run it on any Node host, or deploy the same codebase to Cloudflare Workers with D1 and R2.

British English throughout. Prices in KES. Orders complete on WhatsApp; payment is confirmed via Hemprod Enterprises' M-Pesa Till.

## Local setup

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

- Storefront: `/`
- B2B: `/b2b`
- Studio manager: `/admin`

On first boot the app creates `data/monolith.sqlite` and seeds the seven catalogue pieces if the database is empty. Deleted products are not re-seeded. Existing catalogues receive a one-time split of the candle pair and trio into separate products.

### Admin access

`/admin` is protected by a single passcode.

1. Set `ADMIN_PASSCODE` in the environment.
2. Visit `/admin` and sign in.
3. The session is an HTTP-only HMAC-signed cookie.

Local development only: if `NODE_ENV !== "production"` and `ADMIN_PASSCODE` is unset, the fallback passcode is `monolith-admin-2026`. A banner reminds you to set `ADMIN_PASSCODE` before production. Production refuses admin sign-in until `ADMIN_PASSCODE` is set.

Shoppers do not create accounts. There is no customer login.

## Node hosting

Any standard Node 22+ host can run:

```bash
npm install
npm run build
ADMIN_PASSCODE=choose-a-strong-passcode npm start

`npm start` runs with `NODE_ENV=production`, so `ADMIN_PASSCODE` must be set. The local fallback passcode is only available under `npm run dev`.
```

The Node host stores catalogue data in local SQLite (`data/monolith.sqlite`) and uploaded images in `data/media`. Serve `/api/media/[key]` from the same app. Persist the `data/` directory if the host filesystem is ephemeral.

## Cloudflare Workers deployment

This path uses OpenNext so the same Next.js app can run on Workers.

1. Create the D1 database and R2 bucket:

```bash
npx wrangler d1 create monolith-db
npx wrangler r2 bucket create monolith-media
```

2. Copy the D1 `database_id` from the create output into `wrangler.jsonc`.
3. Apply the schema:

```bash
npx wrangler d1 execute monolith-db --remote --file=d1/schema.sql
```

4. Set secrets (do not put the passcode in `wrangler.jsonc`):

```bash
npx wrangler secret put ADMIN_PASSCODE
npx wrangler secret put ADMIN_SESSION_SECRET
```

5. Build and deploy:

```bash
npm run build
npm run cf:build
npx wrangler deploy
```

Or use the combined script:

```bash
npm run deploy
```

When `DB` and `MEDIA` bindings are present, the app uses Cloudflare D1 and R2 automatically. Uploaded product images are stored in R2 and served from `/api/media/[key]`. Set `NEXT_PUBLIC_SITE_URL` to `https://monolith-ke.drianotiato.workers.dev` so Open Graph and WhatsApp previews use the live HTTPS origin.

You can also connect the GitHub repository to Cloudflare Workers Builds. Set the build command to `npx opennextjs-cloudflare build` and deploy the generated Worker. After GitHub has the code, Cloudflare still needs the D1 database, R2 bucket, and `ADMIN_PASSCODE` secret before the live studio manager will accept sign-in.

## Scripts

| Script | Purpose |
| --- | --- |
| `npm run dev` | Next.js local development |
| `npm run build` | Standard Next.js production build |
| `npm start` | Serve the Node production build |
| `npm run cf:build` | OpenNext Cloudflare Worker bundle |
| `npm run preview` | Build and preview the Worker locally |
| `npm run deploy` | Build and deploy to Cloudflare Workers |

## Ordering

Shoppers add pieces to the bag from the homepage cards, including quantity steppers, without opening a product page. Batch 01 lamp cards also offer a KES 500 VIP pass. When the bag has at least one item, a floating **Complete Purchase** pill appears. Checkout opens WhatsApp with the full order breakdown. Core Nairobi delivery is KES 300, or free from KES 4,500. Outskirts / upcountry is KES 450. Studio pickup is free.
