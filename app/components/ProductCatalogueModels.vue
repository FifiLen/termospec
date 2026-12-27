<script setup lang="ts">
import { cataloguePath } from "~~/data/locales";
import type { ProductNavigationEntry } from "~~/types/navigation";
import { hasProductContent } from "~/utils/product-catalogue";

const props = defineProps<{
  entries: ProductNavigationEntry[];
  sheetEntryId?: string;
  isFamily?: boolean;
  heading?: "h2" | "h3";
}>();

const emit = defineEmits<{
  select: [entryId: string];
}>();

const { locale, t } = useSiteLocale();

const models = computed(() => props.entries.filter((entry) => entry.kind !== "description"));
const extras = computed(() => props.entries.filter((entry) => entry.kind === "description"));
const authoredCount = computed(() => {
  return models.value.filter((entry) => hasProductContent(entry.details)).length;
});

const title = computed(() => {
  if (!models.value.length) return t.value.catalogue.offerScope;
  if (models.value.every((entry) => entry.kind === "series")) return t.value.catalogue.availableSeries;

  return props.isFamily
    ? t.value.catalogue.modelsInFamily(models.value.length)
    : t.value.catalogue.modelsInCategory(models.value.length);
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
  <ProductCatalogueSection :title="title" :heading="props.heading">
    <ul v-if="models.length" class="flex flex-wrap gap-2">
      <li v-for="entry in models" :key="entry.id">
        <!-- A button, not a hash link: Lenis would add its own offset to anchors. -->
        <button
          v-if="hasProductContent(entry.details)"
          type="button"
          :aria-current="props.sheetEntryId === entry.id ? 'true' : undefined"
          class="inline-flex min-h-11 items-center gap-2 rounded-full bg-ink px-4 type-small font-semibold text-white transition-colors hover:bg-brand focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
          @click="emit('select', entry.id)"
        >
          {{ entry.label }}
          <small v-if="entry.isDraft" class="text-xs font-semibold">{{ t.common.draft }}</small>
          <span class="font-medium">{{ t.catalogue.openSheet }}</span>
          <span aria-hidden="true">↓</span>
        </button>
        <span
          v-else
          :id="entry.id"
          class="inline-flex min-h-11 scroll-mt-[calc(var(--site-header-height)+6rem)] max-lg:scroll-mt-[calc(var(--site-header-height)+var(--catalogue-bar)+2rem)] items-center rounded-full bg-surface px-4 type-small font-semibold text-heading"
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
        class="flex scroll-mt-[calc(var(--site-header-height)+6rem)] max-lg:scroll-mt-[calc(var(--site-header-height)+var(--catalogue-bar)+2rem)] gap-3 type-body font-semibold leading-[1.6] text-heading"
      >
        <span aria-hidden="true" class="text-brand">–</span>
        <NuxtLink
          v-if="entry.targetSlug"
          :to="cataloguePath(locale, entry.targetSlug)"
          prefetch-on="interaction"
          class="group inline-flex items-center gap-3 underline decoration-brand/45 underline-offset-4 transition hover:text-brand"
        >
          <span>{{ entry.label }}</span>
          <span class="text-brand transition-transform group-hover:translate-x-1" aria-hidden="true">→</span>
        </NuxtLink>
        <span v-else>{{ entry.label }}</span>
      </li>
    </ul>

    <p v-if="models.length > authoredCount" class="mt-5 type-body text-muted">
      {{ authoredCount ? t.catalogue.otherModelsOnRequest : t.catalogue.allModelsOnRequest }}
    </p>
  </ProductCatalogueSection>
</template>
