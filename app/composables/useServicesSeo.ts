import type { ServiceContent } from "~~/schemas/service";
import type { CompanyContent } from "~/composables/useCompany";

// The whole intro; one that ends with a colon continues with the list it announces.
const describe = ({ intro, sections }: ServiceContent) => {
  const text = intro.join(" ");

  return plainSpaces(text.endsWith(":") ? `${text} ${sections[0]?.points.join("; ") ?? ""}.` : text);
};

// All services share one page, so structured data names each of them for search engines,
// with its description and the address of its section.
export function useServicesSeo(
  services: Ref<ServiceContent[]>,
  company: Ref<CompanyContent | null>,
) {
  const { links } = useSiteLocale();
  const siteUrl = useRuntimeConfig().public.siteUrl.replace(/\/+$/, "");

  useHead({
    script: () => [{
      type: "application/ld+json",
      key: "services-jsonld",
      innerHTML: JSON.stringify({
        "@context": "https://schema.org",
        "@graph": services.value.map((service) => {
          const url = `${siteUrl}${links.value.services}#${service.slug}`;

          return {
            "@type": "Service",
            "@id": url,
            url,
            name: plainSpaces(service.label),
            description: describe(service),
            provider: { "@id": `${siteUrl}/#organization` },
            ...(service.key === "serwis-24-7" && company.value && {
              availableChannel: {
                "@type": "ServiceChannel",
                servicePhone: { "@type": "ContactPoint", telephone: company.value.serviceHotline.phone },
              },
            }),
          };
        }),
      }),
    }],
  });
}
