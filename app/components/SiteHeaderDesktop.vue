<script setup lang="ts">
import type {
  ProductNavigationCategory,
  ServiceNavigationItem,
} from "~~/types/navigation";

const props = withDefaults(
  defineProps<{
    productCategories?: ProductNavigationCategory[];
    services?: ServiceNavigationItem[];
    overlay?: boolean;
    accessibilityOpen: boolean;
  }>(),
  {
    productCategories: () => [],
    services: () => [],
    overlay: false,
  },
);

const emit = defineEmits<{
  toggleAccessibility: [];
}>();

const route = useRoute();
const { open: isSearchOpen } = useContentSearch();
// The pointer closes the panel on every other item of the bar. Focus does not: the panel
// follows the whole bar in tab order, so closing it there would cut off keyboard users.
const openMenu = ref<"products" | "services" | null>(null);

// Between lg and xl (14" laptops with Windows scaling) the bar runs in a compact mode.
const navLinkClass =
  "whitespace-nowrap rounded-full px-2 py-2.5 text-[clamp(1rem,1.18vw,1.42rem)] font-bold transition-colors xl:px-[clamp(0.75rem,0.8vw,1rem)]";

const focusProductMenu = async () => {
  openMenu.value = "products";
  await nextTick();
  document.querySelector<HTMLInputElement>("#desktop-products-menu input")?.focus();
};

watch(() => route.fullPath, () => {
  openMenu.value = null;
});
</script>

<template>
  <div
    data-header-layout="desktop"
    class="relative hidden w-full lg:block"
    @mouseleave="openMenu = null"
    @keydown.esc="openMenu = null"
  >
    <div class="grid min-h-[var(--site-header-bar)] grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4 rounded-full bg-white px-[clamp(1rem,1.6vw,1.9rem)] xl:gap-7 shadow-[0_16px_50px_rgb(10_24_71_/_0.08)]">
      <!-- Not draggable: a slight mouse move during the click would start a drag and lose the click. -->
      <NuxtLink to="/" aria-label="Termospec, strona główna" draggable="false" class="inline-flex min-h-11 items-center xl:pe-2" @mouseenter="openMenu = null">
        <img src="/images/brand/termospec-logo.svg" draggable="false" alt="Termospec" width="275" height="40" class="h-auto w-[clamp(8.5rem,12vw,14.5rem)]">
      </NuxtLink>

      <nav class="flex items-center gap-[clamp(0rem,4vw-2.25rem,0.9rem)] xl:gap-[clamp(0rem,1.1vw,1.4rem)] xl:ps-[clamp(0rem,30vw-23.25rem,1rem)]" aria-label="Główna nawigacja">
        <NuxtLink
          to="/o-firmie"
          :class="[navLinkClass, route.path === '/o-firmie' ? 'text-brand' : 'text-heading hover:text-brand']"
          @mouseenter="openMenu = null"
        >
          O&nbsp;firmie
        </NuxtLink>

        <NuxtLink
          to="/produkty"
          :class="[navLinkClass, openMenu === 'products' || route.path.startsWith('/produkty') ? 'text-brand' : 'text-heading hover:text-brand']"
          :aria-expanded="openMenu === 'products'"
          aria-haspopup="true"
          aria-controls="desktop-products-menu"
          @keydown.down.prevent="focusProductMenu"
          @mouseenter="openMenu = 'products'"
          @focus="openMenu = 'products'"
          @click="openMenu = null"
        >
          Produkty
        </NuxtLink>

        <NuxtLink
          to="/uslugi"
          :class="[navLinkClass, openMenu === 'services' || route.path.startsWith('/uslugi') ? 'text-brand' : 'text-heading hover:text-brand']"
          :aria-expanded="openMenu === 'services'"
          aria-haspopup="true"
          aria-controls="desktop-services-menu"
          @mouseenter="openMenu = 'services'"
          @focus="openMenu = 'services'"
          @click="openMenu = null"
        >
          Usługi
        </NuxtLink>

        <NuxtLink
          to="/#kontakt"
          :class="[navLinkClass, 'text-heading hover:text-brand']"
          @mouseenter="openMenu = null"
        >
          Kontakt
        </NuxtLink>

        <NuxtLink
          to="/koncesja"
          :class="[navLinkClass, route.path === '/koncesja' ? 'text-brand' : 'text-heading hover:text-brand']"
          @mouseenter="openMenu = null"
        >
          Koncesja
        </NuxtLink>
      </nav>

      <div class="flex items-center gap-2 xl:gap-3" @mouseenter="openMenu = null">
        <button
          type="button"
          class="inline-flex min-h-11 min-w-11 items-center justify-center gap-2.5 rounded-full bg-chip px-3 text-sm text-muted transition-colors hover:text-ink xl:px-4"
          @click="isSearchOpen = true"
        >
          <svg
            class="size-4"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.8"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-4-4" />
          </svg>
          <span class="sr-only xl:not-sr-only">szukaj</span>
        </button>

        <div class="flex min-h-11 items-center rounded-full bg-chip p-1 text-xs font-medium">
          <button type="button" class="grid min-h-9 min-w-10 place-items-center rounded-full bg-ink px-3 text-white" aria-pressed="true">PL</button>
          <button type="button" class="grid min-h-9 min-w-10 cursor-not-allowed place-items-center rounded-full px-3 text-ink/42" aria-pressed="false" disabled title="Wersja angielska w przygotowaniu">EN</button>
        </div>

        <button
          type="button"
          data-accessibility-trigger
          class="grid size-11 shrink-0 place-items-center rounded-full transition-colors"
          :class="props.accessibilityOpen ? 'bg-ink text-white' : 'bg-chip text-ink hover:bg-field hover:text-brand'"
          aria-label="Ustawienia dostępności"
          aria-haspopup="dialog"
          aria-controls="accessibility-panel"
          :aria-expanded="props.accessibilityOpen"
          title="Ustawienia dostępności"
          @click="emit('toggleAccessibility')"
        >
          <svg
            class="size-5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <circle cx="16" cy="4" r="1" />
            <path d="m18 19 1-7-6 1M5 8l3-3 5.5 3-2.36 3.5m-6.9 3a5 5 0 0 0 6.88 6" />
            <path d="M13.76 17.5a5 5 0 0 0-6.88-6" />
          </svg>
        </button>

        <NuxtLink
          to="/dofinansowania"
          aria-label="Dofinansowanie ze środków Unii Europejskiej"
          class="ms-1 inline-flex min-h-11 shrink-0 items-center transition-opacity hover:opacity-75 xl:ms-2"
        >
          <NuxtImg src="/images/brand/dofinansowane-przez-ue.png" alt="Dofinansowane przez Unię Europejską" width="423" height="93" class="h-auto w-[clamp(8.25rem,13vw,13.5rem)]" />
        </NuxtLink>
      </div>
    </div>

    <Transition
      enter-active-class="transition duration-200 ease-out"
      enter-from-class="-translate-y-2 opacity-0"
      enter-to-class="translate-y-0 opacity-100"
      leave-active-class="transition duration-150 ease-in"
      leave-from-class="translate-y-0 opacity-100"
      leave-to-class="-translate-y-2 opacity-0"
    >
      <div v-if="openMenu" class="absolute inset-x-0 top-full pt-3">
        <ProductMegaMenu
          v-if="openMenu === 'products'"
          id="desktop-products-menu"
          :categories="props.productCategories"
          @navigate="openMenu = null"
        />
        <ServiceMegaMenu
          v-else
          id="desktop-services-menu"
          :services="props.services"
        />
      </div>
    </Transition>
  </div>
</template>
