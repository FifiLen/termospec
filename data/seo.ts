// Public route of each page entry in the Studio-editable `content/seo.yml`.
export const seoPageRoutes = {
  stronaGlowna: "/",
  oFirmie: "/o-firmie",
  uslugi: "/uslugi",
  produkty: "/produkty",
  dofinansowania: "/dofinansowania",
  rodo: "/rodo",
  koncesja: "/koncesja",
} as const;

// Capitals as in the logo and in the titles of the previous website.
export const pageTitleTemplate = "%s | TERMOSPEC";

// The homepage title already names the brand, so it skips the template.
export const standaloneSeoTitlePages = ["stronaGlowna"] as const;
