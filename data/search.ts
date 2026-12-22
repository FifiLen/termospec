export type SearchQuickLink = {
  label: string;
  description: string;
  to: string;
  icon?: string;
};

export type SearchQuickLinkGroup = {
  id: string;
  label: string;
  items: SearchQuickLink[];
};

export const searchQuickLinks: Record<"pl" | "en", SearchQuickLinkGroup[]> = {
  pl: [
    {
      id: "offer",
      label: "Oferta",
      items: [
        {
          label: "Produkty",
          description: "Pełny katalog urządzeń, systemów i typoszeregów Termospec.",
          to: "/produkty",
          icon: "i-lucide-file",
        },
        {
          label: "Usługi",
          description: "Projektowanie, serwis, remonty, obróbka metali oraz konstrukcje stalowe.",
          to: "/uslugi",
          icon: "i-lucide-file",
        },
        {
          label: "Serwis i wsparcie techniczne",
          description: "Utrzymanie ruchu, serwis urządzeń oraz zgłoszenia przeglądów i awarii.",
          to: "/uslugi#serwis-24-7",
          icon: "i-lucide-file",
        },
      ],
    },
    {
      id: "company",
      label: "Firma",
      items: [
        {
          label: "O firmie",
          description: "Doświadczenie Termospec i historia działalności.",
          to: "/o-firmie",
          icon: "i-lucide-file",
        },
        {
          label: "Kariera",
          description: "Dołącz do zespołu Termospec i skontaktuj się z nami w sprawie rekrutacji.",
          to: "/#kontakt",
          icon: "i-lucide-file",
        },
      ],
    },
    {
      id: "contact-and-documents",
      label: "Kontakt i dokumenty",
      items: [
        {
          label: "Kontakt",
          description: "Adres, telefony, e-mail i serwis 24/7 – zapytania ofertowe, techniczne i serwisowe.",
          to: "/#kontakt",
          icon: "i-lucide-file",
        },
        {
          label: "Dofinansowania i dotacje",
          description: "Projekty współfinansowane z Funduszy Europejskich i programów regionalnych.",
          to: "/dofinansowania",
          icon: "i-lucide-file",
        },
        {
          label: "RODO",
          description: "Klauzula informacyjna dotycząca przetwarzania danych osobowych.",
          to: "/rodo",
          icon: "i-lucide-file",
        },
      ],
    },
  ],
  en: [
    {
      id: "offer",
      label: "What we offer",
      items: [
        {
          label: "Products",
          description: "The full catalogue of Termospec units, systems and series.",
          to: "/en/products",
          icon: "i-lucide-file",
        },
        {
          label: "Services",
          description: "Design, servicing, overhauls, metalworking and steel structures.",
          to: "/en/services",
          icon: "i-lucide-file",
        },
        {
          label: "Service and technical support",
          description: "Plant maintenance, equipment servicing, inspection requests and breakdown reports.",
          to: "/en/services#service-24-7",
          icon: "i-lucide-file",
        },
      ],
    },
    {
      id: "company",
      label: "Company",
      items: [
        {
          label: "About us",
          description: "Termospec’s experience and company history.",
          to: "/en/about",
          icon: "i-lucide-file",
        },
        {
          label: "Careers",
          description: "Join the Termospec team and contact us about job opportunities.",
          to: "/en#contact",
          icon: "i-lucide-file",
        },
      ],
    },
    {
      id: "contact-and-documents",
      label: "Contact and documents",
      items: [
        {
          label: "Contact",
          description: "Address, telephone numbers, e-mail and 24/7 service – quotation, technical and service enquiries.",
          to: "/en#contact",
          icon: "i-lucide-file",
        },
        {
          label: "EU funding and grants",
          description: "Projects co-financed by European Funds and regional programmes.",
          to: "/en/eu-funding",
          icon: "i-lucide-file",
        },
        {
          label: "Privacy notice (GDPR)",
          description: "Information notice on the processing of personal data.",
          to: "/en/privacy",
          icon: "i-lucide-file",
        },
      ],
    },
  ],
};
