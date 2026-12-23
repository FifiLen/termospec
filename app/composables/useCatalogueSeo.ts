import { cataloguePath } from "~~/data/locales";
import type { ProductNavigationCategory, ProductNavigationGroup } from "~~/types/navigation";

// Title, description and breadcrumb data of the open category or family, taken from the
// catalogue copy. The main catalogue page keeps its texts from `content/seo.yml`.
export async function useCatalogueSeo(
  branch: Ref<{ category: ProductNavigationCategory; group?: ProductNavigationGroup } | undefined>,
) {
  const { locale, t, links } = useSiteLocale();

  useBreadcrumbSeo(() => {
    if (!branch.value) return [];

    const { category, group } = branch.value;

    return [
      { name: t.value.catalogue.products, path: links.value.products },
      ...[category, ...(group ? [group] : [])].map(({ label, slug }) => ({
        name: label,
        path: cataloguePath(locale.value, slug),
      })),
    ];
  });

  await usePageSeo("produkty", () => {
    if (!branch.value) return undefined;

    const { label, description, entries } = branch.value.group ?? branch.value.category;
    const copy = description?.length
      ? description
      : entries.length ? [`${label}: ${entries.map((entry) => entry.label).join(", ")}.`] : [];

    return { title: plainSpaces(label), description: summarize(copy.map(plainSpaces)) };
  });
}
