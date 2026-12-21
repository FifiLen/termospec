import type { KoncesjaData } from "~~/schemas/koncesja";

export type KoncesjaContent = KoncesjaData & { id: string };

// Page copy from the Studio-editable `content/koncesja.yml`.
// While Studio is open, the unpublished draft replaces the published record.
export const useKoncesja = async () => {
  // Resolve Nuxt composables before the await (see useCompany).
  const config = useRuntimeConfig();
  const studioDraft = useState<KoncesjaContent | null>("studio-koncesja", () => null);
  const { data } = await useFetch<KoncesjaContent>("/api/content/koncesja", {
    key: "koncesja-content",
  });

  return computed(() => {
    return withPolishTypography(config.public.studioEnabled && studioDraft.value
      ? studioDraft.value
      : (data.value ?? null));
  });
};
