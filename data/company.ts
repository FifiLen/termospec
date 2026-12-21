// Brand constants for site-wide SEO metadata (Open Graph, JSON-LD).
// Contact details, address and registry data live in the Studio-editable
// `content/company.yml` (see `useCompany`).
export const company = {
  name: "Termospec",
  // Square emblem (512×512): Google needs an Organization logo of at least 112×112 px.
  logo: "/icons/icon-512.png",
  ogImage: {
    src: "/images/brand/og-termospec.jpg",
    width: 1200,
    height: 630,
    alt: "Termospec – systemy chłodzenia i wentylacji dla przemysłu",
  },
} as const;
