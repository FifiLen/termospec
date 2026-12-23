import { company } from "~~/data/company";
import {
  defaultHreflangLocale,
  locales,
  openGraphLocales,
  pageOfPath,
  pathInLocale,
} from "~~/data/locales";
import type { CompanyContent } from "~/composables/useCompany";

// Site-wide page language, canonical and hreflang URLs, Open Graph defaults and
// Organization and WebSite JSON-LD.
export function useSiteSeo(contact: Ref<CompanyContent | null>) {
  const route = useRoute();
  const { locale, t } = useSiteLocale();
  const siteUrl = useRuntimeConfig().public.siteUrl.replace(/\/+$/, "");

  const canonicalUrl = computed(() => {
    const path = route.path === "/" ? "/" : route.path.replace(/\/+$/, "");
    return `${siteUrl}${path}`;
  });

  // Both versions list the same alternates, so the pair is always reciprocal.
  const alternateLinks = computed(() => {
    if (!pageOfPath(route.path)) {
      return [];
    }

    const href = (language: (typeof locales)[number]) => `${siteUrl}${pathInLocale(route.path, language)}`;

    return [
      ...locales.map((language) => ({ rel: "alternate" as const, hreflang: language as string, href: href(language) })),
      { rel: "alternate" as const, hreflang: "x-default", href: href(defaultHreflangLocale) },
    ];
  });

  useHead({
    htmlAttrs: { lang: locale },
    link: () => [{ rel: "canonical", href: canonicalUrl.value }, ...alternateLinks.value],
    script: [
      {
        type: "application/ld+json",
        key: "organization-jsonld",
        innerHTML: computed(() => JSON.stringify(organizationJsonLd(siteUrl, contact.value))),
      },
      {
        type: "application/ld+json",
        key: "website-jsonld",
        // Site name shown by search engines above the page title.
        innerHTML: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "WebSite",
          "@id": `${siteUrl}/#website`,
          name: company.name,
          alternateName: company.name.toUpperCase(),
          url: `${siteUrl}/`,
          inLanguage: locales,
          publisher: { "@id": `${siteUrl}/#organization` },
        }),
      },
    ],
  });

  useSeoMeta({
    ogType: "website",
    ogSiteName: company.name,
    ogLocale: () => openGraphLocales[locale.value],
    ogLocaleAlternate: () => locales
      .filter((language) => language !== locale.value)
      .map((language) => openGraphLocales[language]),
    ogUrl: canonicalUrl,
    ogImage: `${siteUrl}${company.ogImage.src}`,
    ogImageWidth: company.ogImage.width,
    ogImageHeight: company.ogImage.height,
    ogImageAlt: () => t.value.seo.ogImageAlt,
    twitterCard: "summary_large_image",
  });
}

function organizationJsonLd(siteUrl: string, contact: CompanyContent | null) {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${siteUrl}/#organization`,
    name: company.name,
    url: `${siteUrl}/`,
    logo: `${siteUrl}${company.logo}`,
    ...(contact && {
      legalName: contact.legalName,
      email: contact.email,
      telephone: contact.phone,
      ...(contact.fax && { faxNumber: contact.fax }),
      taxID: contact.registry.nip,
      address: {
        "@type": "PostalAddress",
        streetAddress: contact.address.street,
        postalCode: contact.address.postalCode,
        addressLocality: contact.address.city,
        addressCountry: "PL",
      },
      contactPoint: [{
        "@type": "ContactPoint",
        contactType: "technical support",
        name: contact.serviceHotline.label,
        telephone: contact.serviceHotline.phone,
      }],
    }),
  };
}
