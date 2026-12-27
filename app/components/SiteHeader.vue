<script setup lang="ts">
import type { ProductNavigationCategory, ServiceNavigationItem } from "~~/types/navigation";
import type { CompanyData } from "~~/schemas/company";

withDefaults(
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

const route = useRoute();
const { links } = useSiteLocale();
const mobileBar = ref<{ focusMenuButton: (options: FocusOptions) => void } | null>(null);
const mobileMenu = ref<{ focusFirstItem: (options: FocusOptions) => void } | null>(null);
const isScrolled = ref(false);
const isMobileMenuOpen = ref(false);
const isAccessibilityOpen = ref(false);
useAccessibilityPreferences();
const isHeroOverlay = computed(() =>
  route.path === links.value.home && !isScrolled.value && !isMobileMenuOpen.value);
const focusOptions = useKeyboardFocus();
let previousDocumentOverflow = "";
let desktopBreakpoint: MediaQueryList | null = null;
const updateScrollState = () => {
  isScrolled.value = window.scrollY > 8;
};

const setPageInteractionDisabled = (disabled: boolean) => {
  document
    .querySelectorAll<HTMLElement>("main, footer")
    .forEach((element) => {
      element.inert = disabled;
    });
};

const closeMobileMenu = (restoreFocus = false) => {
  isMobileMenuOpen.value = false;

  if (restoreFocus) {
    nextTick(() => mobileBar.value?.focusMenuButton(focusOptions()));
  }
};

const toggleMobileMenu = () => {
  if (isMobileMenuOpen.value) {
    closeMobileMenu(true);
    return;
  }

  isMobileMenuOpen.value = true;
};

const toggleAccessibilityPanel = () => {
  isAccessibilityOpen.value = !isAccessibilityOpen.value;
};

const openAccessibilityPanel = () => {
  closeMobileMenu();
  isAccessibilityOpen.value = true;
};

const handleKeydown = (event: KeyboardEvent) => {
  if (event.key === "Escape" && isMobileMenuOpen.value) {
    closeMobileMenu(true);
  }
};

const handleDesktopBreakpoint = (
  event: MediaQueryListEvent | MediaQueryList,
) => {
  if (event.matches && isMobileMenuOpen.value) {
    closeMobileMenu();
  }
};

watch(isMobileMenuOpen, (isOpen) => {
  if (isOpen) {
    previousDocumentOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    setPageInteractionDisabled(true);
    return;
  }

  document.documentElement.style.overflow = previousDocumentOverflow;
  setPageInteractionDisabled(false);
});

watch(
  mobileMenu,
  (menu) => {
    if (isMobileMenuOpen.value) {
      menu?.focusFirstItem(focusOptions());
    }
  },
  { flush: "post" },
);

watch(
  () => route.fullPath,
  () => {
    closeMobileMenu();
    isAccessibilityOpen.value = false;
  },
);

onMounted(() => {
  updateScrollState();
  desktopBreakpoint = window.matchMedia("(min-width: 64rem)");
  desktopBreakpoint.addEventListener("change", handleDesktopBreakpoint);
  window.addEventListener("scroll", updateScrollState, { passive: true });
  window.addEventListener("keydown", handleKeydown);
});

onBeforeUnmount(() => {
  desktopBreakpoint?.removeEventListener("change", handleDesktopBreakpoint);
  window.removeEventListener("scroll", updateScrollState);
  window.removeEventListener("keydown", handleKeydown);
  document.documentElement.style.overflow = previousDocumentOverflow;
  setPageInteractionDisabled(false);
});
</script>

<template>
  <header
    class="pointer-events-none fixed inset-x-0 top-0 z-50 pt-[var(--site-header-gap)] text-ink"
  >
    <div class="design-shell pointer-events-auto relative">
      <SiteHeaderMobileBar
        ref="mobileBar"
        :is-open="isMobileMenuOpen"
        :overlay="isHeroOverlay"
        :accessibility-open="isAccessibilityOpen"
        @navigate="closeMobileMenu()"
        @toggle="toggleMobileMenu"
        @toggle-accessibility="toggleAccessibilityPanel"
      />
      <SiteHeaderDesktop
        :product-categories="productCategories"
        :services="services"
        :overlay="isHeroOverlay"
        :accessibility-open="isAccessibilityOpen"
        @toggle-accessibility="toggleAccessibilityPanel"
      />
      <AccessibilityPanel :open="isAccessibilityOpen" @close="isAccessibilityOpen = false" />
    </div>

    <Transition
      enter-active-class="transition duration-300 ease-out"
      enter-from-class="translate-x-full opacity-0"
      enter-to-class="translate-x-0 opacity-100"
      leave-active-class="transition duration-200 ease-in"
      leave-from-class="translate-x-0 opacity-100"
      leave-to-class="translate-x-full opacity-0"
    >
      <LazySiteHeaderMobileMenu
        v-if="isMobileMenuOpen"
        ref="mobileMenu"
        :product-categories="productCategories"
        :services="services"
        :service-hotline="serviceHotline"
        @navigate="closeMobileMenu()"
        @open-accessibility="openAccessibilityPanel"
      />
    </Transition>
  </header>
</template>
