import { faqs, testimonials, toursGranCanaria, toursTenerife } from "./data";
import { pages } from "./Pages";
import { HOME_DESCRIPTION, SITE_URL, pageDescription, plain, shortTitle } from "./seo";

const url = (slug: string) => `${SITE_URL}/${slug}/`;
const CONTACT = [
  "- Oficina: Calle Bethencourt y Molina 1, Centro Comercial Nuestra Señora de África, Local 57, 38003 Santa Cruz de Tenerife (España)",
  "- Teléfono y WhatsApp: +34 671 40 37 58",
  "- Correo: info@toketukcanarias.com",
  "- Reservas online: en la página de cada tour (sistema TuriTop)",
].join("\n");

const bySlugKind = (kind: string) => Object.entries(pages).filter(([, p]) => p.kind === kind);

/** llms.txt: short, link-first summary of the site for AI assistants (llmstxt.org). */
export function llmsTxt() {
  const tours = bySlugKind("tour").map(([s, p]) => `- [${shortTitle(p)}](${url(s)}): ${pageDescription(p)}`);
  const other = [...bySlugKind("listing"), ...bySlugKind("about"), ...bySlugKind("collab"), ...bySlugKind("post")].map(
    ([s, p]) => `- [${shortTitle(p)}](${url(s)}): ${pageDescription(p)}`,
  );
  const legal = bySlugKind("legal").map(([s, p]) => `- [${shortTitle(p)}](${url(s)})`);
  return `# TokeTuk Canarias

> ${HOME_DESCRIPTION}

Empresa de Santa Cruz de Tenerife especializada en recorridos turísticos en tuk tuk 100% eléctricos por Tenerife, Gran Canaria y Lanzarote, con guía multilingüe y tours privados para cruceristas, familias, parejas y grupos. Cada tuk tuk lleva hasta 4 pasajeros.

## Contacto
${CONTACT}

## Tours
${tours.join("\n")}

## Más información
${other.join("\n")}

## Legal
${legal.join("\n")}

## Texto completo
- [llms-full.txt](${SITE_URL}/llms-full.txt): contenido completo de todas las páginas en texto plano
`;
}

/** llms-full.txt: the full text of every page. */
export function llmsFullTxt() {
  const sections: string[] = [];
  const allTours = [...toursTenerife.flat(), ...toursGranCanaria.flat()];
  sections.push(
    `# TokeTuk Canarias — Inicio\nURL: ${SITE_URL}/\n\n${HOME_DESCRIPTION}\n\n## Tours destacados\n${allTours
      .map((t) => `- ${t.title.replace(/​/g, "")}: ${t.text}`)
      .join("\n")}\n\n## Preguntas frecuentes\n${faqs.map((f) => `- ${f.q} ${f.a}`).join("\n")}\n\n## Opiniones de clientes\n${testimonials
      .map((t) => `- ${t.name} (${t.country}): ${t.text}`)
      .join("\n")}\n\n## Contacto\n${CONTACT}`,
  );
  for (const [slug, page] of Object.entries(pages)) {
    if (slug === "construction" || slug === "gracias-por-su-compra") continue;
    const parts: string[] = [];
    for (const b of page.blocks) {
      if (b.type === "heading") parts.push(`## ${plain(b.html)}`);
      else if (b.type === "text") parts.push(plain(b.html));
      else if (b.type === "card") parts.push(`- ${b.title.replace(/​/g, "")}: ${b.text} (${SITE_URL}${b.href})`);
      else if (b.type === "faq") parts.push(b.items.map((f) => `- ${f.q} ${plain(f.a)}`).join("\n"));
    }
    sections.push(`# ${shortTitle(page)}\nURL: ${url(slug)}\n\n${parts.join("\n\n")}`);
  }
  return sections.join("\n\n---\n\n") + "\n";
}
