import { asset } from "./base-path";
import manifest from "./image-manifest.json";

/** Set by `npm run build:static`, which first generates public/_img/ (scripts/optimize-images.mjs). */
const OPTIMIZED = process.env.NEXT_PUBLIC_OPTIMIZED_IMAGES === "1";

/** Must match scripts/optimize-images.mjs and next.config.ts (deviceSizes + imageSizes). */
const WIDTHS = [64, 128, 256, 384, 640, 960, 1280, 1920];

const originalWidths: Record<string, number> = manifest;

/**
 * URL of a /public image at (at least) the given width: the pre-generated WebP when
 * optimized images are available, otherwise the original file. Always base-path aware.
 */
export function imageUrl(src: string, width: number): string {
  const max = originalWidths[src];
  if (!OPTIMIZED || !max) return asset(src);
  const wanted = WIDTHS.find((w) => w >= width) ?? max;
  const w = Math.min(wanted, max);
  return asset(`/_img${src.replace(/\.(jpe?g|png)$/i, "")}-${w}.webp`);
}
