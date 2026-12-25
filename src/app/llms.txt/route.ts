import { getSettings, listProducts } from "@/lib/storage";
import { getSiteUrl } from "@/lib/site";
import { formatKes } from "@/lib/money";

export async function GET() {
  const [products, settings] = await Promise.all([listProducts(), getSettings()]);
  const siteUrl = getSiteUrl();
  const candles = products.filter((product) => product.category === "candles");
  const lamps = products.filter((product) => product.category === "lamps");

  const body = `# Monolith KE

> Hand-cast architectural concrete candles and Edison filament lamps. Studio Nairobi, Kenya. Prices in Kenyan Shillings (KES).

Monolith KE is a Nairobi minimalist cast-concrete lighting and candle studio. The line is called Light & Burning Light. Tagline: NOW DO YOU SEE IT.

## Studio

- Location: Nairobi, Kenya
- Currency: KES
- Ordering: add pieces to the bag, then complete purchase on WhatsApp. Payment is confirmed on WhatsApp via Hemprod Enterprises' M-Pesa Till.
- WhatsApp: +${settings.whatsappNumber}

## Candles

Ready to ship. 48-hour Nairobi delivery. Singles from KES 1,800. Pair KES 3,200. Trio KES 4,600.

${candles
  .map(
    (product) =>
      `- [${product.name}](${siteUrl}/product/${product.slug}): ${formatKes(product.priceKes)}. ${product.description}`,
  )
  .join("\n")}

## Lamps

Founding Batch 01. ${settings.batchRemaining} of ${settings.batchTotal} remaining. Ships in 14 days. A KES 500 refundable VIP reservation pass is available.

${lamps
  .map(
    (product) =>
      `- [${product.name}](${siteUrl}/product/${product.slug}): ${formatKes(product.priceKes)}. ${product.badge}. ${product.description}`,
  )
  .join("\n")}

## B2B packs

- 10-Piece Concrete Candle Pack: KES 15,000. Complimentary Nairobi delivery and custom kraft-wrap stickers.
- Space Glow Pack: 6 concrete Edison lamps + 6 concrete pillar candles, KES 32,000.
- Formal eTIMS invoices available. Try 1 sample in your space — free if you order 10+.
- Enquiries: ${siteUrl}/b2b

## Delivery

- Core Nairobi rider: KES 300, complimentary on orders of KES 4,500 or more
- Nairobi outskirts / upcountry courier: KES 450
- Nairobi studio pickup: free
`;

  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
