"use client";

import { asset } from "./base-path";

/**
 * next/image loader for static hosting: serves files from /public as-is,
 * adding the base path (next/image does not apply basePath to `src`).
 */
export default function imageLoader({ src, width }: { src: string; width: number; quality?: number }) {
  if (/^https?:\/\//.test(src)) return src;
  return `${asset(src)}?w=${width}`;
}
