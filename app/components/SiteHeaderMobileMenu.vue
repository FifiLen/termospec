<script setup lang="ts">
import { cataloguePath, fundingLogos } from "~~/data/locales";
import type {
  ProductNavigationCategory,
  ServiceNavigationItem,
} from "~~/types/navigation";
import type { CompanyData } from "~~/schemas/company";

const props = withDefaults(
  defineProps<{
    productCategories?: ProductNavigationCategory[];
    services?: ServiceNavigationItem[];
    serviceHotline?: CompanyData["serviceHotline"];
  }>(),
  {
    productCategories: () => [],
    services: () => [],
  },
);

const emit = defineEmits<{
  navigate: [];
  openAccessibility: [];
}>();

const route = useRoute();
const { locale, t, links } = useSiteLocale();
const panel = ref<HTMLElement | null>(null);
const isProductsOpen = ref(route.path.startsWith(links.value.products));
const isServicesOpen = ref(route.path === links.value.services);

defineExpose({
  focusFirstItem: (options: FocusOptions) => {
    panel.value?.querySelector<HTMLElement>("[data-mobile-menu-focus]")?.focus(options);
  },
});
</script>

<template>
  <div id="mobile-navigation-panel" ref="panel" data-header-layout="menu" class="pointer-events-auto fixed inset-0 overflow-y-auto overscroll-contain bg-ink text-white lg:hidden">
    <div class="mx-auto flex min-h-full w-full max-w-xl flex-col px-5 py-5 sm:px-7">
      <div class="flex items-center justify-between">
        <NuxtLink :to="links.home" class="inline-flex min-h-11 items-center" draggable="false" :aria-label="t.common.homeLink" @click="emit('navigate')">
          <img src="/images/brand/termospec-logo-white.svg" draggable="false" alt="Termospec" width="229" height="33" class="h-auto w-32 sm:w-36">
        </NuxtLink>

        <button type="button" class="grid size-11 place-items-center rounded-full bg-white/10 type-subheading text-white transition-colors hover:bg-white/[0.16]" :aria-label="t.mobileMenu.close" @click="emit('navigate')">
          ×
        </button>
      </div>

      <nav class="mt-10" :aria-label="t.mobileMenu.navigation">
        <NuxtLink
          data-mobile-menu-focus
          :to="links.about"
          class="flex min-h-16 items-center justify-between rounded-box px-5 type-subtitle font-medium tracking-[-0.035em] transition-colors"
          :class="route.path === links.about ? 'bg-white/10 text-white' : 'text-white/[0.86] hover:bg-white/[0.06]'"
          @click="emit('navigate')"
        >
          <span>{{ t.mobileMenu.about }}</span><span class="type-body text-brand" aria-hidden="true">→</span>
        </NuxtLink>

        <div>
          <button
            type="button"
            class="flex min-h-16 w-full items-center justify-between rounded-box px-5 text-left type-subtitle font-medium tracking-[-0.035em] text-white/[0.86] transition-colors hover:bg-white/[0.06]"
            :aria-expanded="isProductsOpen"
            aria-controls="mobile-products-list"
            @click="isProductsOpen = !isProductsOpen"
          >
            <span>{{ t.mobileMenu.products }}</span><span class="type-subheading text-white/38" aria-hidden="true">{{ isProductsOpen ? '−' : '+' }}</span>
          </button>
          <div id="mobile-products-list" class="grid transition-[grid-template-rows] duration-300" :class="isProductsOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'" :inert="!isProductsOpen">
            <div class="overflow-hidden">
              <div class="mx-5 mb-4 rounded-box bg-white/[0.06] px-5 py-2">
                <NuxtLink :to="links.products" class="flex min-h-11 items-center justify-between type-small font-semibold text-white" @click="emit('navigate')">
                  {{ t.mobileMenu.fullCatalogue }} <span class="text-brand" aria-hidden="true">→</span>
                </NuxtLink>
                <NuxtLink
                  v-for="category in props.productCategories"
                  :key="category.slug"
                  :to="cataloguePath(locale, category.slug)"
                  prefetch-on="interaction"
                  class="block py-3 type-small text-white/62 hover:text-white"
                  @click="emit('navigate')"
                >
                  {{ category.label }}
                </NuxtLink>
              </div>
            </div>
          </div>
        </div>

        <div>
          <button
            type="button"
            class="flex min-h-16 w-full items-center justify-between rounded-box px-5 text-left type-subtitle font-medium tracking-[-0.035em] text-white/[0.86] transition-colors hover:bg-white/[0.06]"
            :aria-expanded="isServicesOpen"
            aria-controls="mobile-services-list"
            @click="isServicesOpen = !isServicesOpen"
          >
            <span>{{ t.mobileMenu.services }}</span><span class="type-subheading text-white/38" aria-hidden="true">{{ isServicesOpen ? '−' : '+' }}</span>
          </button>
          <div id="mobile-services-list" class="grid transition-[grid-template-rows] duration-300" :class="isServicesOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'" :inert="!isServicesOpen">
            <div class="overflow-hidden">
              <div class="mx-5 mb-4 rounded-box bg-white/[0.06] px-5 py-2">
                <NuxtLink v-for="service in props.services" :key="service.slug" :to="service.href" class="block py-3 type-small text-white/62 hover:text-white" @click="emit('navigate')">
                  {{ service.label }}
                </NuxtLink>
              </div>
            </div>
          </div>
        </div>

        <NuxtLink :to="links.contact" class="flex min-h-16 items-center justify-between rounded-box px-5 type-subtitle font-medium tracking-[-0.035em] text-white/[0.86] transition-colors hover:bg-white/[0.06]" @click="emit('navigate')">
          <span>{{ t.mobileMenu.contact }}</span><span class="type-body text-white/38" aria-hidden="true">→</span>
        </NuxtLink>

        <NuxtLink
          :to="links.concession"
          class="flex min-h-16 items-center justify-between rounded-box px-5 type-subtitle font-medium tracking-[-0.035em] transition-colors"
          :class="route.path === links.concession ? 'bg-white/10 text-white' : 'text-white/[0.86] hover:bg-white/[0.06]'"
          @click="emit('navigate')"
        >
          <span>{{ t.mobileMenu.concession }}</span><span class="type-body text-white/38" aria-hidden="true">→</span>
        </NuxtLink>

        <button
          type="button"
          data-accessibility-trigger
          class="flex min-h-16 w-full items-center justify-between gap-3 rounded-box px-5 py-2 text-left type-subtitle font-medium leading-tight tracking-[-0.035em] text-white/[0.86] transition-colors hover:bg-white/[0.06]"
          aria-controls="accessibility-panel"
          aria-haspopup="dialog"
          aria-expanded="false"
          @click="emit('openAccessibility')"
        >
          <span>{{ t.mobileMenu.accessibility }}</span><span class="type-body text-white/38" aria-hidden="true">→</span>
        </button>
      </nav>

      <a
        v-if="props.serviceHotline"
        :href="telephoneHref(props.serviceHotline.phone)"
        class="mt-8 rounded-box bg-white/10 p-5 transition-colors hover:bg-white/[0.14]"
      >
        <span class="block text-xs text-white/65">{{ props.serviceHotline.label }}</span>
        <span class="mt-2 block type-subtitle font-medium tracking-[-0.025em] text-white">{{ props.serviceHotline.phone }}</span>
      </a>

      <!-- Centred, not stretched: a taller neighbour would turn the round switch into an oval. -->
      <div class="mt-auto flex items-center justify-between gap-3 pt-8">
        <SiteLanguageSwitcher on-dark class="shrink-0" />
        <NuxtLink :to="links.funding" class="flex min-h-13 min-w-0 items-center rounded-box bg-white px-5 transition-colors hover:bg-chip" :aria-label="t.common.fundingLink" @click="emit('navigate')">
          <NuxtImg :src="fundingLogos[locale].src" :width="fundingLogos[locale].width" :height="fundingLogos[locale].height" :alt="t.common.fundingLogoAlt" class="h-auto w-40 min-w-0" />
        </NuxtLink>
      </div>
    </div>
  </div>
</template>
