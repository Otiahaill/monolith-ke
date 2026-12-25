import type { Metadata } from "next";
import { FAQ_ITEMS } from "@/lib/constants";

export const metadata: Metadata = {
  title: "FAQ",
};

export default function FaqPage() {
  return (
    <main id="main" className="wrap section">
      <p className="eyebrow">Studio notes</p>
      <h1>Frequently asked questions</h1>
      <div className="faq-list" style={{ marginTop: 24 }}>
        {FAQ_ITEMS.map((item) => (
          <details key={item.question}>
            <summary>{item.question}</summary>
            <p className="muted">{item.answer}</p>
          </details>
        ))}
      </div>
    </main>
  );
}
