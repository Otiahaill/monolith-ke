export function formatKes(amount: number): string {
  return `KES ${amount.toLocaleString("en-KE")}`;
}

export function deliveryFeeKes(
  option: "nairobi" | "upcountry" | "pickup",
  subtotalKes: number,
): number {
  if (option === "pickup") return 0;
  if (option === "upcountry") return 450;
  return subtotalKes >= 4500 ? 0 : 300;
}

export function deliveryLabel(
  option: "nairobi" | "upcountry" | "pickup",
  subtotalKes: number,
): string {
  if (option === "pickup") return "Nairobi Studio Pickup (Free)";
  if (option === "upcountry") return "Nairobi Outskirts / Upcountry (KES 450)";
  const fee = deliveryFeeKes("nairobi", subtotalKes);
  return fee === 0
    ? "Core Nairobi Delivery (FREE)"
    : "Core Nairobi Delivery (KES 300)";
}
