import { MPESA_NOTE } from "./constants";
import { deliveryLabel, formatKes } from "./money";
import type { BagItem, DeliveryOptionId } from "./types";

export function digitsOnly(value: string): string {
  return value.replace(/\D/g, "");
}

export function whatsappHref(number: string, text?: string): string {
  const digits = digitsOnly(number) || "254743937222";
  const base = `https://wa.me/${digits}`;
  if (!text) return base;
  return `${base}?text=${encodeURIComponent(text)}`;
}

export function buildOrderMessage(input: {
  items: BagItem[];
  delivery: DeliveryOptionId;
  subtotalKes: number;
  deliveryKes: number;
  totalKes: number;
  customerName?: string;
  deliveryArea?: string;
}): string {
  const lines = [
    "Hello Monolith KE,",
    "",
    "I would like to complete this order:",
    "",
    ...input.items.map((item, index) => {
      const line = item.unitPriceKes * item.quantity;
      const variant = item.variantLabel ? ` (${item.variantLabel})` : "";
      const note = item.preorderNote ? ` — ${item.preorderNote}` : "";
      return `${index + 1}. ${item.name}${variant} × ${item.quantity} — ${formatKes(line)}${note}`;
    }),
    "",
    `Delivery: ${deliveryLabel(input.delivery, input.subtotalKes)}`,
    `Subtotal: ${formatKes(input.subtotalKes)}`,
    `Delivery fee: ${input.deliveryKes === 0 ? "Free" : formatKes(input.deliveryKes)}`,
    `Grand total: ${formatKes(input.totalKes)}`,
  ];

  if (input.customerName?.trim()) {
    lines.push(`Name: ${input.customerName.trim()}`);
  }
  if (input.deliveryArea?.trim()) {
    lines.push(`Delivery area: ${input.deliveryArea.trim()}`);
  }

  lines.push("", MPESA_NOTE + ".");
  return lines.join("\n");
}

export function b2bEnquiryMessage(kind: "candle-pack" | "space-glow" | "sample"): string {
  if (kind === "candle-pack") {
    return "Hello Monolith KE, I would like to enquire about the 10-Piece Concrete Candle Pack at KES 15,000. Please include complimentary Nairobi delivery and a KRA / eTIMS invoice.";
  }
  if (kind === "space-glow") {
    return "Hello Monolith KE, I would like to enquire about the Space Glow Pack (6 concrete Edison lamps + 6 concrete pillar candles) at KES 32,000. Please include complimentary Nairobi delivery and a KRA / eTIMS invoice.";
  }
  return "Hello Monolith KE, I would like to try 1 sample in my space. I understand the sample is free if I order 10 or more pieces, with complimentary Nairobi delivery and a KRA / eTIMS invoice on the full order.";
}
