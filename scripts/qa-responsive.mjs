#!/usr/bin/env node
/**
 * Jalankan: npm run dev (terminal lain), lalu node scripts/qa-responsive.mjs
 * Opsional: BASE_URL=http://127.0.0.1:3000 node scripts/qa-responsive.mjs
 */
import { chromium } from "playwright";

const BASE = process.env.BASE_URL ?? "http://127.0.0.1:3000";

const viewports = [
  { name: "Desktop 1920", width: 1920, height: 1080 },
  { name: "Desktop 1366", width: 1366, height: 768 },
  { name: "Laptop 1280", width: 1280, height: 800 },
  { name: "Tablet 768", width: 768, height: 1024 },
  { name: "Mobile 390", width: 390, height: 844 },
  { name: "Mobile 320", width: 320, height: 720 },
];

const routes = ["/", "/directory", "/register", "/kontak"];

async function checkPage(page, route) {
  const issues = [];
  await page.goto(`${BASE}${route}`, { waitUntil: "networkidle", timeout: 60_000 });
  await page.waitForTimeout(400);

  const overflow = await page.evaluate(() => {
    const doc = document.documentElement;
    const w = Math.max(doc.scrollWidth, document.body.scrollWidth);
    return w - window.innerWidth;
  });
  if (overflow > 2) issues.push(`horizontal overflow ${overflow}px`);

  const broken = await page.evaluate(() =>
    [...document.querySelectorAll("a[href], button")].filter((el) => {
      if (el.tagName === "A") {
        const h = el.getAttribute("href");
        return !h || h === "#" || h === "";
      }
      return false;
    }).length
  );
  if (broken > 0) issues.push(`${broken} empty/broken links`);

  return issues;
}

const browser = await chromium.launch({ headless: true });
const results = [];

try {
  for (const vp of viewports) {
    const context = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
    const page = await context.newPage();
    const allIssues = [];
    for (const route of routes) {
      try {
        const issues = await checkPage(page, route);
        if (issues.length) allIssues.push({ route, issues });
      } catch (e) {
        allIssues.push({ route, issues: [String(e.message || e)] });
      }
    }

    if (vp.width <= 768) {
      await page.goto(`${BASE}/`, { waitUntil: "networkidle" });
      const menu = page.getByRole("button", { name: /menu/i });
      if (await menu.count()) {
        await menu.click();
        const dialog = page.getByRole("dialog", { name: /navigasi mobile/i });
        const open = (await dialog.count()) > 0;
        if (!open) allIssues.push({ route: "mobile-menu", issues: ["drawer tidak terbuka"] });
        else await page.getByRole("button", { name: /tutup menu/i }).first().click();
      }
    }

    results.push({
      viewport: vp.name,
      status: allIssues.length === 0 ? "PASS" : "FAIL",
      issues: allIssues,
    });
    await context.close();
  }
} finally {
  await browser.close();
}

console.log(JSON.stringify({ base: BASE, results }, null, 2));
