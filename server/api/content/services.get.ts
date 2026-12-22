export default defineEventHandler(async (event) => {
  const services = await findServices(event, contentLocale(event));

  return services.map((service) => ({
    id: service.id,
    key: service.key,
    slug: service.slug,
    label: service.label,
    intro: service.intro,
    sections: service.sections,
    machines: service.machines,
    closing: service.closing,
    cta: service.cta,
  }));
});
