<script setup lang="ts">
import type { CompanyContent } from "~/composables/useCompany";

const props = defineProps<{
  company: CompanyContent;
}>();

const studioEditable = useStudioEditable();

interface FooterLink {
  label: string;
  to: string;
}

const companyLinks: FooterLink[] = [
  { label: "o firmie", to: "/o-firmie" },
  { label: "produkty", to: "/produkty" },
  { label: "usługi", to: "/uslugi" },
  { label: "kontakt", to: "/#kontakt" },
];

// Only pages that exist. "certyfikaty", "polityka prywatności" and "mapa strony"
// were inactive labels from the design; add them back with their pages.
const informationLinks: FooterLink[] = [
  { label: "dofinansowania", to: "/dofinansowania" },
  { label: "koncesja", to: "/koncesja" },
  { label: "RODO", to: "/rodo" },
];

const linkGroups = [
  { title: "Firma", links: companyLinks },
  { title: "Informacje", links: informationLinks },
];

const registryDetails = computed(() => {
  const { krs, nip, regon, shareCapital } = props.company.registry;

  return [
    { label: "KRS", value: krs },
    { label: "NIP", value: nip },
    { label: "REGON", value: regon },
    { label: "Kapitał zakładowy", value: shareCapital },
  ].filter((detail) => detail.value);
});

const utilityCards = computed(() => [
  { eyebrow: "kariera", title: "Dołącz do zespołu", to: "/#kontakt" },
  // A breakdown report goes straight to the 24/7 service line.
  { eyebrow: props.company.serviceHotline.label.toLocaleLowerCase("pl"), title: "Zgłoś awarię", to: telephoneHref(props.company.serviceHotline.phone) },
]);

const currentYear = new Date().getFullYear();
</script>

<template>
  <footer class="w-full bg-ink font-sans text-white">
    <div class="design-shell pb-[clamp(2.5rem,2.6vw,3.1rem)] pt-[clamp(3.5rem,5.3vw,6.4rem)]">
      <div class="grid gap-12 lg:grid-cols-2 xl:grid-cols-[minmax(0,620fr)_minmax(0,470fr)_minmax(0,666fr)] xl:gap-0">
        <div class="xl:pe-[clamp(2rem,3vw,3.6rem)]">
          <img
            src="/images/brand/termospec-logo-white.svg"
            alt="Termospec"
            width="229"
            height="33"
            loading="lazy"
            class="h-auto w-[clamp(11rem,11.9vw,14.3rem)]"
          >
          <p class="mt-[clamp(1.5rem,1.6vw,1.9rem)] max-w-[32rem] text-[clamp(1rem,1.05vw,1.25rem)] leading-[1.95] text-white/65">
            Projektujemy i&nbsp;dostarczamy zaawansowane rozwiązania cieplne dla
            przemysłu, górnictwa i&nbsp;energetyki. Niezawodność. Efektywność.
            Inżynieria.
          </p>

          <address
            v-bind="studioEditable(props.company.id)"
            class="mt-[clamp(1.5rem,2.1vw,2.5rem)] text-[clamp(0.95rem,0.92vw,1.1rem)] not-italic leading-[1.9] text-white/65"
          >
            <span class="block">Tel: <a :href="telephoneHref(props.company.phone)" class="text-white hover:text-brand max-xl:inline-flex max-xl:min-h-11 max-xl:items-center">{{ props.company.phone }}</a></span>
            <span v-if="props.company.fax" class="block">Fax: <span class="text-white">{{ props.company.fax }}</span></span>
            <span class="block">E-mail: <a :href="`mailto:${props.company.email}`" class="text-white hover:text-brand max-xl:inline-flex max-xl:min-h-11 max-xl:items-center">{{ props.company.email }}</a></span>
            <span class="block text-white">{{ props.company.address.street }}, {{ props.company.address.postalCode }} {{ props.company.address.city }}, {{ props.company.address.country }}</span>
          </address>

          <p v-bind="studioEditable(props.company.id)" class="mt-[clamp(1.5rem,2.6vw,3.1rem)] text-[clamp(0.85rem,0.92vw,1.1rem)] leading-relaxed text-white/55">
            <!-- Lines break only between entries, never inside a number. -->
            <template v-for="(detail, index) in registryDetails" :key="detail.label">
              <span class="whitespace-nowrap">{{ detail.label }} <span class="text-white/80">{{ detail.value }}</span><span v-if="index < registryDetails.length - 1" aria-hidden="true"> •</span></span>{{ " " }}
            </template>
          </p>
        </div>

        <nav aria-label="Nawigacja w stopce" class="grid grid-cols-2 gap-8 xl:grid-cols-[minmax(0,170fr)_minmax(0,300fr)] xl:gap-0 xl:ps-[0.6vw]">
          <div v-for="group in linkGroups" :key="group.title">
            <h2 class="flex items-center gap-2 text-[clamp(0.8rem,0.78vw,0.95rem)] font-bold uppercase leading-none tracking-[0.44em] text-white">
              <span aria-hidden="true" class="tracking-normal text-brand">–</span>
              {{ group.title }}
            </h2>
            <ul class="mt-[clamp(1rem,1.1vw,1.3rem)] text-[clamp(0.95rem,0.92vw,1.1rem)] leading-[2.5] text-white/65">
              <li v-for="link in group.links" :key="link.label">
                <NuxtLink :to="link.to" class="transition-colors hover:text-white max-xl:inline-flex max-xl:min-h-11 max-xl:min-w-11 max-xl:items-center">
                  {{ bindOneLetterWords(link.label) }}
                </NuxtLink>
              </li>
            </ul>
          </div>
        </nav>

        <div class="lg:col-span-2 xl:col-span-1 xl:ps-[0.15vw]">
          <article class="grid overflow-hidden rounded-[clamp(1.5rem,2.6vw,3.1rem)] bg-brand sm:grid-cols-[202fr_446fr]">
            <NuxtImg
              src="/stopka-img.webp"
              sizes="sm:100vw md:31vw xl:12vw"
              format="webp"
              alt="Serwisant Termospec przy urządzeniu chłodniczym"
              width="941"
              height="1672"
              loading="lazy"
              decoding="async"
              class="h-56 w-full object-cover object-[center_20%] sm:h-full"
            />
            <div class="px-[clamp(1.5rem,2.5vw,3rem)] py-[clamp(1.5rem,1.85vw,2.2rem)]">
              <h2 class="max-w-none text-[clamp(1.4rem,1.5vw,1.8rem)] font-bold leading-[1.26] tracking-[-0.01em] text-white">
                Porozmawiajmy o&nbsp;Twoim projekcie
              </h2>
              <p class="mt-4 text-[clamp(0.85rem,0.8vw,0.95rem)] leading-[1.7] text-white">
                Nasi specjaliści pomogą dobrać optymalne rozwiązania dopasowane do Twoich potrzeb.
              </p>
              <NuxtLink
                to="/#kontakt"
                class="mt-[clamp(1.25rem,1.3vw,1.6rem)] inline-flex min-h-[clamp(2.75rem,3vw,3.6rem)] items-center gap-2 rounded-full bg-ink px-[clamp(1.25rem,1.6vw,1.9rem)] text-[clamp(0.85rem,0.84vw,1rem)] font-medium text-white transition-colors hover:bg-white hover:text-ink"
              >
                wyślij zapytanie <span aria-hidden="true">→</span>
              </NuxtLink>
            </div>
          </article>

          <div class="mt-[clamp(1.5rem,2.9vw,3.5rem)] grid gap-4 sm:grid-cols-2 sm:gap-[clamp(1rem,3vw,3.6rem)]">
            <NuxtLink
              v-for="card in utilityCards"
              :key="card.title"
              :to="card.to"
              class="group rounded-[clamp(1.25rem,1.6vw,1.9rem)] bg-ink-deep px-[clamp(1.5rem,2vw,2.4rem)] py-[clamp(1.25rem,1.6vw,1.9rem)] transition-colors hover:bg-white/10"
            >
              <span class="flex items-center gap-2 text-[clamp(0.75rem,0.72vw,0.86rem)] font-bold uppercase tracking-[0.1em] text-white">
                <span aria-hidden="true" class="text-brand">–</span>
                {{ card.eyebrow }}
              </span>
              <span class="mt-2 flex items-center gap-2 text-[clamp(1.1rem,1.15vw,1.38rem)] font-bold text-white">
                {{ card.title }}
                <span aria-hidden="true" class="text-brand transition-transform group-hover:translate-x-1">→</span>
              </span>
            </NuxtLink>
          </div>
        </div>
      </div>

      <div class="mt-[clamp(2rem,2.1vw,2.5rem)] border-t border-white/25 pt-[clamp(1.25rem,1.6vw,1.9rem)] text-[clamp(0.85rem,0.92vw,1.1rem)] text-white/55">
        <p>© {{ currentYear }} {{ bindOneLetterWords(props.company.legalName) }} Wszelkie prawa zastrzeżone.</p>
      </div>
    </div>
  </footer>
</template>
