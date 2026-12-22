import type { KoncesjaData } from "~~/schemas/koncesja";

export type KoncesjaContent = KoncesjaData & { id: string };

// Page copy from the Studio-editable `content/koncesja.yml`.
// While Studio is open, the unpublished draft replaces the published record.
export const useKoncesja = () => useContentRecord<KoncesjaContent>({
  endpoint: "/api/content/koncesja",
  key: "koncesja-content",
  draftKey: "studio-koncesja",
});
