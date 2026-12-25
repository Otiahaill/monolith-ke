export type B2BPackId = "candle-pack" | "space-glow";

export type B2BPack = {
  id: string;
  slug: string;
  name: string;
  priceKes: number;
  badge: string;
  description: string;
  imageUrl: string;
  imageAlt: string;
  enquiryKind: B2BPackId;
};

export const B2B_PACKS: B2BPack[] = [
  {
    id: "b2b_candle_pack",
    slug: "10-piece-concrete-candle-pack",
    name: "10-Piece Concrete Candle Pack",
    priceKes: 15000,
    badge: "In Stock · Hospitality Pack",
    description:
      "Ten hand-cast concrete candles for hotels, restaurants, Airbnbs, and corporate gifting. Complimentary Nairobi delivery, custom kraft-wrap stickers, and a KRA / eTIMS invoice.",
    imageUrl: "/images/products/candle-trio.jpg",
    imageAlt: "Concrete candle pack for hospitality",
    enquiryKind: "candle-pack",
  },
  {
    id: "b2b_space_glow",
    slug: "space-glow-pack",
    name: "Space Glow Pack",
    priceKes: 32000,
    badge: "Batch 01 · Full Room Scheme",
    description:
      "Six concrete Edison lamps and six concrete pillar candles for a full room scheme. Complimentary Nairobi delivery and a KRA / eTIMS invoice.",
    imageUrl: "/images/products/cube-cylinder-lamps.jpg",
    imageAlt: "Space Glow Pack lamps and candles",
    enquiryKind: "space-glow",
  },
];
