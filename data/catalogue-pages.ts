// Catalogue categories and families, each with its own address. Read from the catalogue
// content, so a branch added in Studio gets a page, a sitemap entry and prerendering.
interface CatalogueBranches {
  categories: Array<{ slug: string; groups?: Array<{ slug: string }> | null }>;
}

export const cataloguePageSlugs = (catalogue: CatalogueBranches | null | undefined) => {
  return (catalogue?.categories ?? []).flatMap((category) => {
    return [category.slug, ...(category.groups ?? []).map((group) => group.slug)];
  });
};
