<script setup lang="ts">
import type { ProductNavigationEntry } from "~~/types/navigation";
import { hasProductContent, polishModelCount } from "~/utils/product-catalogue";

const props = defineProps<{
  entries: ProductNavigationEntry[];
  sheetEntryId?: string;
  isFamily?: boolean;
}>();

const emit = defineEmits<{
  select: [entryId: string];
}>();

const models = computed(() => props.entries.filter((entry) => entry.kind !== "description"));
const extras = computed(() => props.entries.filter((entry) => entry.kind === "description"));
const authoredCount = computed(() => {
  return models.value.filter((entry) => hasProductContent(entry.details)).length;
});

const title = computed(() => {
  if (!models.value.length) return "Zakres oferty";
  if (models.value.every((entry) => entry.kind === "series")) return "Dostępny typoszereg";

  return `${polishModelCount(models.value.length)} w\u00a0tej ${props.isFamily ? "rodzinie" : "kategorii"}`;
});

// A menu or search link can point at a model without a sheet; mark it in the list.
// The hash is unknown during prerendering, so it is read after mounting.
const route = useRoute();
const isMounted = ref(false);
onMounted(() => {
  isMounted.value = true;
});
const linkedEntryId = computed(() => isMounted.value ? route.hash.slice(1) : "");
</script>

<template>
  <ProductCatalogueSection :title="title">
    <ul v-if="models.length" class="flex flex-wrap gap-2">
      <li v-for="entry in models" :key="entry.id">
        <!-- A button, not a hash link: Lenis would add its own offset to anchors. -->
        <button
          v-if="hasProductContent(entry.details)"
          type="button"
          :aria-current="props.sheetEntryId === entry.id ? 'true' : undefined"
          class="inline-flex min-h-11 items-center gap-2 rounded-full bg-ink px-4 text-sm font-semibold text-white transition-colors hover:bg-brand focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
          @click="emit('select', entry.id)"
        >
          {{ entry.label }}
          <small v-if="entry.isDraft" class="text-xs font-semibold">szkic</small>
          <span class="font-medium">– zobacz kartę</span>
          <span aria-hidden="true">↓</span>
        </button>
        <span
          v-else
          :id="entry.id"
          class="inline-flex min-h-11 scroll-mt-[calc(var(--site-header-height)+6rem)] items-center rounded-full bg-surface px-4 text-sm font-semibold text-heading"
          :class="linkedEntryId === entry.id ? 'outline-2 outline-brand' : ''"
        >
          {{ entry.label }}
        </span>
      </li>
    </ul>

    <ul v-if="extras.length" class="grid gap-3" :class="models.length ? 'mt-5' : ''">
      <li
        v-for="entry in extras"
        :id="entry.id"
        :key="entry.id"
        class="flex scroll-mt-[calc(var(--site-header-height)+6rem)] gap-3 text-base font-semibold leading-6 text-heading"
      >
        <span aria-hidden="true" class="text-brand">–</span>
        <a
          v-if="entry.targetSlug"
          :href="`#${entry.targetSlug}`"
          class="group inline-flex items-center gap-3 underline decoration-brand/45 underline-offset-4 transition hover:text-brand"
        >
          <span>{{ entry.label }}</span>
          <span class="text-brand transition-transform group-hover:translate-x-1" aria-hidden="true">→</span>
        </a>
        <span v-else>{{ entry.label }}</span>
      </li>
    </ul>

    <p v-if="models.length > authoredCount" class="mt-5 text-base text-muted">
      {{ authoredCount ? "Parametry i\u00a0dokumentację pozostałych modeli" : "Szczegółowe parametry i\u00a0dokumentację" }} otrzymasz w&nbsp;odpowiedzi na zapytanie.
    </p>
  </ProductCatalogueSection>
</template>
