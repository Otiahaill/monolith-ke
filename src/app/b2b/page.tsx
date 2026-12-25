import type { Metadata } from "next";
import { B2BPackGrid, B2BSampleCard } from "@/components/B2BPacks";

export const metadata: Metadata = {
  title: "B2B & Hospitality",
  description:
    "Trade packs for hotels, restaurants, and corporate gifting. 10-piece candle pack KES 15,000. Space Glow Pack KES 32,000.",
};

export default function B2BPage() {
  return (
    <main id="main" className="wrap section">
      <p className="eyebrow">Hospitality &amp; gifting</p>
      <h1>Light for rooms that host.</h1>
      <p className="lede">
        Add one or more packs to the bag and complete purchase on WhatsApp, or enquire directly.
        Complimentary Nairobi delivery on both packs. Custom kraft-wrap logo stickers on the candle
        pack. Formal business / eTIMS invoices offer about a 30% KRA corporate tax shield for Kenyan
        companies.
      </p>

      <div style={{ marginTop: 32 }}>
        <B2BPackGrid />
      </div>

      <B2BSampleCard />
    </main>
  );
}
