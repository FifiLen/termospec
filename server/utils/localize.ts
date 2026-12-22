import { anchorIn } from "#termospec/anchors";

import type { Locale } from "../../data/locales";
import type { ProductData } from "#termospec/product-schema";
import type { CompanyData } from "../../schemas/company";

// Pure helpers that turn canonical Polish records into their English counterparts.
// Anything without an English counterpart is left out, never shown in Polish.

export const localizeAnchor = (anchor: string, locale: Locale) => {
  return locale === "pl" ? anchor : anchorIn("en", anchor);
};

// Contact and registry data have one source (`content/company.yml`), so a phone number
// changed in Studio is right in both languages. Only the words in it are translated.
export const localizeCompany = <T extends CompanyData>(company: T, locale: Locale): T => {
  if (locale === "pl") {
    return company;
  }

  return {
    ...company,
    address: { ...company.address, country: "Poland" },
    fax: company.fax?.replace(/\bwew\.\s*/, "ext. "),
    serviceHotline: { ...company.serviceHotline, label: "24/7 service" },
    registry: {
      ...company.registry,
      // "100.000 PLN" would read as one hundred zlotys in English.
      shareCapital: company.registry.shareCapital
        ?.replace(/(\d)[. ](?=\d{3}(?!\d))/g, "$1,")
        .replace(/^([\d,]+) PLN$/, "PLN $1"),
    },
  };
};

interface CatalogueEntryLabel {
  id: string;
  label: string;
}

interface CatalogueBranch {
  slug: string;
  label: string;
  entries?: CatalogueEntryLabel[];
}

export interface LocalizableCatalogue {
  categories: Array<CatalogueBranch & { groups?: CatalogueBranch[] }>;
}

export interface LocalizableProduct {
  title: string;
  order?: number;
  cataloguePlacement: ProductData["cataloguePlacement"];
}

// English product records placed in the English catalogue. `translate` returns the
// translated sheet of a product, or nothing when it has none; the model then stays in
// the list under its catalogue label, without a sheet.
export const localizeProducts = <T extends LocalizableProduct>(
  products: T[],
  catalogue: LocalizableCatalogue,
  translate: (product: T) => ProductData | undefined,
) => products.flatMap((product) => {
  const { entryId, categorySlug, groupSlug, kind } = product.cataloguePlacement;
  const placement = {
    entryId: anchorIn("en", entryId),
    categorySlug: anchorIn("en", categorySlug),
    groupSlug: groupSlug ? anchorIn("en", groupSlug) : "",
    kind,
  };
  const category = catalogue.categories.find((item) => item.slug === placement.categorySlug);
  const branch = placement.groupSlug
    ? category?.groups?.find((group) => group.slug === placement.groupSlug)
    : category;
  const entry = branch?.entries?.find((item) => item.id === placement.entryId);

  if (!entry || !branch) {
    return [];
  }

  return [{
    title: entry.label,
    category: branch.label,
    order: product.order,
    status: "published" as const,
    ...translate(product),
    stem: `products/${entry.id}`,
    cataloguePlacement: placement as ProductData["cataloguePlacement"],
  }];
});
