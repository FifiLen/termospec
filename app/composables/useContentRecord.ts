import type { Locale } from "~~/data/locales";

// Request options of a content endpoint. Polish requests keep their original address
// and key; each English record is cached under its own key.
export const contentRequest = (key: string, locale: Locale) => {
  return locale === "pl" ? { key } : { key: `${key}-${locale}`, query: { locale } };
};

// One content record in the language of the open page. While Studio is open, the
// unpublished draft replaces the published Polish record; English has no drafts yet.
export const useContentRecord = async <T>(options: {
  endpoint: string;
  key: string;
  draftKey: string;
}) => {
  // Resolve every Nuxt composable before the await: the Nuxt instance is not
  // restored after an await inside a composable (only in <script setup>).
  const config = useRuntimeConfig();
  const { locale, typeset } = useSiteLocale();
  const studioDraft = useState<T | null>(options.draftKey, () => null);
  const { data } = await useFetch(options.endpoint, contentRequest(options.key, locale.value));

  return computed<T | null>(() => {
    const draft = config.public.studioEnabled && locale.value === "pl" ? studioDraft.value : null;

    return typeset((draft ?? data.value ?? null) as T | null);
  });
};
