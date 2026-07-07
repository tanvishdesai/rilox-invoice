#!/usr/bin/env node
/**
 * Logs into the Rilox invoice app, loads seed invoice data into localStorage,
 * and saves an A4 PDF from the live invoice preview.
 */
import { chromium } from "playwright";
import { readFileSync, mkdirSync } from "fs";
import { dirname, join, resolve } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, "..");
const BASE_URL = process.env.BASE_URL || "http://localhost:3000";
const PASSWORD = process.env.APP_PASSWORD || "rilox123";
const SEED_FILE =
  process.env.SEED_FILE || join(__dirname, "seed-mehta-invoice-05.json");
const OUTPUT = process.env.OUTPUT || join(ROOT, "invoice-05-mehta-sales.pdf");

const seed = JSON.parse(readFileSync(SEED_FILE, "utf8"));
const invoiceNo = seed.invoice.meta.invoiceNo;

const savedInvoice = {
  ...seed.invoice,
  id: `${invoiceNo}-${Date.now()}`,
  savedAt: Date.now(),
  createdAt: Date.now(),
};

async function main() {
  mkdirSync(dirname(resolve(OUTPUT)), { recursive: true });

  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext();
  const page = await context.newPage();

  // Sign in
  await page.goto(`${BASE_URL}/login`, { waitUntil: "networkidle" });
  await page.locator('input[type="password"]').fill(PASSWORD);
  await page.locator('button[type="submit"]').click();
  await page.waitForURL(`${BASE_URL}/`, { timeout: 15000 });

  // Seed settings + saved invoice (same keys the web app uses)
  await page.evaluate(
    ({ settings, invoice }) => {
      localStorage.setItem("rilox.settings.v1", JSON.stringify(settings));
      localStorage.setItem("rilox.invoices.v1", JSON.stringify([invoice]));
    },
    { settings: seed.settings, invoice: savedInvoice },
  );

  // Open saved invoice preview
  await page.goto(`${BASE_URL}/invoices`, { waitUntil: "networkidle" });
  await page.waitForSelector("#invoice-print-area .invoice-sheet", { timeout: 15000 });
  await page.waitForTimeout(1500); // allow QR code canvas to render

  await page.emulateMedia({ media: "print" });

  await page.pdf({
    path: OUTPUT,
    format: "A4",
    printBackground: true,
    margin: { top: "8mm", right: "8mm", bottom: "8mm", left: "8mm" },
  });

  console.log(`PDF saved to: ${OUTPUT}`);
  await browser.close();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
