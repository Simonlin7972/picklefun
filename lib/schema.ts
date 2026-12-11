import { ENABLED_LOCALES } from "./i18n";
import { SITE_NAME } from "./site";

/** Structured data (schema.org JSON-LD) shared by the pages, so search engines read one brand. */

export const SITE_URL = "https://picklefun.app";

const ORG_ID = `${SITE_URL}/#organization`;
const WEBSITE_ID = `${SITE_URL}/#website`;

/** Who makes the site. Pages point at it by its @id instead of repeating it. */
export const ORGANIZATION = {
  "@type": "Organization",
  "@id": ORG_ID,
  name: SITE_NAME,
  alternateName: "匹克坊",
  url: SITE_URL,
  logo: { "@type": "ImageObject", url: `${SITE_URL}/icon-512.png`, width: 512, height: 512 },
};

/** The whole site, in every language it is published in. */
export const WEBSITE = {
  "@type": "WebSite",
  "@id": WEBSITE_ID,
  name: SITE_NAME,
  alternateName: "匹克坊",
  url: SITE_URL,
  inLanguage: ENABLED_LOCALES.map((l) => l.html),
  publisher: { "@id": ORG_ID },
};

/** A reference to the organization, for an article's publisher or a page's maker. */
export const ORGANIZATION_REF = { "@id": ORG_ID };
/** A reference to the site, for a page that is part of it. */
export const WEBSITE_REF = { "@id": WEBSITE_ID };

/** One JSON-LD document holding several items, each linked by @id. */
export function graph(...items: object[]) {
  return { "@context": "https://schema.org", "@graph": items };
}

/** JSON for a <script type="application/ld+json">, safe to put in HTML. */
export function jsonLd(data: unknown) {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
