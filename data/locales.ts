import { anchorIn } from "#termospec/anchors";

// Languages of the public site. Polish keeps the original addresses, English lives
// under /en. Both versions of a page render the same component (see `pages:extend`
// in nuxt.config.ts), so a new page needs one line here and its English content.
export const locales = ["pl", "en"] as const;
export type Locale = (typeof locales)[number];

export const localizedRoutes = {
  home: { pl: "/", en: "/en" },
  products: { pl: "/produkty", en: "/en/products" },
  services: { pl: "/uslugi", en: "/en/services" },
  about: { pl: "/o-firmie", en: "/en/about" },
  funding: { pl: "/dofinansowania", en: "/en/eu-funding" },
  privacy: { pl: "/rodo", en: "/en/privacy" },
  concession: { pl: "/koncesja", en: "/en/concession" },
} as const satisfies Record<string, Record<Locale, string>>;

export type PageKey = keyof typeof localizedRoutes;

const pageKeys = Object.keys(localizedRoutes) as PageKey[];
const withoutTrailingSlash = (path: string) => path.replace(/\/+$/, "") || "/";

export const localeOfPath = (path: string): Locale => {
  return /^\/en(?:\/|$)/.test(path) ? "en" : "pl";
};

// Catalogue categories and families have their own addresses.
export const cataloguePath = (locale: Locale, slug: string) => {
  return `${localizedRoutes.products[locale]}/${slug}`;
};

const catalogueSlugOfPath = (path: string) => {
  const catalogue = cataloguePath(localeOfPath(path), "");
  const normalized = withoutTrailingSlash(path);

  return normalized.startsWith(catalogue) ? normalized.slice(catalogue.length) : undefined;
};

export const pageOfPath = (path: string): PageKey | undefined => {
  const normalized = withoutTrailingSlash(path);

  return catalogueSlugOfPath(normalized) ? "products" : pageKeys.find((page) => {
    return locales.some((locale) => localizedRoutes[page][locale] === normalized);
  });
};

// The same page in the given language; an address without a counterpart leads home,
// a catalogue page without one leads to the main catalogue page.
export const pathInLocale = (path: string, locale: Locale): string => {
  const currentSlug = catalogueSlugOfPath(path);
  const slug = currentSlug && (locale === localeOfPath(path) ? currentSlug : anchorIn(locale, currentSlug));

  return slug
    ? cataloguePath(locale, slug)
    : localizedRoutes[pageOfPath(path) ?? "home"][locale];
};

const siteLinks = (locale: Locale) => ({
  ...(Object.fromEntries(pageKeys.map((page) => {
    return [page, localizedRoutes[page][locale]];
  })) as Record<PageKey, string>),
  contact: `${localizedRoutes.home[locale]}#${locale === "en" ? "contact" : "kontakt"}`,
});

export const localizedLinks = { pl: siteLinks("pl"), en: siteLinks("en") };

// The EU funding mark in the header. The English file is the official one of the European
// Commission; do not redraw or recolour it. The alt texts are in `data/messages/`.
export const fundingLogos = {
  pl: { src: "/images/brand/dofinansowane-przez-ue.png", width: 423, height: 93 },
  en: { src: "/images/brand/co-funded-by-the-eu.png", width: 450, height: 96 },
} satisfies Record<Locale, { src: string; width: number; height: number }>;

// Values of the `hreflang`, `lang` and Open Graph attributes.
export const openGraphLocales: Record<Locale, string> = { pl: "pl_PL", en: "en_GB" };

// Visitors whose language is neither Polish nor English are better served in English.
export const defaultHreflangLocale: Locale = "en";
