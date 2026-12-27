<script setup lang="ts">
// Below `lg`: the open product with the index behind it, and the enquiry link. The page keeps
// it under the header while the visitor scrolls.
const props = defineProps<{
  label?: string;
  open: boolean;
  /** Id of the index the selector opens. */
  controls: string;
}>();

const emit = defineEmits<{ toggle: [] }>();

const { t, links } = useSiteLocale();
const selector = ref<HTMLButtonElement | null>(null);

defineExpose({ focus: () => selector.value?.focus() });
</script>

<template>
  <!-- One shape: the red selector lies on a navy tray whose lower edge is the enquiry link. -->
  <div class="min-h-[var(--catalogue-bar)] rounded-card bg-ink text-white shadow-[0_14px_40px_rgb(10_24_71_/_0.18)]">
    <button
      ref="selector"
      type="button"
      class="flex min-h-[calc(3.5rem*var(--text-scale))] w-full items-center justify-between gap-1.5 rounded-card bg-brand py-2 pe-4 ps-5 text-left focus-visible:outline-white"
      :aria-expanded="props.open"
      :aria-controls="props.controls"
      @click="emit('toggle')"
    >
      <span class="min-w-0">
        <span class="block text-xs font-medium leading-tight">{{ t.catalogue.choose }}</span>
        <span class="mt-0.5 line-clamp-2 type-small font-semibold leading-[1.2] tracking-[-0.01em]">{{ props.label }}</span>
      </span>
      <UIcon
        name="i-lucide-chevron-down"
        class="size-4 shrink-0 transition-transform duration-200 motion-reduce:transition-none"
        :class="props.open ? 'rotate-180' : ''"
        aria-hidden="true"
      />
    </button>

    <NuxtLink
      :to="links.contact"
      class="flex min-h-11 items-center justify-center gap-2 rounded-b-card px-5 type-small font-bold leading-none text-white transition-colors hover:text-white/80 focus-visible:outline-white"
    >
      {{ t.common.sendEnquiry }} <span aria-hidden="true">→</span>
    </NuxtLink>
  </div>
</template>
