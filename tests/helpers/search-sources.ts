import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { parse } from "yaml";

import { seoPageRoutes } from "../../data/seo.ts";
import { pathInLocale, type Locale } from "../../data/locales.ts";
import { orderServicesByLayout, serviceSlugFromPath } from "../../data/services.ts";
import { aboutSchema } from "../../schemas/about.ts";
import { companySchema } from "../../schemas/company.ts";
import { fundingSchema } from "../../schemas/funding.ts";
import { homeSchema } from "../../schemas/home.ts";
import { koncesjaSchema } from "../../schemas/koncesja.ts";
import { productSchema } from "../../schemas/product.ts";
import { rodoSchema } from "../../schemas/rodo.ts";
import { seoSchema } from "../../schemas/seo.ts";
import { serviceSchema } from "../../schemas/service.ts";
import { localizeAnchor, localizeCompany, localizeProducts } from "../../server/utils/localize.ts";
import type { SearchSources } from "../../server/utils/search-sections.ts";

const contentRoot = path.join(process.cwd(), "content");

const readYaml = async (filePath: string): Promise<unknown> => {
  return parse(await readFile(filePath, "utf8"));
};

const readCollection = async (directory: string) => {
  const files = (await readdir(path.join(contentRoot, directory)))
    .filter((file) => /\.ya?ml$/.test(file))
    .sort();

  return Promise.all(files.map(async (file) => ({
    file,
    data: await readYaml(path.join(contentRoot, directory, file)),
  })));
};

// Loads the published content the same way the collections validate it, so tests
// exercise the generated search index against the real site sources.
export const loadSearchSources = async (locale: Locale = "pl"): Promise<SearchSources> => {
  const source = (file: string) => path.join(contentRoot, locale === "en" ? "en" : "", file);
  const catalogue = await readYaml(source("catalogue.yml")) as {
    categories: SearchSources["catalogue"];
  };
  const services = await readCollection(locale === "en" ? "en/services" : "services");
  const products = await readCollection("products");
  const home = homeSchema.parse(await readYaml(source("home.yml")));
  const seo = seoSchema.parse(await readYaml(source("seo.yml")));

  const publishedProducts = products
    .map(({ data }) => productSchema.parse(data))
    .filter((product) => product.status === "published");

  return {
    funding: fundingSchema.parse(await readYaml(source("dofinansowania.yml"))),
    rodo: rodoSchema.parse(await readYaml(source("rodo.yml"))),
    koncesja: koncesjaSchema.parse(await readYaml(source("koncesja.yml"))),
    pageDescriptions: Object.fromEntries(Object.entries(seoPageRoutes).map(([key, route]) => {
      return [pathInLocale(route, locale), seo[key as keyof typeof seoPageRoutes].opis];
    })),
    about: aboutSchema.parse(await readYaml(source("about.yml"))),
    company: localizeCompany(companySchema.parse(await readYaml(path.join(contentRoot, "company.yml"))), locale),
    services: orderServicesByLayout(services.map(({ file, data }) => ({
      ...serviceSchema.parse(data),
      slug: serviceSlugFromPath(file),
    }))).map((service) => ({ ...service, slug: localizeAnchor(service.slug, locale)! })),
    heroSlides: home.hero.slides,
    scopeItems: home.scope.items,
    catalogue: catalogue.categories,
    products: locale === "en"
      ? localizeProducts(publishedProducts, catalogue, () => undefined)
      : publishedProducts,
  };
};
