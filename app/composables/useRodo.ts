import type { RodoData } from "~~/schemas/rodo";

export type RodoContent = RodoData & { id: string };

// Page copy from the Studio-editable `content/rodo.yml`.
// While Studio is open, the unpublished draft replaces the published record.
export const useRodo = () => useContentRecord<RodoContent>({
  endpoint: "/api/content/rodo",
  key: "rodo-content",
  draftKey: "studio-rodo",
});
