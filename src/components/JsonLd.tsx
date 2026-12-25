import { FAQ_ITEMS } from "@/lib/constants";
import { getSiteUrl } from "@/lib/site";
import type { Product } from "@/lib/types";

export function JsonLd({ products }: { products: Product[] }) {
  const siteUrl = getSiteUrl();
  const data = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["Organization", "LocalBusiness"],
        "@id": `${siteUrl}/#studio`,
        name: "Monolith KE",
        description:
          "Nairobi studio making hand-cast concrete candles and Edison filament lamps. Light and burning light.",
        url: siteUrl,
        image: `${siteUrl}/og-monolith.png`,
        logo: `${siteUrl}/monolith-ke-logo.png`,
        telephone: "+254743937222",
        priceRange: "KES",
        currenciesAccepted: "KES",
        areaServed: ["Nairobi", "Kenya"],
        address: {
          "@type": "PostalAddress",
          addressLocality: "Nairobi",
          addressCountry: "KE",
        },
      },
      {
        "@type": "FAQPage",
        mainEntity: FAQ_ITEMS.map((item) => ({
          "@type": "Question",
          name: item.question,
          acceptedAnswer: { "@type": "Answer", text: item.answer },
        })),
      },
      ...products.map((product) => ({
        "@type": "Product",
        name: product.name,
        description: product.description,
        image: `${siteUrl}${product.imageUrl}`,
        sku: product.id,
        brand: { "@type": "Brand", name: "Monolith KE" },
        offers: {
          "@type": "Offer",
          priceCurrency: "KES",
          price: product.priceKes,
          availability: product.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/PreOrder",
          url: `${siteUrl}/product/${product.slug}`,
        },
      })),
    ],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}
