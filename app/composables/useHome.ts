import type { HomeData } from "~~/schemas/home";

export type HomeContent = HomeData & { id: string };

// Homepage hero, scope cards and contact form topics from the Studio-editable
// `content/home.yml`. While Studio is open, the unpublished draft replaces it.
export const useHome = () => useContentRecord<HomeContent>({
  endpoint: "/api/content/home",
  key: "home-page",
  draftKey: "studio-home",
});
