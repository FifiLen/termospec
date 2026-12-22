<script setup lang="ts">
import type { ServiceLayoutSlug } from "~~/data/services";

const company = await useCompany();
const services = await useServices();
const studioEditable = useStudioEditable();

// Each section below is a dedicated layout for one service (see `serviceLayoutSlugs`).
const serviceBySlug = (slug: ServiceLayoutSlug) => computed(() => {
  return services.value.find((service) => service.slug === slug);
});

const designService = serviceBySlug("projektowanie-systemow-klimatyzacji-i-wentylacji");
const emergencyService = serviceBySlug("serwis-24-7");
const repairService = serviceBySlug("remonty-urzadzen-chlodniczych");
const metalService = serviceBySlug("obrobka-metali-skrawaniem-i-laserem");
const weldingService = serviceBySlug("uslugi-spawalnicze-i-konstrukcje-stalowe");

const emergencyPrimary = computed(() => emergencyService.value?.sections[0]);
const emergencySummary = computed(() => {
  return emergencyService.value?.sections.slice(1).flatMap((section) => section.paragraphs) ?? [];
});

// „frezowanie – proces usuwania…” becomes a name and its explanation.
const metalProcesses = computed(() => {
  return (metalService.value?.sections[0]?.points ?? []).map((point) => {
    const [name = point, ...description] = point.split(" – ");
    return { name, description: description.join(" – ") };
  });
});

const serviceNumber = (index: number) => String(index + 1).padStart(2, "0");

await usePageSeo("uslugi");
</script>

<template>
  <main aria-label="Usługi" class="bg-surface text-ink">
    <section
      aria-labelledby="services-title"
      class="pb-[clamp(3rem,3.4vw,4.1rem)] pt-[calc(var(--site-header-height)+clamp(3rem,5vw,6rem))]"
    >
      <div class="design-shell">
        <div class="grid gap-8 lg:grid-cols-[58fr_42fr] lg:items-start lg:gap-0">
          <h1 id="services-title" class="design-heading">
            Usługi
          </h1>

          <p class="design-lead max-w-[44rem] lg:pt-[clamp(0.5rem,0.9vw,1.1rem)]">
            Poza działalnością stricte produkcyjną oferujemy szeroki zakres usług – od projektowania i&nbsp;modernizacji instalacji, poprzez montaż i&nbsp;uruchomienie urządzeń, aż po ich regularny serwis, konserwację oraz remonty.
          </p>
        </div>

        <nav aria-label="Zakres usług" class="mt-[clamp(2.5rem,4.15vw,5rem)]">
          <ul class="grid gap-4 sm:grid-cols-2 lg:grid-cols-5 lg:gap-[clamp(1rem,1.6vw,1.9rem)]">
            <li v-for="(service, index) in services" :key="service.slug">
              <a
                :href="`#${service.slug}`"
                class="group flex h-full min-h-[clamp(11rem,13vw,15.5rem)] flex-col rounded-box p-[clamp(1.5rem,2vw,2.4rem)] transition-colors"
                :class="service.slug === 'serwis-24-7' ? 'bg-ink text-white hover:bg-brand' : 'bg-white text-heading hover:bg-ink hover:text-white'"
              >
                <span class="text-[clamp(1rem,1.15vw,1.38rem)] font-semibold leading-none" :class="service.slug === 'serwis-24-7' ? 'text-white' : 'text-brand group-hover:text-white'">
                  {{ serviceNumber(index) }}
                </span>
                <span class="mt-auto pt-8 text-[clamp(1.1rem,1.2vw,1.45rem)] font-bold leading-[1.25]">
                  {{ service.label }}
                </span>
                <span aria-hidden="true" class="mt-4 transition-transform group-hover:translate-x-1" :class="service.slug === 'serwis-24-7' ? 'text-white' : 'text-brand group-hover:text-white'">→</span>
              </a>
            </li>
          </ul>
        </nav>
      </div>
    </section>

    <ServiceSection
      v-if="designService"
      :service="designService"
      :image="{
        src: '/images/realizations/uklad-chlodzenia-instalacja-przemyslowa.webp',
        alt: 'Przemysłowa instalacja chłodnicza Termospec',
        width: 1672,
        height: 941,
      }"
    >
      <ServiceScope :title="designService.sections[0]?.title" :points="designService.sections[0]?.points ?? []" />
      <ServiceDetails :sections="designService.sections.slice(1)" />
    </ServiceSection>

    <!-- An emergency visitor needs the number first, so it takes the place of the photo. -->
    <section
      v-if="emergencyService"
      v-bind="studioEditable(emergencyService.id)"
      :id="emergencyService.slug"
      class="scroll-mt-[var(--site-header-height)] py-[clamp(3.5rem,3.75vw,4.5rem)]"
      :aria-labelledby="`${emergencyService.slug}-title`"
    >
      <div class="design-shell">
        <div class="rounded-card bg-ink p-[clamp(1.75rem,3.85vw,4.6rem)] text-white">
          <div class="grid gap-x-[clamp(2rem,4vw,4.8rem)] gap-y-8 lg:grid-cols-2">
            <div>
              <h2 :id="`${emergencyService.slug}-title`" class="design-heading text-[clamp(2rem,2.82vw,3.4rem)] leading-[1.12] tracking-[-0.015em] text-white">
                {{ emergencyService.label }}
              </h2>
              <div class="mt-[clamp(1.25rem,1.8vw,2.2rem)] space-y-4">
                <p
                  v-for="(paragraph, index) in emergencyService.intro"
                  :key="paragraph"
                  :class="index === 0 ? 'design-lead text-white' : 'design-body text-white/75'"
                >
                  {{ paragraph }}
                </p>
              </div>
            </div>

            <div class="flex flex-col justify-center">
              <ServiceHotline v-if="company" :hotline="company.serviceHotline" />
              <p v-if="emergencyService.cta" class="design-body mt-[clamp(1.25rem,1.6vw,1.9rem)] font-semibold text-white">
                {{ emergencyService.cta }}
              </p>
            </div>
          </div>

          <div class="mt-[clamp(2.5rem,4vw,4.8rem)]">
            <h3 class="design-subheading text-white">{{ emergencyPrimary?.title }}</h3>
            <p v-for="paragraph in emergencyPrimary?.paragraphs" :key="paragraph" class="design-body mt-3 max-w-[58rem] text-white/75">
              {{ paragraph }}
            </p>
            <ul class="mt-[clamp(1.25rem,1.8vw,2.2rem)] grid gap-x-[clamp(2rem,3vw,3.6rem)] gap-y-[clamp(0.75rem,1vw,1.2rem)] md:grid-cols-2 xl:grid-cols-3">
              <li v-for="point in emergencyPrimary?.points" :key="point" class="design-body flex gap-2 text-white">
                <span aria-hidden="true" class="text-brand">–</span>
                <span>{{ point }}</span>
              </li>
            </ul>
          </div>

          <div class="mt-[clamp(2.5rem,4vw,4.8rem)] grid gap-x-[clamp(2rem,4vw,4.8rem)] gap-y-5 lg:grid-cols-2">
            <p v-for="paragraph in emergencySummary" :key="paragraph" class="design-body text-white/75">
              {{ paragraph }}
            </p>
          </div>
        </div>
      </div>
    </section>

    <ServiceSection
      v-if="repairService"
      :service="repairService"
      :image="{
        src: '/images/products/chlodziarka-bezposredniego-dzialania-wyrobisko-ujecie-01.webp',
        alt: 'Urządzenie chłodnicze Termospec podczas pracy',
        width: 1672,
        height: 941,
      }"
    >
      <ServiceScope
        :title="repairService.sections[0]?.title"
        lead="W&nbsp;ramach usług wykonujemy m.in.:"
        :points="repairService.sections[0]?.points ?? []"
      />
      <ServiceDetails :sections="repairService.sections.slice(1)" />
    </ServiceSection>

    <ServiceSection
      v-if="metalService"
      :service="metalService"
      :intro="metalService.intro.slice(0, 1)"
      :image="{
        src: '/images/hero/hero-obrobka-stali.jpg',
        alt: 'Obróbka stali w zakładzie Termospec',
        width: 1920,
        height: 1241,
      }"
    >
      <div class="mt-[clamp(1.5rem,2.4vw,2.9rem)] rounded-card bg-white p-[clamp(1.75rem,3vw,3.6rem)]">
        <p v-for="paragraph in metalService.intro.slice(1)" :key="paragraph" class="design-body">{{ paragraph }}</p>
        <dl class="mt-[clamp(1.25rem,1.8vw,2.2rem)] grid gap-x-[clamp(1.25rem,2vw,2.4rem)] gap-y-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          <div v-for="process in metalProcesses" :key="process.name">
            <dt class="design-subheading text-[clamp(1.2rem,1.3vw,1.55rem)] first-letter:uppercase">{{ process.name }}</dt>
            <dd class="design-body mt-2">{{ process.description }}</dd>
          </div>
        </dl>
      </div>

      <h3 class="mt-[clamp(2.5rem,4vw,4.8rem)] text-[clamp(1.5rem,2.1vw,2.5rem)] font-bold leading-[1.2] tracking-[-0.01em] text-heading">
        Park maszynowy naszej firmy
      </h3>
      <ServiceMachines class="mt-[clamp(1.25rem,1.8vw,2.2rem)]" :machines="metalService.machines" />
      <p v-if="metalService.closing" class="design-body mt-[clamp(1.5rem,2.1vw,2.5rem)] max-w-[60rem]">
        {{ metalService.closing }}
      </p>
    </ServiceSection>

    <!-- No photo until the client supplies one of welding or steel structures. -->
    <ServiceSection v-if="weldingService" :service="weldingService" />

    <section aria-labelledby="services-contact-title" class="py-[clamp(3.5rem,3.75vw,4.5rem)]">
      <div class="design-shell">
        <div class="grid gap-10 rounded-card bg-ink p-[clamp(1.75rem,3.85vw,4.6rem)] text-white lg:grid-cols-[58fr_42fr] lg:items-center lg:gap-[clamp(2rem,4vw,4.8rem)]">
          <div>
            <h2 id="services-contact-title" class="max-w-[24ch] text-[clamp(2rem,2.3vw,2.75rem)] font-bold leading-tight tracking-[-0.015em] text-white">
              Skontaktuj się z&nbsp;nami, aby omówić zakres prac i&nbsp;przygotować ofertę dopasowaną do Twoich potrzeb!
            </h2>
            <p
              v-if="company"
              v-bind="studioEditable(company.id)"
              class="mt-[clamp(1.5rem,2.1vw,2.5rem)] text-[clamp(1.05rem,1.31vw,1.57rem)] leading-[1.6] text-white/90"
            >
              <a :href="telephoneHref(company.phone)" class="hover:text-white max-xl:inline-flex max-xl:min-h-11 max-xl:items-center">tel. {{ company.phone }}</a><br>
              <a :href="`mailto:${company.email}`" class="hover:text-white max-xl:inline-flex max-xl:min-h-11 max-xl:items-center">{{ company.email }}</a>
            </p>
            <NuxtLink to="/#kontakt" class="design-button mt-[clamp(1.5rem,2.1vw,2.5rem)] bg-brand text-white hover:bg-white hover:text-brand">
              wyślij zapytanie <span aria-hidden="true">→</span>
            </NuxtLink>
          </div>

          <ServiceHotline v-if="company" v-bind="studioEditable(company.id)" :hotline="company.serviceHotline" />
        </div>
      </div>
    </section>
  </main>
</template>
