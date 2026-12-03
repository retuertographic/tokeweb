"use client";

import { imageUrl } from "./images";

/**
 * next/image loader for static hosting: serves the pre-generated WebP closest to the
 * requested width (or the original file in dev), with the base path applied
 * (next/image does not apply basePath to `src`).
 */
export default function imageLoader({ src, width }: { src: string; width: number; quality?: number }) {
  if (/^https?:\/\//.test(src)) return src;
  const url = imageUrl(src, width);
  return url.includes("/_img/") ? url : `${url}?w=${width}`;
}
