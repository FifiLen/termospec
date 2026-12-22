import type { H3Event } from "h3";
import { queryCollection } from "@nuxt/content/server";
import { mergeProductTranslation } from "../../app/utils/product-translation";
import type { Locale } from "../../data/locales";
import { orderServicesByLayout, serviceSlugFromPath } from "../../data/services";

// Queries shared by the content endpoints. Each returns the record in the language
// asked for with `?locale=en`; Polish is the default.

export const contentLocale = (event: H3Event): Locale => {
  return getQuery(event).locale === "en" ? "en" : "pl";
};

export const findCatalogue = (event: H3Event, locale: Locale) => {
  return queryCollection(event, locale === "en" ? "catalogueEn" : "catalogue").first();
};

export const findCompany = async (event: H3Event, locale: Locale) => {
  const company = await queryCollection(event, "company").first();

  return company ? localizeCompany(company, locale) : null;
};

export const findServices = async (event: H3Event, locale: Locale) => {
  const services = await queryCollection(event, locale === "en" ? "servicesEn" : "services").all();
  const keyed = services.map((service) => {
    const key = serviceSlugFromPath(service.stem);

    return { ...service, key, slug: key };
  });

  // The file name decides the layout; only the address anchor is translated.
  return orderServicesByLayout(keyed).map((service) => ({
    ...service,
    slug: localizeAnchor(service.key, locale) ?? service.key,
  }));
};

// Database rows hold `null` for fields missing from the file.
const withoutNulls = (record: object) => {
  return Object.fromEntries(Object.entries(record).filter(([, value]) => value !== null));
};

export const findProducts = async (event: H3Event, locale: Locale) => {
  const products = await queryCollection(event, "products")
    .where("status", "=", "published")
    .order("order", "ASC")
    .all();

  if (locale === "pl") {
    return products;
  }

  const [catalogue, translations] = await Promise.all([
    findCatalogue(event, locale),
    queryCollection(event, "productTranslations")
      .where("locale", "=", locale)
      .where("status", "=", "published")
      .all(),
  ]);

  return localizeProducts(products, catalogue ?? { categories: [] }, (product) => {
    const translation = translations.find((item) => item.entryId === product.cataloguePlacement.entryId);

    if (!translation) {
      return undefined;
    }

    try {
      // A corrected typo in the Polish text must not remove the English sheet, but
      // changed figures or a different structure must.
      return mergeProductTranslation(withoutNulls(product), withoutNulls(translation), {
        allowNewerSource: true,
      });
    } catch (error) {
      console.warn(`Angielska karta ${translation.entryId} jest nieaktualna i nie została pokazana.`, error);
      return undefined;
    }
  });
};
