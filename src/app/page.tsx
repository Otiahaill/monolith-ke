import Link from "next/link";
import { B2BPackGrid, B2BSampleCard } from "@/components/B2BPacks";
import { ProductCard } from "@/components/ProductCard";
import { FAQ_ITEMS } from "@/lib/constants";
import { getSettings, listProducts } from "@/lib/storage";

export default async function HomePage() {
  const [products, settings] = await Promise.all([listProducts(), getSettings()]);
  const candles = products.filter((product) => product.category === "candles");
  const lamps = products.filter((product) => product.category === "lamps");

  return (
    <main id="main">
      <section className="wrap hero">
        <div>
          <p className="eyebrow">Studio Nairobi</p>
          <h1>Light &amp; Burning Light.</h1>
          <p className="lede">
            Hand-cast architectural concrete candles and Edison filament lamps. Studio Nairobi.
            NOW DO YOU SEE IT.
          </p>
          <div className="cta-row">
            <a className="btn btn-amber" href="#candles">
              Shop Concrete Candles (48h Nairobi Delivery)
            </a>
            <a className="btn" href="#lamps">
              Reserve Batch 01 Lamp (KES 500 Pass)
            </a>
          </div>
        </div>
        <div className="hero-visual">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/products/cube-cylinder-lamps.jpg"
            alt="Raw concrete cube and cylinder Edison lamps with warm glowing filament bulbs"
          />
        </div>
      </section>

      <section className="section" id="candles">
        <div className="wrap">
          <div className="section-head">
            <div>
              <p className="eyebrow">Ready to ship</p>
              <h2>Concrete pillar candles</h2>
            </div>
            <p className="muted">
              Singles from KES 1,800. Pair of 2 is KES 3,200. Trio of 3 is KES 4,600. Kraft wrap
              and three signature stickers.
            </p>
          </div>
          <div className="grid">
            {candles.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      <section className="section" id="lamps">
        <div className="wrap">
          <div className="section-head">
            <div>
              <p className="eyebrow">Founding Batch 01</p>
              <h2>Edison filament lamps</h2>
            </div>
            <p className="muted">
              Strictly {settings.batchTotal} pieces · {settings.batchRemaining} of {settings.batchTotal}{" "}
              remaining · Ships in 14 days · from KES 4,500 or a KES 500 VIP pass
            </p>
          </div>
          <div className="grid">
            {lamps.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      <section className="section" id="b2b">
        <div className="wrap">
          <div className="section-head">
            <div>
              <p className="eyebrow">Hospitality</p>
              <h2>B2B packs for rooms that stay lit</h2>
            </div>
            <p className="muted">
              Add a pack to the bag, or enquire on WhatsApp. Complimentary Nairobi delivery and
              KRA / eTIMS invoices on every hospitality order.
            </p>
          </div>
          <B2BPackGrid />
          <B2BSampleCard />
          <p className="b2b-more">
            <Link className="text-link" href="/b2b">
              Open the full B2B &amp; Hospitality page
            </Link>
          </p>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <article className="panel">
            <p className="eyebrow">Keep the vessel</p>
            <h3>Craft, guarantees, refills</h3>
            <p>
              48-hour breakage replacement, a six-month wiring guarantee, and a wax refill
              programme. Buy the concrete once, refill forever.
            </p>
            <Link className="btn" href="/craft">
              Read the studio notes
            </Link>
          </article>
        </div>
      </section>

      <section className="section" id="faq">
        <div className="wrap">
          <div className="section-head">
            <h2>Nairobi FAQ</h2>
            <Link className="text-link" href="/faq">
              All questions
            </Link>
          </div>
          <div className="faq-list">
            {FAQ_ITEMS.slice(0, 4).map((item) => (
              <details key={item.question}>
                <summary>{item.question}</summary>
                <p className="muted">{item.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
