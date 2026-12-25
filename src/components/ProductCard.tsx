"use client";

import Link from "next/link";
import { formatKes } from "@/lib/money";
import type { Product } from "@/lib/types";
import { useStore } from "./StoreProvider";

export function ProductCard({ product }: { product: Product }) {
  const { addItem, settings } = useStore();
  const isLamp = product.category === "lamps";

  function addDefault() {
    if (product.pairPriceKes) {
      addItem({
        key: `${product.id}:trio`,
        productId: product.id,
        slug: product.slug,
        name: product.name,
        imageUrl: product.imageUrl,
        unitPriceKes: product.priceKes,
        variantLabel: "Trio",
        kind: "trio",
      });
      return;
    }
    addItem({
      key: `${product.id}:default`,
      productId: product.id,
      slug: product.slug,
      name: product.name,
      imageUrl: product.imageUrl,
      unitPriceKes: product.priceKes,
      variantLabel: isLamp ? "Full lamp" : "Standard",
      kind: isLamp ? "lamp" : "product",
      preorderNote: isLamp ? "Batch 01 pre-order — ships in 14 days" : undefined,
    });
  }

  return (
    <article className="card">
      <Link href={`/product/${product.slug}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={product.imageUrl} alt={product.imageAlt} />
      </Link>
      <div className="card-body">
        <span className="badge">{product.badge}</span>
        <h3>
          <Link href={`/product/${product.slug}`}>{product.name}</Link>
        </h3>
        <p className="price">
          {product.pairPriceKes
            ? `Pair ${formatKes(product.pairPriceKes)} · Trio ${formatKes(product.priceKes)}`
            : formatKes(product.priceKes)}
        </p>
        <p className="note">{product.availability}</p>
        {isLamp ? (
          <p className="note">
            {settings.batchRemaining} of {settings.batchTotal} remaining · VIP pass{" "}
            {formatKes(product.vipPassPriceKes ?? 500)}
          </p>
        ) : null}
        <div className="card-actions">
          <Link className="btn" href={`/product/${product.slug}`}>
            View
          </Link>
          <button className="btn btn-amber" type="button" onClick={addDefault}>
            Add to Bag
          </button>
        </div>
      </div>
    </article>
  );
}
