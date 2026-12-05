#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");

const checks = [
  {
    file: "app/register/page.tsx",
    must: ["PageHero", "id=\"form-konfirmasi\"", "order-1 lg:order-2", "scroll-mt-28"],
  },
  {
    file: "components/register-form.tsx",
    must: ["border border-line", "Data untuk pesan WA", "focus-ring", "aria-busy"],
    mustNot: ["rounded-lg  bg-white"],
  },
  {
    file: "components/home/hero.tsx",
    must: ["absolute inset-x-0 bottom-0", "overflow-x-clip"],
    mustNot: ["glass-floating", "lg:absolute lg:-bottom"],
  },
  {
    file: "components/layout/navbar.tsx",
    must: ["flex-nowrap"],
  },
  {
    file: "components/directory/directory-grid.tsx",
    must: ["aria-pressed", "overflow-x-auto"],
  },
];

let failed = 0;
for (const c of checks) {
  const p = path.join(root, c.file);
  const text = fs.readFileSync(p, "utf8");
  for (const m of c.must || []) {
    if (!text.includes(m)) {
      console.error(`FAIL ${c.file}: missing "${m}"`);
      failed++;
    }
  }
  for (const m of c.mustNot || []) {
    if (text.includes(m)) {
      console.error(`FAIL ${c.file}: still contains "${m}"`);
      failed++;
    }
  }
}

const walk = (dir, acc = []) => {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name === "node_modules" || e.name === ".next") continue;
    const full = path.join(dir, e.name);
    if (e.isDirectory()) walk(full, acc);
    else if (/\.(tsx|css)$/.test(e.name)) acc.push(full);
  }
  return acc;
};
for (const f of walk(root)) {
  const t = fs.readFileSync(f, "utf8");
  if (t.includes(" /20") || t.includes("isolation-isolate")) {
    console.error(`FAIL ${path.relative(root, f)}: broken Tailwind class`);
    failed++;
  }
}

if (failed === 0) {
  console.log("OK: layout verification passed (" + checks.length + " file groups + tailwind scan).");
  process.exit(0);
}
process.exit(1);
