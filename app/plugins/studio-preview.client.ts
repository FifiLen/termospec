import type { CatalogueProductRecord } from "~/utils/product-catalogue";
import { aboutSchema } from "~~/schemas/about";
import { companySchema } from "~~/schemas/company";
import { fundingSchema } from "~~/schemas/funding";
import { homeSchema } from "~~/schemas/home";
import { koncesjaSchema } from "~~/schemas/koncesja";
import { rodoSchema } from "~~/schemas/rodo";
import { seoSchema } from "~~/schemas/seo";
import { serviceSchema, type ServiceContent } from "~~/schemas/service";
import { orderServicesByLayout, serviceSlugFromPath } from "~~/data/services";
import { realizationSchema, type RealizationContent } from "~~/schemas/realization";
import type { AboutContent } from "~/composables/useAbout";
import type { CompanyContent } from "~/composables/useCompany";
import type { FundingContent } from "~/composables/useFunding";
import type { HomeContent } from "~/composables/useHome";
import type { KoncesjaContent } from "~/composables/useKoncesja";
import type { RodoContent } from "~/composables/useRodo";
import type { SeoContent } from "~/composables/usePageSeo";
import type { StudioHost } from "~~/types/studio";

export default defineNuxtPlugin((nuxtApp) => {
  const studioProducts = useState<CatalogueProductRecord[]>(
    "studio-catalogue-products",
    () => [],
  );
  const isStudioPreview = useState("studio-catalogue-preview", () => false);
  const studioRealizations = useState<RealizationContent[]>(
    "studio-realizations",
    () => [],
  );
  const isRealizationPreview = useState("studio-realizations-preview", () => false);
  const studioCompany = useState<CompanyContent | null>("studio-company", () => null);
  const studioAbout = useState<AboutContent | null>("studio-about", () => null);
  const studioHome = useState<HomeContent | null>("studio-home", () => null);
  const studioSeo = useState<SeoContent | null>("studio-seo", () => null);
  const studioFunding = useState<FundingContent | null>("studio-funding", () => null);
  const studioRodo = useState<RodoContent | null>("studio-rodo", () => null);
  const studioKoncesja = useState<KoncesjaContent | null>("studio-koncesja", () => null);
  const studioServices = useState<ServiceContent[] | null>("studio-services", () => null);

  let refreshTimer: number | undefined;
  let refreshPending = false;
  let refreshErrorReported = false;

  const refreshStudioDocuments = async () => {
    if (refreshPending) {
      return;
    }

    const host: StudioHost | undefined = window.useStudioHost?.();

    if (!host) {
      isStudioPreview.value = false;
      studioProducts.value = [];
      isRealizationPreview.value = false;
      studioRealizations.value = [];
      studioCompany.value = null;
      studioAbout.value = null;
      studioHome.value = null;
      studioSeo.value = null;
      studioFunding.value = null;
      studioRodo.value = null;
      studioKoncesja.value = null;
      studioServices.value = null;
      return;
    }

    refreshPending = true;

    try {
      const documents = await host.document.db.list();
      const products = documents.filter((document) => {
        return document.fsPath?.startsWith("products/");
      });
      studioProducts.value = products;
      isStudioPreview.value = true;
      studioRealizations.value = documents
        .flatMap((document) => {
          if (!document.fsPath?.startsWith("realizations/")) {
            return [];
          }

          const result = realizationSchema.safeParse(document);

          return result.success
            ? [{ ...result.data, id: typeof document.id === "string" ? document.id : undefined }]
            : [];
        })
        .sort((left, right) => left.order - right.order);
      isRealizationPreview.value = true;

      const companyDocument = documents.find((document) => document.fsPath === "company.yml");
      const company = companySchema.safeParse(companyDocument);
      // An invalid draft keeps the last valid preview instead of blanking contact details.
      if (company.success && typeof companyDocument?.id === "string") {
        studioCompany.value = { ...company.data, id: companyDocument.id };
      }

      const aboutDocument = documents.find((document) => document.fsPath === "about.yml");
      const about = aboutSchema.safeParse(aboutDocument);
      if (about.success && typeof aboutDocument?.id === "string") {
        studioAbout.value = { ...about.data, id: aboutDocument.id };
      }

      const homeDocument = documents.find((document) => document.fsPath === "home.yml");
      const home = homeSchema.safeParse(homeDocument);
      if (home.success && typeof homeDocument?.id === "string") {
        studioHome.value = { ...home.data, id: homeDocument.id };
      }

      const seoDocument = documents.find((document) => document.fsPath === "seo.yml");
      const seo = seoSchema.safeParse(seoDocument);
      if (seo.success && typeof seoDocument?.id === "string") {
        studioSeo.value = { ...seo.data, id: seoDocument.id };
      }

      const fundingDocument = documents.find((document) => document.fsPath === "dofinansowania.yml");
      const funding = fundingSchema.safeParse(fundingDocument);
      if (funding.success && typeof fundingDocument?.id === "string") {
        studioFunding.value = { ...funding.data, id: fundingDocument.id };
      }

      const rodoDocument = documents.find((document) => document.fsPath === "rodo.yml");
      const rodo = rodoSchema.safeParse(rodoDocument);
      if (rodo.success && typeof rodoDocument?.id === "string") {
        studioRodo.value = { ...rodo.data, id: rodoDocument.id };
      }

      const koncesjaDocument = documents.find((document) => document.fsPath === "koncesja.yml");
      const koncesja = koncesjaSchema.safeParse(koncesjaDocument);
      if (koncesja.success && typeof koncesjaDocument?.id === "string") {
        studioKoncesja.value = { ...koncesja.data, id: koncesjaDocument.id };
      }

      const serviceResults = documents
        .filter((document) => document.fsPath?.startsWith("services/"))
        .map((document) => ({ document, result: serviceSchema.safeParse(document) }));
      // Keep the last valid preview while any service draft fails validation mid-edit.
      if (serviceResults.length && serviceResults.every(({ result }) => result.success)) {
        studioServices.value = orderServicesByLayout(serviceResults.flatMap(({ document, result }) => {
          return result.success
            ? [{
                ...result.data,
                slug: serviceSlugFromPath(document.fsPath ?? ""),
                id: typeof document.id === "string" ? document.id : undefined,
              }]
            : [];
        }));
      }

      refreshErrorReported = false;
    } catch (error) {
      if (!studioProducts.value.length) {
        isStudioPreview.value = false;
      }

      if (!studioRealizations.value.length) {
        isRealizationPreview.value = false;
      }

      if (!refreshErrorReported) {
        console.warn(
          "Nie udało się odświeżyć treści ze Studio. Zachowano ostatnie dostępne dane.",
          error,
        );
        refreshErrorReported = true;
      }
    } finally {
      refreshPending = false;
    }
  };

  const start = () => {
    void refreshStudioDocuments();
    refreshTimer = window.setInterval(refreshStudioDocuments, 1000);
    window.addEventListener("termospec:product-updated", refreshStudioDocuments);
    window.addEventListener("termospec:realization-updated", refreshStudioDocuments);
  };

  const stop = () => {
    if (refreshTimer) {
      window.clearInterval(refreshTimer);
    }

    window.removeEventListener("termospec:product-updated", refreshStudioDocuments);
    window.removeEventListener("termospec:realization-updated", refreshStudioDocuments);
    window.removeEventListener("beforeunload", stop);
  };

  nuxtApp.hook("app:mounted", () => {
    start();
    window.addEventListener("beforeunload", stop);
  });

  if (import.meta.hot) {
    import.meta.hot.dispose(stop);
  }
});
