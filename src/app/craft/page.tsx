import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Craft & Refills",
};

export default function CraftPage() {
  return (
    <main id="main" className="wrap section">
      <p className="eyebrow">The studio</p>
      <h1>Cast once. Burn, then refill.</h1>
      <div className="stack" style={{ marginTop: 24 }}>
        <article className="panel">
          <h2>Hand-cast concrete</h2>
          <p className="muted">
            Each candle vessel and lamp body is cast in the Nairobi studio using reusable moulds.
            The surface keeps the pores, the weight, and the quiet of raw concrete. Wax and filament
            are replaceable. The object is not.
          </p>
        </article>
        <article className="panel">
          <h2>Guarantees</h2>
          <p className="muted">Candles: 48-hour breakage replacement if a piece arrives damaged.</p>
          <p className="muted">Lamps: six-month local technician wiring guarantee.</p>
        </article>
        <article className="panel">
          <h2>Wax refill programme</h2>
          <p className="muted">
            Buy the concrete once, refill forever. When the wax is spent, return or message the
            studio for a discounted refill. Current refill pricing is confirmed on WhatsApp.
          </p>
        </article>
      </div>
    </main>
  );
}
