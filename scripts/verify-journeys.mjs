import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";

const BASE = process.env.BASE_URL || "http://127.0.0.1:3000";
const results = [];

function record(name, ok, detail) {
  results.push({ name, ok, detail });
  console.log(`${ok ? "PASS" : "FAIL"} ${name}${detail ? ` — ${detail}` : ""}`);
}

function decodeWhatsApp(href) {
  const url = new URL(href);
  return {
    host: url.host,
    phone: url.pathname.replace("/", ""),
    text: url.searchParams.get("text") || "",
  };
}

async function addCandle(page, name) {
  const card = page.locator("article.card", { hasText: name }).first();
  await card.getByRole("button", { name: "Add to Bag" }).click();
}

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });

try {
  // Journey 1: B2C multi-item candle buyer
  await page.goto(BASE, { waitUntil: "networkidle" });
  await page.evaluate(() => localStorage.removeItem("monolith-bag"));
  await page.reload({ waitUntil: "networkidle" });

  const floatingBefore = await page.getByTestId("floating-bag").count();
  record("J1 floating bag hidden when empty", floatingBefore === 0);

  await addCandle(page, "Raw Diagonal Concrete Pillar Candle");
  await addCandle(page, "Obsidian Fracture Concrete Cube Candle");

  const pill = page.getByTestId("floating-bag");
  await pill.waitFor({ state: "visible" });
  const pillText = (await pill.innerText()).replace(/\s+/g, " ");
  record(
    "J1 floating Bag pill",
    pillText.includes("Bag (2)") && pillText.includes("Complete Purchase"),
    pillText,
  );

  await pill.click();
  const drawer = page.getByTestId("bag-drawer");
  await drawer.waitFor({ state: "visible" });
  const drawerText = await drawer.innerText();
  record(
    "J1 drawer lists both candles",
    drawerText.includes("Raw Diagonal Concrete Pillar Candle") &&
      drawerText.includes("Obsidian Fracture Concrete Cube Candle"),
  );

  const totalsUnder = await page.getByTestId("bag-totals").innerText();
  record(
    "J1 Nairobi delivery KES 300 under 4,500",
    totalsUnder.includes("KES 3,800") && totalsUnder.includes("KES 300") && totalsUnder.includes("KES 4,100"),
    totalsUnder.replace(/\s+/g, " "),
  );

  const waHref = await page.getByTestId("complete-purchase-whatsapp").getAttribute("href");
  const wa = decodeWhatsApp(waHref);
  record(
    "J1 WhatsApp URL",
    wa.host === "wa.me" &&
      wa.phone === "254743937222" &&
      wa.text.includes("Raw Diagonal Concrete Pillar Candle") &&
      wa.text.includes("Obsidian Fracture Concrete Cube Candle") &&
      wa.text.includes("KES 4,100") &&
      wa.text.includes("Hemprod Enterprises"),
    `${wa.host}/${wa.phone}`,
  );

  await page.goto(`${BASE}/product/monolith-concrete-candle-trio`, { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Add to Bag" }).click();
  await page.getByTestId("floating-bag").click();
  const totalsFree = await page.getByTestId("bag-totals").innerText();
  record(
    "J1 Nairobi delivery FREE at/above 4,500",
    totalsFree.includes("KES 8,400") && /Delivery:\s*Free/.test(totalsFree),
    totalsFree.replace(/\s+/g, " "),
  );

  // Journey 2: Batch 01 lamp / VIP pass
  await page.evaluate(() => localStorage.removeItem("monolith-bag"));
  await page.goto(`${BASE}/product/cube-cylinder-concrete-edison-lamp`, { waitUntil: "networkidle" });
  const lampPage = await page.locator("main").innerText();
  record("J2 14-day pre-order note on product", lampPage.includes("ships in 14 days"));
  await page.getByTestId("vip-pass-option").click();
  await page.getByRole("button", { name: "Add to Bag" }).click();
  const lampPill = await page.getByTestId("floating-bag").innerText();
  record("J2 VIP pass added to bag", lampPill.includes("Bag (1)") && lampPill.includes("KES 500"), lampPill);
  await page.getByTestId("floating-bag").click();
  const lampDrawer = await page.getByTestId("bag-drawer").innerText();
  record("J2 drawer shows 14-day pre-order note", lampDrawer.includes("ships in 14 days"));
  const lampWa = decodeWhatsApp(await page.getByTestId("complete-purchase-whatsapp").getAttribute("href"));
  record(
    "J2 WhatsApp VIP pass message",
    lampWa.phone === "254743937222" &&
      lampWa.text.includes("VIP") &&
      lampWa.text.includes("14 days") &&
      lampWa.text.includes("KES 500"),
  );

  // Journey 3: B2B
  await page.goto(`${BASE}/b2b`, { waitUntil: "networkidle" });
  const b2b = await page.locator("main").innerText();
  record(
    "J3 B2B packs and sample CTA",
    b2b.includes("10-Piece Concrete Candle Pack") &&
      b2b.includes("KES 15,000") &&
      b2b.includes("Space Glow Pack") &&
      b2b.includes("KES 32,000") &&
      b2b.includes("Try 1 Sample in Your Space"),
  );
  for (const [id, label] of [
    ["b2b-candle-pack", "candle pack"],
    ["b2b-space-glow", "space glow"],
    ["b2b-sample", "sample"],
  ]) {
    const href = await page.getByTestId(id).getAttribute("href");
    const parsed = decodeWhatsApp(href);
    record(
      `J3 WhatsApp ${label} link`,
      parsed.host === "wa.me" && parsed.phone === "254743937222" && parsed.text.length > 20,
      parsed.text.slice(0, 80),
    );
  }

  // Journey 4: Admin
  await page.goto(`${BASE}/admin`, { waitUntil: "networkidle" });
  await page.locator('input[name="passcode"]').fill("monolith-admin-2026");
  await Promise.all([
    page.waitForURL("**/admin"),
    page.getByRole("button", { name: "Sign in" }).click(),
  ]);
  await page.getByRole("button", { name: "Create product" }).waitFor();
  record("J4 admin login", await page.getByRole("button", { name: "Create product" }).isVisible());

  const uploadPath = path.join(process.cwd(), "public/images/products/raw-diagonal-pillar.jpg");
  await page.getByLabel("Name").fill("Journey Test Vessel");
  await page.getByLabel("Slug").fill("journey-test-vessel");
  await page.getByLabel("Description").fill("Temporary studio piece used to verify admin create, edit, and image upload.");
  await page.getByLabel("Badge").fill("Studio Test");
  await page.getByTestId("admin-upload").setInputFiles(uploadPath);
  await page.waitForTimeout(800);
  const imageUrl = await page.getByLabel("Image URL").inputValue();
  record("J4 image upload", imageUrl.startsWith("/api/media/"), imageUrl);
  await page.getByRole("button", { name: "Create product" }).click();
  await page.getByTestId("admin-row-journey-test-vessel").waitFor();
  record("J4 product created", true);

  await page.getByTestId("admin-row-journey-test-vessel").getByRole("button", { name: "Edit" }).click();
  await page.getByLabel("Name").fill("Journey Test Vessel Edited");
  await page.getByRole("button", { name: "Save changes" }).click();
  await page.getByText("Journey Test Vessel Edited").waitFor();
  record("J4 product edited", true);

  page.once("dialog", (dialog) => dialog.accept());
  await page.getByTestId("admin-row-raw-diagonal-concrete-pillar-candle").getByRole("button", { name: "Delete" }).click();
  await page.waitForTimeout(500);
  const deletedGone = (await page.getByTestId("admin-row-raw-diagonal-concrete-pillar-candle").count()) === 0;
  record("J4 seeded placeholder deleted", deletedGone);

  await page.goto(BASE, { waitUntil: "networkidle" });
  const homeAfter = await page.locator("main").innerText();
  record(
    "J4 storefront reflects admin changes",
    homeAfter.includes("Journey Test Vessel Edited") &&
      !homeAfter.includes("Raw Diagonal Concrete Pillar Candle"),
  );

  const media = await page.request.get(`${BASE}${imageUrl}`);
  record("J4 uploaded media served", media.ok() && (media.headers()["content-type"] || "").startsWith("image/"));
} catch (error) {
  record("Unhandled journey error", false, error instanceof Error ? error.message : String(error));
} finally {
  await browser.close();
}

const failed = results.filter((item) => !item.ok);
fs.writeFileSync("/tmp/journey-results.json", JSON.stringify({ results, failed: failed.length }, null, 2));
if (failed.length) {
  console.error(`\n${failed.length} journey check(s) failed`);
  process.exit(1);
}
console.log("\nAll journey checks passed");
