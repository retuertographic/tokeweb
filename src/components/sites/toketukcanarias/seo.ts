import type { Metadata } from "next";
import { imageUrl } from "@/lib/images";
import { faqs as homeFaqs, testimonials } from "./data";
import type { PageData } from "./Pages";

/** Public URL of the site, without trailing slash (set by the Pages workflow). */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://retuertographic.github.io/tokeweb").replace(/\/$/, "");
export const SITE_NAME = "TokeTuk Canarias";
export const OG_IMAGE = "/sites/toketukcanarias/og.jpg";

/**
 * This copy is a test site: search engines are asked not to list it. Set to
 * `false` when it goes live on the client's domain. Do not block it in
 * robots.txt: crawlers must be able to read the noindex tag.
 */
export const HIDE_FROM_SEARCH = true;

/** Pages kept out of search results (booking confirmation, placeholder). */
export const NOINDEX = new Set(["gracias-por-su-compra", "construction"]);

export const HOME_TITLE = "TokeTuk Canarias - Descubre Tenerife en Tuk Tuk - TokeTuk Canarias";
export const HOME_DESCRIPTION =
  "Tours en tuk tuk 100% eléctricos por Tenerife, Gran Canaria y Lanzarote: Santa Cruz, el sur, Puerto de la Cruz, Las Palmas y Arrecife. Reserva online tu ruta.";

const abs = (path: string) => `${SITE_URL}${path}`;

/** Absolute URL of a /public image (imageUrl() already includes the base path). */
export const absImage = (src: string) => `${new URL(SITE_URL).origin}${imageUrl(src, 1280)}`;

/** Plain text of whitelisted HTML extracted from the source site. */
export function plain(html: string) {
  return html
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;|&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\s+/g, " ")
    .trim();
}

/** Trim to ~155 characters on a word boundary. */
export function clip(text: string, max = 155) {
  if (text.length <= max) return text;
  const cut = text.slice(0, max - 1);
  return `${cut.slice(0, cut.lastIndexOf(" "))}…`;
}

const KIND_FALLBACK: Partial<Record<PageData["kind"], string>> = {
  soon: "Próximamente nuevas rutas de TokeTuk Canarias: descubre Tenerife como nunca antes en tuk tuk 100% eléctrico. Reserva online en toketukcanarias.com.",
  blog: "Diarios de viaje de TokeTuk Canarias: ideas, rincones y razones para descubrir Tenerife en tuk tuk eléctrico.",
};

/** Unique meta description for a page, from its own content. */
export function pageDescription(page: PageData) {
  if (KIND_FALLBACK[page.kind]) return KIND_FALLBACK[page.kind] as string;
  if (page.kind === "listing") {
    const groups = page.blocks.filter((b) => b.type === "heading").slice(1).map((b) => plain(b.html));
    const tours = page.blocks.filter((b) => b.type === "card").map((b) => b.title.replace(/​/g, ""));
    return clip(`Tours en tuk tuk eléctrico${groups.length ? ` en ${groups.join(", ")}` : ""}: ${tours.join(", ")}. Reserva online con TokeTuk Canarias.`);
  }
  const text = page.blocks.find((b) => b.type === "text");
  if (text && text.type === "text") return clip(plain(text.html));
  return HOME_DESCRIPTION;
}

/** Page title without the repeated site suffix (for breadcrumbs / structured data). */
export function shortTitle(page: PageData) {
  return page.title.replace(/ - Descubre Tenerife en Tuk Tuk - TokeTuk Canarias$/, "");
}

export function pageMetadata(path: string, title: string, description: string, type: "website" | "article" = "website"): Metadata {
  return {
    title,
    description,
    alternates: { canonical: abs(path) },
    openGraph: {
      type,
      url: abs(path),
      title,
      description,
      siteName: SITE_NAME,
      locale: "es_ES",
      images: [{ url: abs(OG_IMAGE), width: 1200, height: 630, alt: "TokeTuk Canarias · Tours en tuk tuk 100% eléctricos" }],
    },
    twitter: { card: "summary_large_image", title, description, images: [abs(OG_IMAGE)] },
  };
}

/* ---------- Structured data (schema.org JSON-LD) ---------- */

const ORG_ID = abs("/#organization");

export const organization = {
  "@type": ["TravelAgency", "LocalBusiness"],
  "@id": ORG_ID,
  name: SITE_NAME,
  url: abs("/"),
  logo: abs("/sites/toketukcanarias/icons/favicon.png"),
  image: abs(OG_IMAGE),
  description: HOME_DESCRIPTION,
  telephone: "+34 671 40 37 58",
  email: "info@toketukcanarias.com",
  priceRange: "€€",
  address: {
    "@type": "PostalAddress",
    streetAddress: "Calle Bethencourt y Molina 1, Centro Comercial Nuestra Señora de África, Local 57",
    postalCode: "38003",
    addressLocality: "Santa Cruz de Tenerife",
    addressRegion: "Santa Cruz de Tenerife",
    addressCountry: "ES",
  },
  geo: { "@type": "GeoCoordinates", latitude: 28.4624654, longitude: -16.253288 },
  areaServed: ["Tenerife", "Gran Canaria", "Lanzarote"],
};

function faqPage(items: { q: string; a: string }[]) {
  return {
    "@type": "FAQPage",
    mainEntity: items.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: plain(f.a) } })),
  };
}

function breadcrumbs(items: { name: string; path: string }[]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: abs(it.path) })),
  };
}

const graph = (...nodes: object[]) => ({ "@context": "https://schema.org", "@graph": nodes });

export function homeJsonLd() {
  return graph(
    organization,
    { "@type": "WebSite", "@id": abs("/#website"), url: abs("/"), name: SITE_NAME, inLanguage: "es", publisher: { "@id": ORG_ID } },
    faqPage(homeFaqs),
    {
      "@type": "ItemList",
      name: "Opiniones de clientes",
      itemListElement: testimonials.slice(0, 3).map((t, i) => ({ "@type": "ListItem", position: i + 1, name: `${t.name} (${t.country})` })),
    },
  );
}

/** Parent listing a tour belongs to, for breadcrumbs. */
function tourParent(slug: string): { name: string; path: string } {
  if (/gran-canaria|las-palmas/.test(slug)) return { name: "Tours en Gran Canaria", path: "/tours-gran-canaria/" };
  if (/lanzarote/.test(slug)) return { name: "Tours en Lanzarote", path: "/tours-lanzarote/" };
  return { name: "Tours en Tenerife", path: "/tours-tenerife/" };
}

export function pageJsonLd(slug: string, page: PageData) {
  const path = `/${slug}/`;
  const name = shortTitle(page);
  const crumbs = [{ name: "Inicio", path: "/" }];
  if (page.kind === "tour") crumbs.push({ name: "Tours", path: "/tours/" }, tourParent(slug));
  else if (page.kind === "listing" && slug !== "tours") crumbs.push({ name: "Tours", path: "/tours/" });
  else if (page.kind === "post") crumbs.push({ name: "Blog", path: "/blog/" });
  crumbs.push({ name, path });

  const nodes: object[] = [breadcrumbs(crumbs)];
  const description = pageDescription(page);

  if (page.kind === "tour") {
    const images = page.blocks.flatMap((b) => (b.type === "carousel" ? b.images : [])).slice(0, 5).map(absImage);
    nodes.push({
      "@type": "TouristTrip",
      name,
      description,
      url: abs(path),
      image: images,
      inLanguage: "es",
      touristType: ["Cruceristas", "Familias", "Parejas", "Grupos"],
      provider: { "@id": ORG_ID },
      offers: { "@type": "Offer", url: abs(path), availability: "https://schema.org/InStock", seller: { "@id": ORG_ID } },
    });
    const faqItems = page.blocks.flatMap((b) => (b.type === "faq" ? b.items : []));
    if (faqItems.length) nodes.push(faqPage(faqItems));
    nodes.push(organization);
  } else if (page.kind === "post") {
    nodes.push({
      "@type": "BlogPosting",
      headline: name,
      description,
      url: abs(path),
      image: page.thumb ? absImage(page.thumb) : abs(OG_IMAGE),
      datePublished: "2026-07-13",
      inLanguage: "es",
      author: { "@type": "Person", name: page.author },
      publisher: { "@id": ORG_ID },
    });
    nodes.push(organization);
  } else if (page.kind === "about" || page.kind === "collab") {
    nodes.push({ "@type": "AboutPage", name, url: abs(path), about: { "@id": ORG_ID } }, organization);
  }
  return graph(...nodes);
}

/** Inline <script type="application/ld+json"> payload, safe against "</script>". */
export const jsonLdHtml = (data: object) => JSON.stringify(data).replace(/</g, "\\u003c");
