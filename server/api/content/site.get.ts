import { queryCollection } from "@nuxt/content/server";
import { pathInLocale } from "../../../data/locales";
import { seoPageRoutes } from "../../../data/seo";

export default defineEventHandler(async (event) => {
  const locale = contentLocale(event);
  const isEnglish = locale === "en";
  const [catalogue, about, company, services, home, products, seo, funding, rodo, koncesja] = await Promise.all([
    findCatalogue(event, locale),
    queryCollection(event, isEnglish ? "aboutEn" : "about").first(),
    findCompany(event, locale),
    findServices(event, locale),
    queryCollection(event, isEnglish ? "homeEn" : "home").first(),
    findProducts(event, locale),
    queryCollection(event, isEnglish ? "seoEn" : "seo").first(),
    queryCollection(event, isEnglish ? "fundingEn" : "funding").first(),
    queryCollection(event, isEnglish ? "rodoEn" : "rodo").first(),
    queryCollection(event, isEnglish ? "koncesjaEn" : "koncesja").first(),
  ]);

  const searchSections = buildSearchSections({
    funding: funding ?? null,
    rodo: rodo ?? null,
    koncesja: koncesja ?? null,
    pageDescriptions: Object.fromEntries(Object.entries(seoPageRoutes).map(([key, route]) => {
      return [pathInLocale(route, locale), seo?.[key as keyof typeof seoPageRoutes]?.opis ?? ""];
    })),
    about: about ?? null,
    company,
    services,
    heroSlides: home?.hero.slides ?? [],
    scopeItems: home?.scope.items ?? [],
    catalogue: catalogue?.categories ?? [],
    products,
  }, locale);

  return {
    catalogue,
    searchSections,
  };
});
