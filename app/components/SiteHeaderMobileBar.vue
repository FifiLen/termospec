<script setup lang="ts">
defineProps<{
  isOpen: boolean;
  overlay: boolean;
  accessibilityOpen: boolean;
}>();

const emit = defineEmits<{
  navigate: [];
  toggle: [];
  toggleAccessibility: [];
}>();

const { open: isSearchOpen } = useContentSearch();
const { t, links } = useSiteLocale();
const menuButton = ref<HTMLButtonElement | null>(null);

defineExpose({
  focusMenuButton: (options: FocusOptions) => menuButton.value?.focus(options),
});
</script>

<template>
  <div data-header-layout="compact" class="flex min-h-[var(--site-header-bar)] w-full items-center rounded-full bg-white px-3 shadow-[0_14px_40px_rgb(10_24_71_/_0.09)] lg:hidden">
    <NuxtLink class="inline-flex min-h-11 items-center" :to="links.home" :aria-label="t.common.homeLink" draggable="false" @click="emit('navigate')">
      <img src="/images/brand/termospec-logo.svg" draggable="false" alt="Termospec" width="160" height="23" class="h-auto w-28 min-[360px]:w-32 sm:w-36">
    </NuxtLink>

    <div class="ms-auto flex items-center gap-1.5 ps-2 min-[360px]:gap-2">
      <button
        type="button"
        class="grid size-10 place-items-center rounded-full min-[360px]:size-11 bg-chip text-muted transition-colors hover:text-ink"
        :aria-label="t.header.openSearch"
        @click="isSearchOpen = true"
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
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-4-4" />
        </svg>
      </button>

      <button
        type="button"
        data-accessibility-trigger
        class="grid size-10 place-items-center rounded-full min-[360px]:size-11 transition-colors"
        :class="accessibilityOpen ? 'bg-ink text-white' : 'bg-chip text-muted hover:text-ink'"
        :aria-label="t.common.accessibilitySettings"
        aria-haspopup="dialog"
        aria-controls="accessibility-panel"
        :aria-expanded="accessibilityOpen"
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

      <button
        ref="menuButton"
        type="button"
        class="grid size-10 place-items-center rounded-full min-[360px]:size-11 bg-ink text-white transition-colors hover:bg-brand"
        aria-controls="mobile-navigation-panel"
        :aria-expanded="isOpen"
        :aria-label="isOpen ? t.header.closeMenu : t.header.openMenu"
        @click="emit('toggle')"
      >
        <span class="relative block h-4 w-5" aria-hidden="true">
          <span class="absolute start-0 top-0 block h-px w-5 bg-current" />
          <span class="absolute start-0 top-1/2 block h-px w-5 -translate-y-1/2 bg-current" />
          <span class="absolute bottom-0 start-0 block h-px w-5 bg-current" />
        </span>
      </button>
    </div>
  </div>
</template>
