import type { AboutData } from "~~/schemas/about";

export type AboutContent = AboutData & { id: string };

// Company page copy, key figures and timeline from the Studio-editable `content/about.yml`.
// While Studio is open, the unpublished draft replaces the published record.
export const useAbout = () => useContentRecord<AboutContent>({
  endpoint: "/api/content/about",
  key: "about-content",
  draftKey: "studio-about",
});
