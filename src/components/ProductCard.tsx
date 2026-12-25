"use client";

import Link from "next/link";
import { formatKes } from "@/lib/money";
import type { BagItem, Product } from "@/lib/types";
import { useStore } from "./StoreProvider";

function defaultBagKey(product: Product) {
  if (product.pairPriceKes) return `${product.id}:trio`;
  return `${product.id}:default`;
}

function defaultVariant(product: Product): { label: string; kind: BagItem["kind"] } {
  if (product.slug === "monolith-concrete-candle-pair") {
    return { label: "Pair of 2", kind: "pair" };
  }
  if (product.slug === "monolith-concrete-candle-trio" || product.pairPriceKes) {
    return { label: "Trio of 3", kind: "trio" };
  }
  if (product.category === "lamps" || product.supportsVipPass) {
    return { label: "Full lamp", kind: "lamp" };
  }
  return { label: "Standard", kind: "product" };
}

function vipBagKey(product: Product) {
  return `${product.id}:vip-pass`;
}

function QuantityStepper({
  item,
  label,
  testId,
}: {
  item: BagItem;
  label: string;
  testId: string;
}) {
  const { updateQuantity } = useStore();

  return (
    <div className="card-stepper" data-testid={testId}>
      <span className="in-bag">In Bag</span>
      <div className="qty" role="group" aria-label={`${label} quantity`}>
        <button
          type="button"
          aria-label={`Decrease ${label}`}
          onClick={() => updateQuantity(item.key, item.quantity - 1)}
        >
          −
        </button>
        <span aria-live="polite">{item.quantity}</span>
        <button
          type="button"
          aria-label={`Increase ${label}`}
          onClick={() => updateQuantity(item.key, item.quantity + 1)}
        >
          +
        </button>
      </div>
    </div>
  );
}

export function ProductCard({ product }: { product: Product }) {
  const { addItem, items, settings } = useStore();
  const isLamp = product.category === "lamps" || product.supportsVipPass;
  const defaultKey = defaultBagKey(product);
  const vipKey = vipBagKey(product);
  const defaultItem = items.find((entry) => entry.key === defaultKey);
  const vipItem = items.find((entry) => entry.key === vipKey);
  const vipPrice = product.vipPassPriceKes ?? 500;

  function addDefault() {
    const variant = defaultVariant(product);
    addItem({
      key: defaultKey,
      productId: product.id,
      slug: product.slug,
      name: product.name,
      imageUrl: product.imageUrl,
      unitPriceKes: product.priceKes,
      variantLabel: variant.label,
      kind: variant.kind,
      preorderNote: isLamp ? "Batch 01 pre-order — ships in 14 days" : undefined,
    });
  }

  function addVipPass() {
    addItem({
      key: vipKey,
      productId: product.id,
      slug: product.slug,
      name: `${product.name} — VIP Reservation Pass`,
      imageUrl: product.imageUrl,
      unitPriceKes: vipPrice,
      variantLabel: "KES 500 refundable VIP pass",
      kind: "vip-pass",
      preorderNote: "Batch 01 pre-order — ships in 14 days. Pass refunded if cancelled before dispatch.",
    });
  }

  return (
    <article className="card" data-testid={`product-card-${product.slug}`}>
      <Link className="card-media" href={`/product/${product.slug}`} aria-label={`${product.name} details`}>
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
        <p className="muted card-copy">{product.description}</p>
        <p className="note">{product.availability}</p>
        {isLamp ? (
          <p className="note">
            {settings.batchRemaining} of {settings.batchTotal} remaining · VIP pass {formatKes(vipPrice)}
          </p>
        ) : null}

        <div className="card-actions">
          {defaultItem ? (
            <QuantityStepper
              item={defaultItem}
              label={product.name}
              testId={`card-stepper-${product.slug}`}
            />
          ) : (
            <button
              className="btn btn-amber btn-block"
              type="button"
              data-testid={`add-to-bag-${product.slug}`}
              onClick={addDefault}
            >
              {isLamp ? `Add to Bag (${formatKes(product.priceKes)})` : "Add to Bag"}
            </button>
          )}

          {isLamp ? (
            vipItem ? (
              <QuantityStepper
                item={vipItem}
                label={`${product.name} VIP pass`}
                testId={`card-vip-stepper-${product.slug}`}
              />
            ) : (
              <button
                className="btn btn-block"
                type="button"
                data-testid={`reserve-vip-${product.slug}`}
                onClick={addVipPass}
              >
                Reserve VIP Pass ({formatKes(vipPrice)})
              </button>
            )
          ) : null}

          <Link className="details-link" href={`/product/${product.slug}`}>
            Details
          </Link>
        </div>
      </div>
    </article>
  );
}
