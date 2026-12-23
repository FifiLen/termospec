import type { ProductData } from "~~/schemas/product";
import type {
  ProductNavigationCategory,
  ProductNavigationEntry,
  ProductNavigationGroup,
} from "~~/types/navigation";
import type {
  ProductFamily,
  ProductMedia,
  ProductRelatedProject,
  ProductSection,
  ProductTechnicalDataRow,
} from "~~/types/products";

export type CatalogueProductRecord = Partial<ProductData> & {
  fsPath?: string;
  stem?: string;
};

export type CatalogueCategoryRecord = Omit<
  ProductNavigationCategory,
  "entries" | "groups"
> & {
  entries?: ProductNavigationEntry[];
  groups?: Array<Omit<ProductNavigationGroup, "entries"> & {
    entries?: ProductNavigationEntry[];
  }>;
};

export const normalizeCatalogueCategories = (
  categories: CatalogueCategoryRecord[] | null | undefined,
): ProductNavigationCategory[] => {
  return (categories ?? []).map((category) => ({
    ...category,
    entries: category.entries ?? [],
    groups: (category.groups ?? []).map((group) => ({
      ...group,
      entries: group.entries ?? [],
    })),
  }));
};

const toArray = <T>(value: T[] | null | undefined): T[] => {
  return Array.isArray(value) ? value : [];
};

export const normalizeCatalogueText = (value: string) => {
  return value
    .toLocaleLowerCase("pl-PL")
    // Displayed labels carry non-breaking spaces; typed queries do not.
    .replace(/\u00a0/g, " ")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/ł/g, "l");
};

export const filterCatalogueCategories = (
  categories: ProductNavigationCategory[],
  search: string,
): ProductNavigationCategory[] => {
  const query = normalizeCatalogueText(search.trim());
  const matches = (label: string) => normalizeCatalogueText(label).includes(query);

  if (!query) return categories;

  return categories.flatMap((category) => {
    if (matches(category.label)) return [category];

    const entries = category.entries.filter((entry) => matches(entry.label));
    const groups = category.groups.flatMap((group) => {
      if (matches(group.label)) return [group];
      const matchingEntries = group.entries.filter((entry) => matches(entry.label));
      return matchingEntries.length ? [{ ...group, entries: matchingEntries }] : [];
    });

    return entries.length || groups.length ? [{ ...category, entries, groups }] : [];
  });
};

export const productSlug = (
  product: CatalogueProductRecord,
  fallbackTitle: string,
) => {
  const source = product.fsPath || product.stem || fallbackTitle;
  const filename = source.split("/").pop() || source;

  return normalizeCatalogueText(filename)
    .replace(/\.(?:ya?ml|json)$/i, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
};

export const toProductFamily = (
  product: CatalogueProductRecord,
  title: string,
): ProductFamily => {
  return {
    title,
    slug: productSlug(product, title),
    modelCode: product.modelCode?.trim() ?? "",
    category: product.category?.trim() || "Bez kategorii",
    order: Number(product.order ?? 100),
    isFeatured: product.isFeatured ?? false,
    lead: product.lead?.trim() ?? "",
    shortDescription: product.shortDescription?.trim() ?? "",
    powerRange: product.powerRange?.trim() ?? "",
    applications: toArray(product.applications),
    components: toArray(product.components),
    features: toArray(product.features),
    serviceScope: toArray(product.serviceScope),
    specs: toArray(product.specs),
    technicalData: toArray(product.technicalData)
      .filter((row) => row.label?.trim() && row.value?.trim())
      .map<ProductTechnicalDataRow>((row) => ({
        label: row.label.trim(),
        value: row.value.trim(),
        unit: row.unit?.trim() ?? "",
      })),
    technicalNotes: toArray(product.technicalNotes),
    relatedProducts: toArray(product.relatedProducts),
    sections: toArray(product.sections).map<ProductSection>((section) => ({
      title: section.title,
      body: section.body,
      items: toArray(section.items),
    })),
    heroImage: product.heroImage?.trim() ?? "",
    imageAlt: product.imageAlt?.trim() ?? "",
    headerSketch: (product.headerSketch as ProductMedia | null | undefined) ?? null,
    gallery: toArray(product.gallery) as ProductMedia[],
    documents: toArray(product.documents).filter((document) => {
      return document.title?.trim() && document.file?.trim();
    }),
    relatedProjects: toArray(product.relatedProjects).map<ProductRelatedProject>(
      (project) => ({
        ...project,
        scope: toArray(project.scope),
      }),
    ),
  };
};

export const mergeProductsIntoCatalogue = (
  categories: ProductNavigationCategory[],
  products: CatalogueProductRecord[],
) => {
  const merged = structuredClone(categories);
  const sortedProducts = [...products].sort((left, right) => {
    return (left.order ?? 100) - (right.order ?? 100)
      || (left.title ?? "").localeCompare(right.title ?? "", "pl");
  });

  for (const product of sortedProducts) {
    const title = product.title?.trim();
    const placement = product.cataloguePlacement;

    if (!title || !placement?.categorySlug) {
      continue;
    }

    const category = merged.find((item) => item.slug === placement.categorySlug);

    if (!category) {
      continue;
    }

    const targetEntries = placement.groupSlug
      ? category.groups.find((group) => group.slug === placement.groupSlug)?.entries
      : category.entries;

    if (!targetEntries) {
      continue;
    }

    const stableEntryId = placement.entryId?.trim() || productSlug(product, title);
    const existingEntry = targetEntries.find((entry) => entry.id === stableEntryId)
      ?? (!placement.entryId
        ? targetEntries.find((entry) => {
            return entry.label.localeCompare(title, "pl", {
              sensitivity: "base",
            }) === 0;
          })
        : undefined);
    const details = toProductFamily(product, title);

    if (existingEntry) {
      existingEntry.source = "product";
      existingEntry.isDraft = product.status !== "published";
      existingEntry.details = details;
      continue;
    }

    targetEntries.push({
      id: stableEntryId,
      label: title,
      kind: placement.kind ?? "model",
      source: "product",
      isDraft: product.status !== "published",
      details,
    });
  }

  return merged;
};

// A placed record with only its title and placement has nothing to show yet;
// the catalogue renders an inquiry empty state for it instead of a bare title.
export const hasProductContent = (product: ProductFamily | undefined) => {
  if (!product) return false;

  return Boolean(
    product.shortDescription
    || product.lead
    || product.powerRange
    || product.specs.length
    || product.sections.length
    || product.applications.length
    || product.features.length
    || product.components.length
    || product.serviceScope.length
    || product.technicalData.length
    || product.gallery.length
    || product.documents.length
    || product.relatedProjects.length,
  );
};

export const selectableCatalogueEntries = (
  entries: ProductNavigationEntry[],
) => {
  return entries.filter((entry) => entry.kind !== "description");
};

export interface CatalogueSelectionState {
  categorySlug: string;
  groupSlug: string;
  entryId: string;
}

export const resolveCatalogueSelection = (
  categories: ProductNavigationCategory[],
  current: CatalogueSelectionState,
): CatalogueSelectionState | null => {
  const category = categories.find((item) => {
    return item.slug === current.categorySlug;
  }) ?? categories[0];

  if (!category) {
    return null;
  }

  const group = category.groups.find((item) => {
    return item.slug === current.groupSlug;
  }) ?? category.groups[0];
  const entries = selectableCatalogueEntries(group?.entries ?? category.entries);
  const entryId = entries.some((entry) => entry.id === current.entryId)
    ? current.entryId
    : (entries[0]?.id ?? "");

  return {
    categorySlug: category.slug,
    groupSlug: group?.slug ?? "",
    entryId,
  };
};

// Where a catalogue anchor leads: a category, one of its families, or a model listed on
// the page of either. Undefined when the catalogue has no such anchor.
export const findCatalogueBranch = (
  categories: ProductNavigationCategory[],
  anchor: string,
) => {
  if (!anchor) return undefined;

  for (const category of categories) {
    if (category.slug === anchor) return { category };
    if (category.entries.some((entry) => entry.id === anchor)) return { category, entryId: anchor };

    for (const group of category.groups) {
      if (group.slug === anchor) return { category, group };
      if (group.entries.some((entry) => entry.id === anchor)) return { category, group, entryId: anchor };
    }
  }

  return undefined;
};
