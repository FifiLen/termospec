import type { ServiceContent } from "~~/schemas/service";

// Services from the Studio-editable `content/services/*.yml`, in /uslugi layout order.
// While Studio is open, unpublished drafts replace the published records.
export const useServices = async () => {
  const services = await useContentRecord<ServiceContent[]>({
    endpoint: "/api/content/services",
    key: "services-content",
    draftKey: "studio-services",
  });

  return computed(() => services.value ?? []);
};
