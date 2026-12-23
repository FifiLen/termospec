<script setup lang="ts">
import { cataloguePath } from "~~/data/locales";
import type { ProductNavigationCategory } from "~~/types/navigation";
import type { CatalogueProductRecord } from "~/utils/product-catalogue";
import {
  filterCatalogueCategories,
  findCatalogueBranch,
  normalizeCatalogueCategories,
  resolveCatalogueSelection,
} from "~/utils/product-catalogue";

// One instance serves every catalogue address, so the search, the index and the scroll
// position survive a change of category.
definePageMeta({
  key: "catalogue",
  scrollToTop: (to, from) => to.matched[0]?.path !== from.matched[0]?.path,
});

const { locale, t } = useSiteLocale();
const { data: siteContent } = await useFetch("/api/content/site", contentRequest("site-content", locale.value));

const baseProductNavigation = computed<ProductNavigationCategory[]>(() => {
  return normalizeCatalogueCategories(siteContent.value?.catalogue?.categories);
});

const { data: publishedProducts } = await useFetch(
  "/api/content/products",
  contentRequest("product-catalogue-page-products", locale.value),
);

const catalogueProducts = computed<CatalogueProductRecord[]>(() => {
  return publishedProducts.value ?? [];
});

const productNavigation = useProductCatalogue(
  baseProductNavigation,
  catalogueProducts,
);

const route = useRoute();
const slug = computed(() => String(route.params.slug ?? ""));
// The category or family the address belongs to; none on the main catalogue page.
const openBranch = computed(() => {
  const branch = findCatalogueBranch(productNavigation.value, slug.value);

  return branch?.entryId ? undefined : branch;
});
const isUnknownAddress = () => Boolean(slug.value && !openBranch.value);
const notFound = () => createError({ statusCode: 404, statusMessage: "Not Found", fatal: true });

if (isUnknownAddress()) {
  throw notFound();
}

const searchQuery = ref("");
const filteredCategories = computed(() => {
  return filterCatalogueCategories(productNavigation.value, searchQuery.value);
});

// Set from the `#model` part of the address, which the server does not see.
const openEntryId = ref("");

// The address decides what is open. The main page shows the first family, and a search
// that hides the open branch shows its first result instead.
const selection = computed(() => {
  const branch = openBranch.value;
  const opened = {
    categorySlug: branch?.category.slug ?? "",
    groupSlug: branch?.group?.slug ?? "",
    entryId: openEntryId.value,
  };

  return branch && !searchQuery.value.trim()
    ? opened
    : resolveCatalogueSelection(filteredCategories.value, opened);
});
const activeCategory = computed(() => {
  return filteredCategories.value.find((category) => category.slug === selection.value?.categorySlug);
});
const activeGroup = computed(() => {
  return activeCategory.value?.groups.find((group) => group.slug === selection.value?.groupSlug);
});

// The main page keeps the index collapsed (client request, 2026-12-18); an open category
// and search results are expanded.
const expandedCategorySlug = ref(openBranch.value?.category.slug ?? "");
watch(() => selection.value?.categorySlug, (categorySlug) => {
  if (slug.value || searchQuery.value.trim()) {
    expandedCategorySlug.value = categorySlug ?? "";
  }
});

// Below `lg` the index collapses behind a selector button and closes after a choice.
const isIndexOpen = ref(false);
const indexId = useId();

const focusCatalogue = async () => {
  await nextTick();

  if (activeCategory.value) {
    document.getElementById(activeCategory.value.slug)?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  }
};

// Opening a category with families also reveals them in the index, so the page stays put.
let staysInPlace = false;
const setCategoryExpanded = (categorySlug: string, open: boolean) => {
  expandedCategorySlug.value = open ? categorySlug : "";

  if (open && openBranch.value?.category.slug !== categorySlug) {
    staysInPlace = true;
    void navigateTo(cataloguePath(locale.value, categorySlug));
  }
};

// Keeps the router's own history entry and updates its address: on leaving the page
// the router writes `current` back, so "back" returns to the selected model.
const openSheet = ({ entryId }: { groupSlug: string; entryId: string }) => {
  const { history, location } = window;
  const current = `${location.pathname}${location.search}#${entryId}`;

  openEntryId.value = entryId;
  history.replaceState({ ...history.state, current }, "", current);
};

const syncHash = () => {
  const anchor = route.hash.slice(1);
  const branch = findCatalogueBranch(productNavigation.value, anchor);

  openEntryId.value = branch?.entryId ?? "";

  // Links from before categories had addresses: `/produkty#wentylatory`.
  if (branch && !slug.value) {
    void navigateTo({
      path: cataloguePath(locale.value, branch.group?.slug ?? branch.category.slug),
      hash: branch.entryId ? `#${branch.entryId}` : "",
    }, { replace: true });
  }
};

onMounted(syncHash);
watch(() => route.hash, syncHash);
watch(slug, () => {
  if (isUnknownAddress()) {
    showError(notFound());
    return;
  }

  searchQuery.value = "";

  if (!staysInPlace) {
    void focusCatalogue();
  }
  staysInPlace = false;
});

await useCatalogueSeo(openBranch);
</script>

<template>
  <main class="min-h-[100svh] bg-surface pb-[clamp(3.5rem,4.1vw,5rem)] pt-[calc(var(--site-header-height)+clamp(2rem,3vw,3.6rem))] text-ink">
    <!-- Lower than PageIntro, so the catalogue stays in the first screen. -->
    <header class="design-shell pb-[clamp(1.5rem,2.1vw,2.5rem)]">
      <!-- On a category or family page its own name is the main heading. -->
      <component :is="openBranch ? 'p' : 'h1'" id="catalogue-title" class="design-heading">
        {{ t.catalogue.title }}
      </component>
    </header>

    <section
      class="design-shell grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-[clamp(18rem,19vw,23rem)_minmax(0,1fr)] lg:gap-[clamp(1.25rem,1.6vw,1.9rem)]"
      aria-labelledby="catalogue-title"
    >
      <button
        type="button"
        class="flex min-h-14 w-full items-center justify-between gap-4 rounded-card bg-brand px-5 py-3 text-left text-white lg:hidden"
        :aria-expanded="isIndexOpen"
        :aria-controls="indexId"
        @click="isIndexOpen = !isIndexOpen"
      >
        <span class="min-w-0">
          <span class="block text-xs font-bold uppercase tracking-[0.16em]">{{ t.catalogue.choose }}</span>
          <span class="mt-1 line-clamp-3 type-small font-semibold">
            {{ activeGroup?.label ?? activeCategory?.label }}
          </span>
        </span>
        <UIcon
          name="i-lucide-chevron-down"
          class="size-5 shrink-0 transition-transform duration-200 motion-reduce:transition-none"
          :class="isIndexOpen ? 'rotate-180' : ''"
          aria-hidden="true"
        />
      </button>

      <ProductCatalogueIndex
        :id="indexId"
        v-model:search-query="searchQuery"
        :categories="filteredCategories"
        :active-category-slug="activeCategory?.slug ?? ''"
        :active-group-slug="activeGroup?.slug ?? ''"
        :expanded-category-slug="expandedCategorySlug"
        depth="families"
        class="rounded-card lg:sticky lg:top-[calc(var(--site-header-height)+1.5rem)] lg:max-h-[calc(100svh-var(--site-header-height)-3rem)]"
        :class="isIndexOpen ? '' : 'max-lg:hidden'"
        @category-expanded="setCategoryExpanded"
        @follow="isIndexOpen = false"
      />

      <div class="min-w-0 overflow-clip rounded-card bg-white">
        <ProductCatalogueCategory
          v-if="activeCategory"
          :key="`${activeCategory.slug}-${activeGroup?.slug || 'category'}`"
          :category="activeCategory"
          :active-group-slug="activeGroup?.slug"
          :active-entry-id="selection?.entryId"
          :is-page="Boolean(openBranch)"
          @select-entry="openSheet"
        />

        <div v-else class="min-h-[22rem] bg-white p-6 md:p-8 lg:p-10" role="status">
          <p class="border-s-2 border-brand ps-4 type-body font-extrabold text-ink/62">
            {{ t.catalogue.noResults }}
          </p>
        </div>
      </div>
    </section>
  </main>
</template>
