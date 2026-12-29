<script setup lang="ts">
import type { NuxtError } from "#app";

/*
 * Replaces app.vue whenever a page fails (unknown address or a server error),
 * so it stays self-contained: it does not need the header, footer or content
 * API to render. Company phone numbers are shown only if they load.
 */
const props = defineProps<{ error: NuxtError }>();

const isNotFound = computed(() => props.error.statusCode === 404);

const { locale, t, links: pages } = useSiteLocale();

const copy = computed(() => {
  const { error } = t.value;

  return isNotFound.value
    ? {
        documentTitle: error.notFoundDocumentTitle,
        eyebrow: error.code(404),
        title: error.notFoundTitle,
        lead: error.notFoundLead,
      }
    : {
        documentTitle: error.failureDocumentTitle,
        eyebrow: error.code(props.error.statusCode || 500),
        title: error.failureTitle,
        lead: error.failureLead,
      };
});

useHead({
  htmlAttrs: { lang: locale },
  title: () => copy.value.documentTitle,
  meta: [{ name: "robots", content: "noindex" }],
});

const { data: company } = await useFetch("/api/content/company", {
  ...contentRequest("error-company", locale.value),
  default: () => null,
});

const links = computed(() => [
  { label: t.value.error.home, to: pages.value.home },
  { label: t.value.error.products, to: pages.value.products },
  { label: t.value.error.services, to: pages.value.services },
  { label: t.value.error.contact, to: pages.value.contact },
]);

const goTo = (to: string) => clearError({ redirect: to });
</script>

<template>
  <div class="flex min-h-svh flex-col bg-surface text-ink">
    <header class="design-shell pt-[clamp(1.5rem,2.3vw,2.75rem)]">
      <a :href="pages.home" :aria-label="t.common.homeLink" class="inline-flex min-h-11 items-center" @click.prevent="goTo(pages.home)">
        <img src="/images/brand/termospec-logo.svg" alt="Termospec" width="198" height="29" class="h-auto w-[clamp(9.5rem,11vw,13rem)]">
      </a>
    </header>

    <main class="design-shell flex flex-1 items-center py-[clamp(3rem,6vw,7rem)]">
      <section
        aria-labelledby="error-title"
        class="w-full rounded-card bg-white p-[clamp(1.5rem,3.85vw,4.6rem)]"
      >
        <p class="text-xs font-bold uppercase tracking-[0.18em] text-brand">
          {{ copy.eyebrow }}
        </p>
        <h1 id="error-title" class="design-heading type-title leading-[1.12] tracking-[-0.015em] uppercase mt-4">
          {{ copy.title }}
        </h1>
        <p class="design-lead mt-5 max-w-[46rem]">
          {{ copy.lead }}
        </p>

        <nav :aria-label="t.error.links" class="mt-[clamp(2rem,3vw,3.5rem)]">
          <ul class="flex flex-wrap gap-[clamp(0.6rem,0.9vw,1rem)]">
            <li v-for="(link, index) in links" :key="link.to">
              <a
                :href="link.to"
                class="design-button"
                :class="index === 0 ? 'bg-brand text-white hover:bg-ink' : 'bg-field text-ink hover:bg-ink hover:text-white'"
                @click.prevent="goTo(link.to)"
              >
                {{ link.label }}<span v-if="index === 0" aria-hidden="true"> →</span>
              </a>
            </li>
          </ul>
        </nav>

        <p
          v-if="company"
          class="mt-[clamp(2rem,3vw,3.5rem)] flex flex-wrap gap-x-6 type-body text-muted"
        >
          <span>
            {{ t.error.office }}
            <a :href="telephoneHref(company.phone)" class="inline-flex min-h-11 items-center font-medium text-ink hover:text-brand">{{ company.phone }}</a>
          </span>
          <span v-if="company.serviceHotline">
            {{ company.serviceHotline.label }}:
            <a :href="telephoneHref(company.serviceHotline.phone)" class="inline-flex min-h-11 items-center font-medium text-brand hover:text-ink">{{ company.serviceHotline.phone }}</a>
          </span>
          <span>
            {{ t.error.email }}
            <a :href="`mailto:${company.email}`" class="inline-flex min-h-11 items-center font-medium text-ink hover:text-brand">{{ company.email }}</a>
          </span>
        </p>
      </section>
    </main>
  </div>
</template>
