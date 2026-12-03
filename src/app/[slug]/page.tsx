import type { Metadata } from "next";
import { SitePage, pages } from "@/components/sites/toketukcanarias/Pages";
import { NOINDEX, jsonLdHtml, pageDescription, pageJsonLd, pageMetadata } from "@/components/sites/toketukcanarias/seo";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return Object.keys(pages).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const page = pages[slug];
  const meta = pageMetadata(`/${slug}/`, page.title, pageDescription(page), page.kind === "post" ? "article" : "website");
  return NOINDEX.has(slug) ? { ...meta, robots: { index: false, follow: true } } : meta;
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdHtml(pageJsonLd(slug, pages[slug])) }} />
      <SitePage slug={slug} />
    </>
  );
}
