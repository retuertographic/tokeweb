import type { MetadataRoute } from "next";
import { pages } from "@/components/sites/toketukcanarias/Pages";
import { NOINDEX, SITE_URL } from "@/components/sites/toketukcanarias/seo";

export const dynamic = "force-static";

const PRIORITY: Record<string, number> = { listing: 0.9, tour: 0.8, about: 0.6, collab: 0.5, blog: 0.6, post: 0.5, legal: 0.2 };

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date("2026-12-03");
  return [
    { url: `${SITE_URL}/`, lastModified, changeFrequency: "weekly", priority: 1 },
    ...Object.entries(pages)
      .filter(([slug]) => !NOINDEX.has(slug))
      .map(([slug, page]) => ({
        url: `${SITE_URL}/${slug}/`,
        lastModified,
        changeFrequency: page.kind === "legal" ? ("yearly" as const) : ("monthly" as const),
        priority: PRIORITY[page.kind] ?? 0.5,
      })),
  ];
}
