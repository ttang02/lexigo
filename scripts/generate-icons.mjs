// Rasterise client/public/icon*.svg into the PNG sizes needed by the PWA / iOS / social cards.
// Usage: node scripts/generate-icons.mjs   (needs `sharp`, found in the pnpm store)
import { createRequire } from "node:module";
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const pub = join(root, "client", "public");

function loadSharp() {
  const require = createRequire(import.meta.url);
  try { return require("sharp"); } catch { /* fall through to the pnpm store */ }
  const store = join(root, "node_modules", ".pnpm");
  const dir = readdirSync(store).filter((d) => d.startsWith("sharp@")).sort().pop();
  if (!dir) throw new Error("sharp introuvable : `pnpm add -wD sharp` puis relance.");
  return createRequire(join(store, dir, "node_modules", "x.js"))("sharp");
}
const sharp = loadSharp();

const any = readFileSync(join(pub, "icon.svg"));
const maskable = readFileSync(join(pub, "icon-maskable.svg"));

const jobs = [
  [any, "icon-192.png", 192],
  [any, "icon-512.png", 512],
  [maskable, "icon-maskable-512.png", 512],
  [maskable, "apple-touch-icon.png", 180], // iOS rounds it itself → full bleed
  [any, "favicon-32.png", 32],
];
for (const [svg, name, size] of jobs) {
  await sharp(svg, { density: 384 }).resize(size, size).png({ compressionLevel: 9 }).toFile(join(pub, name));
  console.log("wrote", name);
}

// 1200x630 social card (Open Graph)
const og = join(pub, "og-image.svg");
if (existsSync(og)) {
  await sharp(readFileSync(og), { density: 192 }).resize(1200, 630).png().toFile(join(pub, "og-image.png"));
  console.log("wrote og-image.png");
}
