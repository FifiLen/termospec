import { pageTitleTemplate, standaloneSeoTitlePages } from "~~/data/seo";
import type { SeoData, SeoPageKey } from "~~/schemas/seo";

export type SeoContent = SeoData & { id: string };

// Page title and description from the Studio-editable `content/seo.yml`.
// While Studio is open, the unpublished draft replaces the published record.
// `override` supplies the texts of an address that shares the page, such as one catalogue family.
export async function usePageSeo(
  page: SeoPageKey,
  override?: () => { title: string; description?: string } | undefined,
) {
  // Register every Nuxt composable before the await; the meta getters read the
  // fetched record once it resolves.
  const config = useRuntimeConfig();
  const studioSeo = useState<SeoContent | null>("studio-seo", () => null);
  const { locale } = useSiteLocale();
  const request = useFetch<SeoContent>("/api/content/seo", contentRequest("seo-content", locale.value));

  const entry = computed(() => {
    const seo = config.public.studioEnabled && locale.value === "pl" && studioSeo.value
      ? studioSeo.value
      : request.data.value;
    return seo?.[page];
  });
  const standaloneTitle = (standaloneSeoTitlePages as readonly SeoPageKey[]).includes(page);
  const pageTitle = () => override?.()?.title ?? entry.value?.tytul;
  // Without copy of its own such an address has no description: repeating the page's would
  // describe a different content.
  const description = () => (override?.() ?? { description: entry.value?.opis }).description || undefined;

  if (standaloneTitle) {
    useHead({ titleTemplate: "%s" });
  }

  useSeoMeta({
    title: pageTitle,
    description,
    ogTitle: () => {
      const title = pageTitle();
      return title && !standaloneTitle ? pageTitleTemplate.replace("%s", title) : title;
    },
    ogDescription: description,
  });

  await request;
}
