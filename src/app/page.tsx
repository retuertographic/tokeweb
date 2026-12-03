import type { Metadata } from "next";
import { HomePage } from "@/components/sites/toketukcanarias/HomePage";
import { HOME_DESCRIPTION, HOME_TITLE, homeJsonLd, jsonLdHtml, pageMetadata } from "@/components/sites/toketukcanarias/seo";

export const metadata: Metadata = pageMetadata("/", HOME_TITLE, HOME_DESCRIPTION);

export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdHtml(homeJsonLd()) }} />
      <HomePage />
    </>
  );
}
