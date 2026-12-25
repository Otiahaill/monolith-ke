import type { Metadata } from "next";
import { formatKes } from "@/lib/money";
import { getSettings } from "@/lib/storage";
import { b2bEnquiryMessage, whatsappHref } from "@/lib/whatsapp";

export const metadata: Metadata = {
  title: "B2B & Hospitality",
  description:
    "Trade packs for hotels, restaurants, and corporate gifting. 10-piece candle pack KES 15,000. Space Glow Pack KES 32,000.",
};

export default async function B2BPage() {
  const settings = await getSettings();
  const candlePack = whatsappHref(settings.whatsappNumber, b2bEnquiryMessage("candle-pack"));
  const spaceGlow = whatsappHref(settings.whatsappNumber, b2bEnquiryMessage("space-glow"));
  const sample = whatsappHref(settings.whatsappNumber, b2bEnquiryMessage("sample"));

  return (
    <main id="main" className="wrap section">
      <p className="eyebrow">Hospitality &amp; gifting</p>
      <h1>Light for rooms that host.</h1>
      <p className="lede">
        Complimentary Nairobi delivery on both packs. Custom kraft-wrap logo stickers on the candle
        pack. Formal business / eTIMS invoices offer about a 30% KRA corporate tax shield for Kenyan
        companies.
      </p>

      <div className="grid" style={{ marginTop: 32 }}>
        <article className="card">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/products/candle-trio.jpg" alt="Concrete candle pack for hospitality" />
          <div className="card-body">
            <span className="badge">In Stock</span>
            <h2>10-Piece Concrete Candle Pack</h2>
            <p className="price">{formatKes(15000)}</p>
            <p className="muted">
              Ten hand-cast concrete candles for hotels, restaurants, and corporate gifting.
              Complimentary Nairobi delivery and custom kraft-wrap stickers included.
            </p>
            <a className="btn btn-amber" data-testid="b2b-candle-pack" href={candlePack} target="_blank" rel="noreferrer">
              Enquire on WhatsApp
            </a>
          </div>
        </article>
        <article className="card">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/products/cube-cylinder-lamps.jpg" alt="Space Glow Pack lamps and candles" />
          <div className="card-body">
            <span className="badge">Batch 01</span>
            <h2>Space Glow Pack</h2>
            <p className="price">{formatKes(32000)}</p>
            <p className="muted">
              Six concrete Edison lamps and six concrete pillar candles for a full room scheme.
              Complimentary Nairobi delivery included.
            </p>
            <a className="btn btn-amber" data-testid="b2b-space-glow" href={spaceGlow} target="_blank" rel="noreferrer">
              Enquire on WhatsApp
            </a>
          </div>
        </article>
      </div>

      <article className="panel" style={{ marginTop: 24 }}>
        <h2>Try 1 Sample in Your Space — Free If You Order 10+</h2>
        <p className="muted">
          Book one sample for a hotel, restaurant, office, or residence. If you then order 10 or more
          pieces, the sample is free.
        </p>
        <a className="btn btn-amber" data-testid="b2b-sample" href={sample} target="_blank" rel="noreferrer">
          Request a sample on WhatsApp
        </a>
      </article>
    </main>
  );
}
