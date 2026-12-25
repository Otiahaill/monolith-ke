"use client";

import { useMemo, useState } from "react";
import { formatKes } from "@/lib/money";
import type { Product } from "@/lib/types";
import { useStore } from "./StoreProvider";

export function ProductPurchase({ product }: { product: Product }) {
  const { addItem } = useStore();
  const [quantity, setQuantity] = useState(1);
  const [pack, setPack] = useState<"pair" | "trio">(product.pairPriceKes ? "trio" : "trio");
  const [lampChoice, setLampChoice] = useState<"lamp" | "vip-pass">("lamp");

  const unitPrice = useMemo(() => {
    if (product.pairPriceKes && pack === "pair") return product.pairPriceKes;
    if (product.supportsVipPass && lampChoice === "vip-pass") {
      return product.vipPassPriceKes ?? 500;
    }
    return product.priceKes;
  }, [lampChoice, pack, product]);

  function addToBag() {
    if (product.pairPriceKes) {
      addItem({
        key: `${product.id}:${pack}`,
        productId: product.id,
        slug: product.slug,
        name: product.name,
        imageUrl: product.imageUrl,
        unitPriceKes: unitPrice,
        variantLabel: pack === "pair" ? "Pair" : "Trio",
        kind: pack,
        quantity,
      });
      return;
    }
    if (product.supportsVipPass && lampChoice === "vip-pass") {
      addItem({
        key: `${product.id}:vip-pass`,
        productId: product.id,
        slug: product.slug,
        name: `${product.name} — VIP Reservation Pass`,
        imageUrl: product.imageUrl,
        unitPriceKes: unitPrice,
        variantLabel: "KES 500 refundable VIP pass",
        kind: "vip-pass",
        quantity,
        preorderNote: "Batch 01 pre-order — ships in 14 days. Pass refunded if cancelled before dispatch.",
      });
      return;
    }
    const pairOrTrio =
      product.slug === "monolith-concrete-candle-pair"
        ? { label: "Pair of 2", kind: "pair" as const }
        : product.slug === "monolith-concrete-candle-trio"
          ? { label: "Trio of 3", kind: "trio" as const }
          : null;
    addItem({
      key: `${product.id}:default`,
      productId: product.id,
      slug: product.slug,
      name: product.name,
      imageUrl: product.imageUrl,
      unitPriceKes: unitPrice,
      variantLabel: product.supportsVipPass
        ? "Full lamp"
        : pairOrTrio?.label ?? "Standard",
      kind: product.supportsVipPass ? "lamp" : pairOrTrio?.kind ?? "product",
      quantity,
      preorderNote: product.supportsVipPass ? "Batch 01 pre-order — ships in 14 days" : undefined,
    });
  }

  return (
    <div className="stack">
      {product.pairPriceKes ? (
        <div className="stack">
          <span>Purchase</span>
          <div className="cta-row">
            <button
              className={`chip ${pack === "pair" ? "active" : ""}`}
              type="button"
              onClick={() => setPack("pair")}
            >
              Pair {formatKes(product.pairPriceKes)}
            </button>
            <button
              className={`chip ${pack === "trio" ? "active" : ""}`}
              type="button"
              onClick={() => setPack("trio")}
            >
              Trio {formatKes(product.priceKes)}
            </button>
          </div>
        </div>
      ) : null}

      {product.supportsVipPass ? (
        <div className="stack">
          <span>Reservation</span>
          <div className="cta-row">
            <button
              className={`chip ${lampChoice === "lamp" ? "active" : ""}`}
              type="button"
              onClick={() => setLampChoice("lamp")}
            >
              Full lamp {formatKes(product.priceKes)}
            </button>
            <button
              className={`chip ${lampChoice === "vip-pass" ? "active" : ""}`}
              type="button"
              data-testid="vip-pass-option"
              onClick={() => setLampChoice("vip-pass")}
            >
              VIP pass {formatKes(product.vipPassPriceKes ?? 500)}
            </button>
          </div>
          <p className="note">
            The KES 500 pass locks one Batch 01 piece and unlocks a KES 500 founding discount.
            Instant M-Pesa refund if cancelled before dispatch. Ships in 14 days.
          </p>
        </div>
      ) : null}

      <div className="qty">
        <button type="button" onClick={() => setQuantity((value) => Math.max(1, value - 1))}>
          −
        </button>
        <span>{quantity}</span>
        <button type="button" onClick={() => setQuantity((value) => value + 1)}>
          +
        </button>
      </div>
      <button className="btn btn-amber btn-block" type="button" onClick={addToBag}>
        Add to Bag
      </button>
    </div>
  );
}
