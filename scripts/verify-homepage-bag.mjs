import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";

const BASE = process.env.BASE_URL || "http://127.0.0.1:3000";
const ARTIFACTS = process.env.ARTIFACTS_DIR || "/opt/cursor/artifacts";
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

function pathnameOf(page) {
  return new URL(page.url()).pathname;
}

async function assertHome(page, label) {
  const pathname = pathnameOf(page);
  record(`${label} stays on /`, pathname === "/", page.url());
}

async function clearBag(page) {
  await page.goto(BASE, { waitUntil: "networkidle" });
  await page.evaluate(() => localStorage.removeItem("monolith-bag"));
  await page.reload({ waitUntil: "networkidle" });
}

async function runJourney(browser, viewport, label) {
  const page = await browser.newPage({ viewport });
  page.setDefaultTimeout(15000);

  try {
    await clearBag(page);
    await assertHome(page, `${label} load`);

    const diagonal = page.getByTestId("product-card-raw-diagonal-concrete-pillar-candle");
    await diagonal.scrollIntoViewIfNeeded();
    await diagonal.getByRole("button", { name: "Add to Bag" }).click();
    await assertHome(page, `${label} after first add`);

    const stepper = diagonal.getByTestId("card-stepper-raw-diagonal-concrete-pillar-candle");
    await stepper.waitFor({ state: "visible" });
    const stepperText = (await stepper.innerText()).replace(/\s+/g, " ");
    record(
      `${label} inline stepper after add`,
      stepperText.includes("In Bag") && stepperText.includes("−") && stepperText.includes("1") && stepperText.includes("+"),
      stepperText,
    );

    const pill = page.getByTestId("floating-bag");
    await pill.waitFor({ state: "visible" });
    const firstPill = (await pill.innerText()).replace(/\s+/g, " ");
    record(
      `${label} floating bag after first add`,
      firstPill.includes("Bag (1)") && firstPill.includes("KES 1,800") && firstPill.includes("Complete Purchase"),
      firstPill,
    );

    if (viewport.width === 390) {
      await diagonal.evaluate((node) => node.scrollIntoView({ block: "start" }));
      await page.evaluate(() => window.scrollBy(0, 360));
      await page.screenshot({
        path: path.join(ARTIFACTS, "mobile-home-cards.png"),
        fullPage: false,
      });
    }

    await diagonal.getByRole("button", { name: "Increase Raw Diagonal Concrete Pillar Candle" }).click();
    await assertHome(page, `${label} after card +`);
    const qtyTwo = (await stepper.innerText()).replace(/\s+/g, " ");
    record(`${label} card quantity becomes 2`, qtyTwo.includes("2"), qtyTwo);

    const obsidian = page.getByTestId("product-card-obsidian-fracture-concrete-cube-candle");
    await obsidian.scrollIntoViewIfNeeded();
    await obsidian.getByRole("button", { name: "Add to Bag" }).click();
    await assertHome(page, `${label} after second candle`);

    const lamp = page.getByTestId("product-card-cube-cylinder-concrete-edison-lamp");
    await lamp.scrollIntoViewIfNeeded();
    await lamp.getByRole("button", { name: "Reserve VIP Pass (KES 500)" }).click();
    await assertHome(page, `${label} after VIP pass`);

    const compiledPill = (await pill.innerText()).replace(/\s+/g, " ");
    record(
      `${label} floating bag compiles items`,
      compiledPill.includes("Bag (4)") && compiledPill.includes("Complete Purchase"),
      compiledPill,
    );

    if (viewport.width === 1280) {
      await page.locator("#candles .card-actions").first().evaluate((node) => {
        node.scrollIntoView({ block: "center" });
      });
      await page.screenshot({
        path: path.join(ARTIFACTS, "desktop-home-bag.png"),
        fullPage: false,
      });
    }

    await pill.click();
    const drawer = page.getByTestId("bag-drawer");
    await drawer.waitFor({ state: "visible" });
    await assertHome(page, `${label} drawer open`);

    const drawerText = await drawer.innerText();
    record(
      `${label} drawer lists 3 line items`,
      drawerText.includes("Raw Diagonal Concrete Pillar Candle") &&
        drawerText.includes("Obsidian Fracture Concrete Cube Candle") &&
        drawerText.includes("VIP Reservation Pass"),
      drawerText.slice(0, 240).replace(/\s+/g, " "),
    );

    const diagonalLine = page.locator("[data-testid^='bag-line-']", {
      hasText: "Raw Diagonal Concrete Pillar Candle",
    }).first();
    await diagonalLine.getByRole("button", { name: "Increase Raw Diagonal Concrete Pillar Candle" }).click();
    let totals = (await page.getByTestId("bag-totals").innerText()).replace(/\s+/g, " ");
    record(
      `${label} drawer + updates totals`,
      totals.includes("KES 7,900"),
      totals,
    );

    await diagonalLine.getByRole("button", { name: "Decrease Raw Diagonal Concrete Pillar Candle" }).click();
    totals = (await page.getByTestId("bag-totals").innerText()).replace(/\s+/g, " ");
    record(
      `${label} drawer − updates totals`,
      totals.includes("KES 6,100") && /Delivery:\s*Free/.test(totals),
      totals,
    );

    const waHref = await page.getByTestId("complete-purchase-whatsapp").getAttribute("href");
    const wa = decodeWhatsApp(waHref);
    record(
      `${label} WhatsApp checkout href`,
      wa.host === "wa.me" &&
        wa.phone === "254743937222" &&
        wa.text.includes("Raw Diagonal Concrete Pillar Candle") &&
        wa.text.includes("Obsidian Fracture Concrete Cube Candle") &&
        wa.text.includes("VIP") &&
        wa.text.includes("KES 6,100"),
      `${wa.host}/${wa.phone}`,
    );

    if (viewport.width === 390) {
      await page.locator("[data-testid^='bag-line-']", { hasText: "VIP Reservation Pass" }).first().scrollIntoViewIfNeeded();
      await page.screenshot({
        path: path.join(ARTIFACTS, "mobile-bag-drawer.png"),
        fullPage: false,
      });
    }
  } catch (error) {
    record(`${label} unhandled error`, false, error instanceof Error ? error.message : String(error));
  } finally {
    await page.close();
  }
}

fs.mkdirSync(ARTIFACTS, { recursive: true });

const browser = await chromium.launch({ headless: true });
try {
  await runJourney(browser, { width: 390, height: 844 }, "mobile");
  await runJourney(browser, { width: 1280, height: 800 }, "desktop");
} finally {
  await browser.close();
}

const failed = results.filter((item) => !item.ok);
fs.writeFileSync("/tmp/homepage-bag-results.json", JSON.stringify({ results, failed: failed.length }, null, 2));
if (failed.length) {
  console.error(`\n${failed.length} homepage bag check(s) failed`);
  process.exit(1);
}
console.log("\nAll homepage bag checks passed");
