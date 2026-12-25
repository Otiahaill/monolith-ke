export type ProductCategory = "candles" | "lamps" | "b2b";

export type Product = {
  id: string;
  slug: string;
  name: string;
  category: ProductCategory;
  priceKes: number;
  pairPriceKes: number | null;
  description: string;
  badge: string;
  availability: string;
  stock: number;
  imageUrl: string;
  imageAlt: string;
  supportsVipPass: boolean;
  vipPassPriceKes: number | null;
  sortOrder: number;
  active: boolean;
  createdAt: string;
  updatedAt: string;
};

export type StoreSettings = {
  whatsappNumber: string;
  batchRemaining: number;
  batchTotal: number;
};

export type BagItem = {
  key: string;
  productId: string;
  slug: string;
  name: string;
  imageUrl: string;
  unitPriceKes: number;
  quantity: number;
  variantLabel: string;
  kind: "product" | "pair" | "trio" | "lamp" | "vip-pass";
  preorderNote?: string;
};

export type DeliveryOptionId = "nairobi" | "upcountry" | "pickup";

export type DeliveryOption = {
  id: DeliveryOptionId;
  label: string;
  feeKes: number;
};

export type ProductInput = {
  name: string;
  slug: string;
  category: ProductCategory;
  priceKes: number;
  pairPriceKes?: number | null;
  description: string;
  badge: string;
  availability: string;
  stock: number;
  imageUrl: string;
  imageAlt?: string;
  supportsVipPass?: boolean;
  vipPassPriceKes?: number | null;
  sortOrder: number;
  active?: boolean;
};
