#!/usr/bin/env node
// Generates responsive WebP versions of every image under public/sites/ into
// public/_img/ (gitignored) and writes src/lib/image-manifest.json with each
// image's original width. Used by the static build (npm run build:static);
// src/lib/images.ts maps a requested width to the matching file.
import { mkdir, readdir, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const PUBLIC = path.join(ROOT, "public");
const SRC_DIR = path.join(PUBLIC, "sites");
const OUT_DIR = path.join(PUBLIC, "_img");
const MANIFEST = path.join(ROOT, "src/lib/image-manifest.json");

// Must match images.deviceSizes + images.imageSizes in next.config.ts.
export const WIDTHS = [64, 128, 256, 384, 640, 960, 1280, 1920];

async function* walk(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) yield* walk(full);
    else if (/\.(jpe?g|png)$/i.test(entry.name)) yield full;
  }
}

const manifest = {};
let created = 0;
for await (const file of walk(SRC_DIR)) {
  const rel = "/" + path.relative(PUBLIC, file).split(path.sep).join("/");
  const { width } = await sharp(file).metadata();
  manifest[rel] = width;
  const base = path.join(OUT_DIR, rel.replace(/\.(jpe?g|png)$/i, ""));
  await mkdir(path.dirname(base), { recursive: true });
  for (const w of [...WIDTHS.filter((x) => x < width), width]) {
    const out = `${base}-${w}.webp`;
    try {
      if ((await stat(out)).mtimeMs >= (await stat(file)).mtimeMs) continue;
    } catch {}
    await sharp(file).resize({ width: w, withoutEnlargement: true }).webp({ quality: 78, effort: 5 }).toFile(out);
    created++;
  }
}
const sorted = Object.fromEntries(Object.entries(manifest).sort(([a], [b]) => a.localeCompare(b)));
await writeFile(MANIFEST, JSON.stringify(sorted, null, 1) + "\n");
console.log(`optimize-images: ${Object.keys(sorted).length} images, ${created} files written`);
