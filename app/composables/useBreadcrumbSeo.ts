// Search results are not laid out, so their texts need no non-breaking spaces.
export const plainSpaces = (text: string) => text.replaceAll("\u00a0", " ");

// Breadcrumb data shown by search engines in place of the bare address. An empty trail
// adds nothing.
export function useBreadcrumbSeo(trail: () => Array<{ name: string; path: string }>) {
  const siteUrl = useRuntimeConfig().public.siteUrl.replace(/\/+$/, "");

  useHead({
    script: () => {
      const steps = trail();

      return steps.length
        ? [{
            type: "application/ld+json",
            key: "breadcrumb-jsonld",
            innerHTML: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "BreadcrumbList",
              itemListElement: steps.map(({ name, path }, index) => ({
                "@type": "ListItem",
                position: index + 1,
                name: plainSpaces(name),
                item: `${siteUrl}${path}`,
              })),
            }),
          }]
        : [];
    },
  });
}
