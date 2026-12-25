import Link from "next/link";
import { BrandMark } from "./BrandMark";

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="wrap footer-grid">
        <div>
          <BrandMark className="footer-mark" />
          <p className="serif" style={{ fontSize: 28, color: "var(--ink)", margin: "0 0 8px" }}>
            Monolith KE
          </p>
          <p>Hand-cast concrete lighting and candles. Studio Nairobi.</p>
          <p>Now do you see it.</p>
        </div>
        <div>
          <p>Shop</p>
          <p>
            <Link href="/#candles">Candles</Link>
          </p>
          <p>
            <Link href="/#lamps">Lamps</Link>
          </p>
          <p>
            <Link href="/b2b">B2B &amp; Hospitality</Link>
          </p>
        </div>
        <div>
          <p>Studio</p>
          <p>
            <Link href="/craft">Craft &amp; Refills</Link>
          </p>
          <p>
            <Link href="/faq">FAQ</Link>
          </p>
          <p>
            <Link href="/admin">Studio manager</Link>
          </p>
          <p>Nairobi, Kenya · Prices in KES</p>
        </div>
      </div>
    </footer>
  );
}
