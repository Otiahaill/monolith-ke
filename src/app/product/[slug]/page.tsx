import { notFound } from "next/navigation";
import { ProductPurchase } from "@/components/ProductPurchase";
import { formatKes } from "@/lib/money";
import { getProductBySlug, getSettings } from "@/lib/storage";

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [product, settings] = await Promise.all([getProductBySlug(slug), getSettings()]);
  if (!product || !product.active) notFound();

  return (
    <main id="main" className="wrap product-layout">
      <div className="product-hero">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={product.imageUrl} alt={product.imageAlt} />
      </div>
      <div className="stack">
        <span className="badge">{product.badge}</span>
        <h1 style={{ fontSize: "clamp(32px, 5vw, 56px)" }}>{product.name}</h1>
        <p className="price">
          {product.pairPriceKes
            ? `Pair ${formatKes(product.pairPriceKes)} · Trio ${formatKes(product.priceKes)}`
            : formatKes(product.priceKes)}
        </p>
        <p>{product.description}</p>
        <p className="note">{product.availability}</p>
        {product.supportsVipPass ? (
          <p className="note">
            Founding Batch 01 — ships in 14 days. {settings.batchRemaining} of {settings.batchTotal}{" "}
            remaining.
          </p>
        ) : (
          <p className="note">Ready to ship — 48-hour Nairobi delivery</p>
        )}
        <ProductPurchase product={product} />
      </div>
    </main>
  );
}
