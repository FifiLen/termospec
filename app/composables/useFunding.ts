import type { FundingData } from "~~/schemas/funding";

export type FundingContent = FundingData & { id: string };

// Page copy from the Studio-editable `content/dofinansowania.yml`.
// While Studio is open, the unpublished draft replaces the published record.
export const useFunding = () => useContentRecord<FundingContent>({
  endpoint: "/api/content/funding",
  key: "funding-content",
  draftKey: "studio-funding",
});
