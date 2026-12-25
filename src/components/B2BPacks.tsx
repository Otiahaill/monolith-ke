"use client";

import { B2B_PACKS, type B2BPack } from "@/lib/b2b";
import { formatKes } from "@/lib/money";
import type { BagItem } from "@/lib/types";
import { b2bEnquiryMessage, whatsappHref } from "@/lib/whatsapp";
import { useStore } from "./StoreProvider";

function packBagKey(pack: B2BPack) {
  return `${pack.id}:pack`;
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

function B2BPackCard({ pack }: { pack: B2BPack }) {
  const { addItem, items, settings } = useStore();
  const bagKey = packBagKey(pack);
  const bagItem = items.find((entry) => entry.key === bagKey);
  const enquireHref = whatsappHref(settings.whatsappNumber, b2bEnquiryMessage(pack.enquiryKind));
  const enquireTestId = pack.enquiryKind === "candle-pack" ? "b2b-candle-pack" : "b2b-space-glow";

  function addPack() {
    addItem({
      key: bagKey,
      productId: pack.id,
      slug: pack.slug,
      name: pack.name,
      imageUrl: pack.imageUrl,
      unitPriceKes: pack.priceKes,
      variantLabel: "Hospitality pack",
      kind: "product",
      preorderNote: "Complimentary Nairobi delivery · KRA / eTIMS invoice",
    });
  }

  return (
    <article className="card" data-testid={`b2b-card-${pack.slug}`}>
      <div className="card-media">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={pack.imageUrl} alt={pack.imageAlt} />
      </div>
      <div className="card-body">
        <span className="badge">{pack.badge}</span>
        <h3>{pack.name}</h3>
        <p className="price">{formatKes(pack.priceKes)}</p>
        <p className="muted">{pack.description}</p>
        <div className="card-actions">
          {bagItem ? (
            <QuantityStepper
              item={bagItem}
              label={pack.name}
              testId={`card-stepper-${pack.slug}`}
            />
          ) : (
            <button
              className="btn btn-amber btn-block"
              type="button"
              data-testid={`add-pack-${pack.slug}`}
              onClick={addPack}
            >
              Add Pack to Bag
            </button>
          )}
          <a
            className="btn btn-block"
            data-testid={enquireTestId}
            href={enquireHref}
            target="_blank"
            rel="noreferrer"
          >
            Enquire on WhatsApp
          </a>
        </div>
      </div>
    </article>
  );
}

export function B2BSampleCard() {
  const { settings } = useStore();
  const sampleHref = whatsappHref(settings.whatsappNumber, b2bEnquiryMessage("sample"));

  return (
    <article className="panel b2b-sample" data-testid="b2b-sample-card">
      <p className="eyebrow">Hospitality sample</p>
      <h2>Try 1 Sample in Your Space — Free If You Order 10+</h2>
      <p className="muted">
        Book one sample for a hotel, restaurant, office, Airbnb, or residence. If you then order 10
        or more pieces, the sample is free. Complimentary Nairobi delivery and a KRA / eTIMS invoice
        apply when you place the full order.
      </p>
      <a
        className="btn btn-amber"
        data-testid="b2b-sample"
        href={sampleHref}
        target="_blank"
        rel="noreferrer"
      >
        Request a sample on WhatsApp
      </a>
    </article>
  );
}

export function B2BPackGrid() {
  return (
    <div className="b2b-grid">
      {B2B_PACKS.map((pack) => (
        <B2BPackCard key={pack.id} pack={pack} />
      ))}
    </div>
  );
}
