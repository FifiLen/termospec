<script setup lang="ts">
import { cataloguePath } from "~~/data/locales";
import type { ProductNavigationCategory } from "~~/types/navigation";
import {
  filterCatalogueCategories,
  resolveCatalogueSelection,
} from "~/utils/product-catalogue";

const props = defineProps<{
  categories: ProductNavigationCategory[];
}>();
const emit = defineEmits<{ navigate: [] }>();

const { locale, t, links } = useSiteLocale();
const searchQuery = ref("");
const filteredCategories = computed(() => {
  return filterCatalogueCategories(props.categories, searchQuery.value);
});
const selection = ref({ categorySlug: "", groupSlug: "", entryId: "" });
const expandedCategorySlug = ref("");
const expandedGroupSlug = ref("");

const activeCategory = computed(() => filteredCategories.value.find((category) => {
  return category.slug === selection.value.categorySlug;
}));
const activeGroup = computed(() => activeCategory.value?.groups.find((group) => {
  return group.slug === selection.value.groupSlug;
}));
const activeEntry = computed(() => {
  return (activeGroup.value?.entries ?? activeCategory.value?.entries ?? [])
    .find((entry) => entry.id === selection.value.entryId);
});
// The menu opens with every main category collapsed (client request, 2026-12-18).
// Until the visitor picks a branch, the preview shows the first category.
const previewCategory = computed(() => {
  return activeCategory.value
    ?? (selection.value.categorySlug ? undefined : filteredCategories.value[0]);
});
const previewRender = computed(() => {
  return activeGroup.value?.render
    ?? previewCategory.value?.render
    ?? previewCategory.value?.groups.find((group) => group.render)?.render;
});
const previewLabel = computed(() => activeGroup.value?.label ?? previewCategory.value?.label);
const previewTarget = computed(() => {
  const slug = activeGroup.value?.slug || previewCategory.value?.slug;
  if (!slug) return links.value.products;

  const page = cataloguePath(locale.value, slug);
  return activeEntry.value ? `${page}#${activeEntry.value.id}` : page;
});

const selectBranch = (categorySlug: string, groupSlug = "", entryId = "") => {
  const next = resolveCatalogueSelection(filteredCategories.value, {
    categorySlug,
    groupSlug,
    entryId,
  });
  if (!next) return;
  selection.value = next;
  expandedCategorySlug.value = next.categorySlug;
  expandedGroupSlug.value = next.groupSlug;
};

const setCategoryExpanded = (categorySlug: string, open: boolean) => {
  if (open) selectBranch(categorySlug);
  else expandedCategorySlug.value = "";
};
const setGroupExpanded = (categorySlug: string, groupSlug: string, open: boolean) => {
  if (open) selectBranch(categorySlug, groupSlug);
  else expandedGroupSlug.value = "";
};

watch(filteredCategories, (categories) => {
  // Keep the list collapsed until the visitor opens a branch or searches.
  if (!selection.value.categorySlug && !searchQuery.value.trim()) return;

  const next = resolveCatalogueSelection(categories, selection.value);
  if (!next) {
    selection.value = { categorySlug: "", groupSlug: "", entryId: "" };
    expandedCategorySlug.value = "";
    expandedGroupSlug.value = "";
    return;
  }
  const categoryChanged = selection.value.categorySlug !== next.categorySlug;
  const groupChanged = selection.value.groupSlug !== next.groupSlug;
  selection.value = next;
  if (categoryChanged) expandedCategorySlug.value = next.categorySlug;
  if (categoryChanged || groupChanged) expandedGroupSlug.value = next.groupSlug;
}, { immediate: true });
</script>

<template>
  <section
    class="grid h-[min(42rem,calc(100dvh-7.25rem))] min-h-0 w-full grid-cols-[20rem_minmax(0,1fr)] gap-5 overflow-hidden rounded-card bg-white p-4 shadow-[0_20px_60px_rgb(10_24_71_/_0.12)]"
    :aria-label="t.megaMenu.productsLabel"
    data-lenis-prevent
  >
    <ProductCatalogueIndex
      v-model:search-query="searchQuery"
      :categories="filteredCategories"
      :active-category-slug="selection.categorySlug"
      :active-group-slug="selection.groupSlug"
      :active-entry-id="selection.entryId"
      :expanded-category-slug="expandedCategorySlug"
      :expanded-group-slug="expandedGroupSlug"
      class="min-h-0 rounded-nested-4"
      @category-expanded="setCategoryExpanded"
      @group-expanded="setGroupExpanded"
      @select-entry="selectBranch"
    />

    <div class="min-h-0 min-w-0 overflow-y-auto overscroll-contain">
      <NuxtLink
        v-if="previewCategory"
        :to="previewTarget"
        class="group flex h-full min-h-64 flex-col rounded-nested-4 p-5 outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand xl:p-7"
        @click.stop="emit('navigate')"
      >
        <div class="shrink-0">
          <h2 class="max-w-[28ch] type-subtitle font-bold leading-tight tracking-[-0.01em] text-ink">
            {{ previewLabel }}
          </h2>
          <p v-if="activeEntry" class="mt-3 type-body font-medium text-muted">
            {{ activeEntry.label }}
          </p>
        </div>

        <div class="my-5 flex min-h-0 flex-1 items-center justify-center">
          <NuxtImg
            v-if="previewRender"
            :src="previewRender.src"
            :alt="previewRender.alt"
            width="900"
            height="570"
            sizes="600px 2xl:900px"
            format="webp"
            class="h-full max-h-[26rem] w-full object-contain"
            loading="eager"
            decoding="async"
          />
        </div>

        <div class="flex shrink-0 items-center justify-between gap-4 pt-5 type-small font-medium text-ink transition-colors group-hover:text-brand">
          <span>{{ t.megaMenu.viewInCatalogue }}</span>
          <span aria-hidden="true">→</span>
        </div>
      </NuxtLink>
      <div v-else class="flex h-full flex-col items-center justify-center gap-5 p-8 text-center">
        <p class="type-small text-ink/62" role="status">
          {{ props.categories.length ? t.catalogue.noResults : t.megaMenu.loading }}
        </p>
        <NuxtLink :to="links.products" class="type-small font-medium text-brand underline underline-offset-4" @click="emit('navigate')">
          {{ t.megaMenu.fullCatalogue }}
        </NuxtLink>
      </div>
    </div>
  </section>
</template>
