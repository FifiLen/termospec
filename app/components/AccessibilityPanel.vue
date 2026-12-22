<script setup lang="ts">
import type { AccessibilityTextSize, AccessibilityToggle } from "~/composables/useAccessibilityPreferences";

const props = defineProps<{
  open: boolean;
}>();

const emit = defineEmits<{
  close: [];
}>();

const panel = ref<HTMLElement | null>(null);
const closeButton = ref<HTMLButtonElement | null>(null);

const {
  preferences,
  hasCustomPreferences,
  setTextSize,
  togglePreference,
  resetPreferences,
} = useAccessibilityPreferences();

const textSizes: Array<{
  value: AccessibilityTextSize;
  label: string;
  sampleClass: string;
}> = [
  { value: "default", label: "Zwykły", sampleClass: "text-base" },
  { value: "large", label: "Większy", sampleClass: "text-xl" },
  { value: "largest", label: "Największy", sampleClass: "text-2xl" },
];

// Motion reduced in the operating system always wins, so the switch shows it as on and locked.
const systemReducesMotion = ref(false);

const toggles = computed<Array<{
  name: AccessibilityToggle;
  label: string;
  description: string;
  checked: boolean;
  locked: boolean;
}>>(() => [
  {
    name: "highContrast",
    label: "Wysoki kontrast",
    description: "Czarny tekst na białym tle i wyraźne ramki.",
    checked: preferences.value.highContrast,
    locked: false,
  },
  {
    name: "underlineLinks",
    label: "Podkreślone linki",
    description: "Linki w tekście widać bez rozróżniania kolorów.",
    checked: preferences.value.underlineLinks,
    locked: false,
  },
  {
    name: "textSpacing",
    label: "Większe odstępy w tekście",
    description: "Więcej miejsca między wierszami, słowami i literami.",
    checked: preferences.value.textSpacing,
    locked: false,
  },
  {
    name: "reduceMotion",
    label: "Mniej ruchu",
    description: systemReducesMotion.value
      ? "Włączone w ustawieniach Twojego urządzenia."
      : "Bez animacji i samoczynnej zmiany slajdów.",
    checked: preferences.value.reduceMotion || systemReducesMotion.value,
    locked: systemReducesMotion.value,
  },
]);

const closeFromOutside = (event: PointerEvent) => {
  const target = event.target;

  if (!(target instanceof Node) || panel.value?.contains(target)) {
    return;
  }

  if (target instanceof Element && target.closest("[data-accessibility-trigger]")) {
    return;
  }

  emit("close");
};

const closeAndRestoreFocus = () => {
  emit("close");
  nextTick(() => {
    Array.from(
      document.querySelectorAll<HTMLElement>(
        "[data-accessibility-trigger][aria-expanded='false']",
      ),
    )
      .find((trigger) => trigger.getClientRects().length > 0)
      ?.focus();
  });
};

const handleKeydown = (event: KeyboardEvent) => {
  if (event.key === "Escape") {
    event.preventDefault();
    closeAndRestoreFocus();
  }
};

watch(
  () => props.open,
  async (isOpen) => {
    if (isOpen) {
      systemReducesMotion.value = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      await nextTick();
      closeButton.value?.focus();
      document.addEventListener("pointerdown", closeFromOutside);
      document.addEventListener("keydown", handleKeydown);
      return;
    }

    document.removeEventListener("pointerdown", closeFromOutside);
    document.removeEventListener("keydown", handleKeydown);
  },
);

onBeforeUnmount(() => {
  document.removeEventListener("pointerdown", closeFromOutside);
  document.removeEventListener("keydown", handleKeydown);
});
</script>

<template>
  <Transition
    enter-active-class="transition duration-200 ease-out"
    enter-from-class="-translate-y-2 scale-[0.98] opacity-0"
    enter-to-class="translate-y-0 scale-100 opacity-100"
    leave-active-class="transition duration-150 ease-in"
    leave-from-class="translate-y-0 scale-100 opacity-100"
    leave-to-class="-translate-y-2 scale-[0.98] opacity-0"
  >
    <section
      v-if="props.open"
      id="accessibility-panel"
      ref="panel"
      class="absolute end-0 top-[calc(100%+0.75rem)] z-[60] max-h-[calc(100dvh-var(--site-header-height)-1.5rem)] w-[min(calc(25rem*var(--heading-scale)),100%)] overflow-y-auto overscroll-contain rounded-card bg-white p-4 text-ink shadow-[0_24px_70px_rgb(18_11_56_/_0.18)]"
      role="dialog"
      aria-modal="false"
      aria-labelledby="accessibility-panel-title"
      data-lenis-prevent
    >
      <div class="flex items-center justify-between gap-5 ps-3">
        <h2 id="accessibility-panel-title" class="max-w-none text-xl font-bold leading-tight tracking-[-0.01em] text-heading">Dostosuj widok</h2>
        <button
          ref="closeButton"
          type="button"
          class="grid size-11 shrink-0 place-items-center rounded-full bg-chip text-ink transition-colors hover:bg-ink hover:text-white"
          aria-label="Zamknij panel dostosowania widoku"
          @click="closeAndRestoreFocus"
        >
          <svg class="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
            <path d="m6 6 12 12M18 6 6 18" />
          </svg>
        </button>
      </div>

      <div class="mt-5" role="group" aria-labelledby="accessibility-text-size">
        <p id="accessibility-text-size" class="ps-3 text-base font-semibold">Rozmiar tekstu</p>
        <div class="mt-2.5 grid grid-cols-[repeat(auto-fit,minmax(calc(4.2rem*var(--text-scale)),1fr))] gap-2">
          <button
            v-for="size in textSizes"
            :key="size.value"
            type="button"
            class="flex min-h-20 flex-col items-center justify-end gap-1.5 rounded-nested-4 px-1 pb-3 pt-2 transition-colors"
            :class="preferences.textSize === size.value ? 'bg-ink text-white' : 'bg-surface text-ink hover:bg-chip'"
            :aria-pressed="preferences.textSize === size.value"
            @click="setTextSize(size.value)"
          >
            <span class="font-bold leading-none" :class="size.sampleClass" aria-hidden="true">A</span>
            <span class="text-xs font-medium">{{ size.label }}</span>
          </button>
        </div>
      </div>

      <div class="mt-4 grid gap-2">
        <button
          v-for="toggle in toggles"
          :key="toggle.name"
          type="button"
          role="switch"
          class="flex min-h-16 items-center justify-between gap-4 rounded-nested-4 bg-surface px-4 py-3 text-start transition-colors"
          :class="toggle.locked ? 'cursor-not-allowed' : 'hover:bg-chip'"
          :aria-checked="toggle.checked"
          :aria-disabled="toggle.locked || undefined"
          :aria-labelledby="`accessibility-${toggle.name}-label`"
          :aria-describedby="`accessibility-${toggle.name}-description`"
          @click="toggle.locked || togglePreference(toggle.name)"
        >
          <span>
            <span :id="`accessibility-${toggle.name}-label`" class="block text-base font-semibold leading-snug">{{ bindOneLetterWords(toggle.label) }}</span>
            <span :id="`accessibility-${toggle.name}-description`" class="mt-0.5 block text-sm leading-snug text-muted">{{ bindOneLetterWords(toggle.description) }}</span>
          </span>
          <span
            aria-hidden="true"
            class="flex h-7 w-12 shrink-0 items-center rounded-full p-1 transition-colors"
            :class="toggle.checked ? 'bg-brand' : 'bg-ink/60'"
          >
            <span class="size-5 rounded-full bg-white transition-transform" :class="toggle.checked ? 'translate-x-5' : 'translate-x-0'" />
          </span>
        </button>
      </div>

      <button
        type="button"
        class="mt-2 inline-flex min-h-11 w-full items-center justify-center rounded-full px-5 text-sm font-semibold transition-colors"
        :class="hasCustomPreferences ? 'bg-ink text-white hover:bg-brand' : 'cursor-not-allowed text-muted'"
        :aria-disabled="!hasCustomPreferences || undefined"
        @click="hasCustomPreferences && resetPreferences()"
      >
        Przywróć ustawienia domyślne
      </button>
    </section>
  </Transition>
</template>
