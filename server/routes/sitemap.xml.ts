import { cataloguePageSlugs } from "../../data/catalogue-pages";
import { cataloguePath, defaultHreflangLocale, locales, localizedRoutes } from "../../data/locales";

export default defineEventHandler(async (event) => {
  const origin = siteOrigin(useRuntimeConfig(event).public.siteUrl);
  const cataloguePages = cataloguePageSlugs(await findCatalogue(event, "pl")).flatMap((slug) => {
    const english = localizeAnchor(slug, "en");

    return english ? [{ pl: cataloguePath("pl", slug), en: cataloguePath("en", english) }] : [];
  });
  const pages = [...Object.values(localizedRoutes), ...cataloguePages];
  // Every address lists both language versions, itself included.
  const urls = locales
    .flatMap((locale) => pages.map((page) => {
      const alternates = [
        ...locales.map((language) => [language, page[language]]),
        ["x-default", page[defaultHreflangLocale]],
      ].map(([language, path]) => {
        return `    <xhtml:link rel="alternate" hreflang="${language}" href="${origin}${path}"/>`;
      });

      return ["  <url>", `    <loc>${origin}${page[locale]}</loc>`, ...alternates, "  </url>"].join("\n");
    }))
    .join("\n");

  setHeader(event, "content-type", "application/xml; charset=utf-8");

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls}
</urlset>
`;
});
