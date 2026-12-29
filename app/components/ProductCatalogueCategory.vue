<script setup lang="ts">
import { cataloguePath } from "~~/data/locales";
import type {
  ProductNavigationCategory,
  ProductNavigationEntry,
} from "~~/types/navigation";
import { hasProductContent, selectableCatalogueEntries } from "~/utils/product-catalogue";

const props = defineProps<{
  category: ProductNavigationCategory;
  activeGroupSlug?: string;
  activeEntryId?: string;
  // The open address belongs to this category or family, so its name is the page heading.
  isPage?: boolean;
}>();

const emit = defineEmits<{
  selectEntry: [payload: { groupSlug: string; entryId: string }];
}>();

const { locale, t, links } = useSiteLocale();

// Without an active family, a category with families shows its own text and their list.
const activeGroup = computed(() => {
  return props.category.groups.find((group) => group.slug === props.activeGroupSlug);
});
const families = computed(() => activeGroup.value ? [] : props.category.groups);
const sectionHeading = computed(() => props.isPage ? "h2" : "h3");

const focusEntries = computed(() => {
  return activeGroup.value?.entries ?? props.category.entries;
});

const focusRender = computed(() => {
  return activeGroup.value?.render
    ?? props.category.render
    ?? families.value.find((group) => group.render)?.render;
});

const detailedCategoryEntries = computed(() => {
  if (!props.category.groups.length) {
    return [];
  }

  return props.category.entries.filter((entry): entry is ProductNavigationEntry & {
    details: NonNullable<ProductNavigationEntry["details"]>;
  } => Boolean(entry.details));
});

const focusSpecs = computed(() => {
  return activeGroup.value ? (activeGroup.value.specs ?? []) : (props.category.specs ?? []);
});

// A group shows its own description; the parent category text is the same for
// every family, so it stays collapsed below.
const focusDescription = computed(() => {
  return activeGroup.value ? (activeGroup.value.description ?? []) : (props.category.description ?? []);
});

const parentDescription = computed(() => {
  return activeGroup.value ? (props.category.description ?? []) : [];
});

const focusLabel = computed(() => {
  return activeGroup.value?.label ?? props.category.label;
});

// A model without a sheet has only the data of its family, so its link opens the family from
// the top: name, picture and parameters (client report, 2026-12-29).
const modelAnchors = computed(() => focusEntries.value.filter((entry) => {
  return entry.kind !== "description" && !hasProductContent(entry.details);
}));

// Only models with an authored sheet open one; the first is shown by default.
const sheetEntry = computed(() => {
  const authored = selectableCatalogueEntries(focusEntries.value).filter((entry) => {
    return hasProductContent(entry.details);
  });

  return authored.find((entry) => entry.id === props.activeEntryId) ?? authored[0];
});

const openSheet = async (entryId: string) => {
  emit("selectEntry", { groupSlug: activeGroup.value?.slug ?? "", entryId });
  await nextTick();
  document.getElementById(entryId)?.scrollIntoView({ behavior: "smooth", block: "start" });
};
</script>

<template>
  <article
    :id="props.category.slug"
    class="@container relative scroll-mt-[calc(var(--site-header-height)+1rem)] max-lg:scroll-mt-[calc(var(--site-header-height)+var(--catalogue-bar)+1.5rem)] bg-white"
  >
    <span
      v-for="entry in modelAnchors"
      :id="entry.id"
      :key="entry.id"
      class="absolute top-0 scroll-mt-[calc(var(--site-header-height)+1rem)] max-lg:scroll-mt-[calc(var(--site-header-height)+var(--catalogue-bar)+1.5rem)]"
      aria-hidden="true"
    />

    <header
      :id="activeGroup?.slug"
      class="grid scroll-mt-[calc(var(--site-header-height)+1rem)] max-lg:scroll-mt-[calc(var(--site-header-height)+var(--catalogue-bar)+1.5rem)] pb-4 lg:pb-6"
      :class="focusRender ? 'lg:grid-cols-[minmax(0,1fr)_minmax(18rem,0.95fr)]' : ''"
    >
      <div class="flex flex-col justify-center px-6 py-8 md:px-8 lg:px-10 lg:py-10">
        <nav v-if="activeGroup" class="mb-4" :aria-label="t.catalogue.breadcrumb">
          <ol class="flex flex-wrap items-center gap-x-2 gap-y-1 type-small text-muted">
            <li><NuxtLink :to="links.products" class="transition-colors hover:text-brand">{{ t.catalogue.products }}</NuxtLink></li>
            <li aria-hidden="true" class="text-brand">›</li>
            <li><NuxtLink :to="cataloguePath(locale, props.category.slug)" prefetch-on="interaction" class="transition-colors hover:text-brand">{{ props.category.label }}</NuxtLink></li>
          </ol>
        </nav>

        <component
          :is="props.isPage ? 'h1' : 'h2'"
          class="max-w-[24ch] type-subtitle uppercase font-bold leading-[1.12] tracking-[-0.015em] text-heading"
        >
          {{ focusLabel }}
        </component>

        <p v-if="!focusDescription.length && !focusEntries.length" class="design-body mt-4 max-w-[48ch]">
          {{ t.catalogue.inPreparation }}
        </p>

        <!-- Below `lg` the link is in `ProductCatalogueBar`, which stays on the screen. -->
        <NuxtLink :to="links.contact" class="design-button mt-7 max-lg:hidden self-start bg-brand text-white hover:bg-ink">
          {{ t.common.sendEnquiry }} <span aria-hidden="true">→</span>
        </NuxtLink>
      </div>

      <figure
        v-if="focusRender"
        class="grid place-items-center bg-white px-6 pb-8 md:px-8 lg:px-10 lg:py-8"
      >
        <NuxtImg
          :src="focusRender.src"
          :alt="focusRender.alt"
          width="1200"
          height="760"
          sizes="sm:100vw md:100vw lg:45vw xl:45vw 2xl:45vw"
          format="webp"
          loading="eager"
          decoding="async"
          class="h-[13rem] w-full object-contain mix-blend-multiply md:h-[16rem] lg:h-[18rem]"
        />
      </figure>
    </header>

    <ProductCatalogueSection v-if="families.length" :title="t.catalogue.families" :heading="sectionHeading">
      <ul class="flex flex-wrap gap-2">
        <li v-for="group in families" :key="group.slug">
          <NuxtLink
            :to="cataloguePath(locale, group.slug)"
            prefetch-on="interaction"
            class="inline-flex min-h-11 items-center gap-2 rounded-box bg-surface px-4 py-2 type-small font-semibold text-heading transition-colors hover:bg-ink hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
          >
            {{ group.label }} <span aria-hidden="true">→</span>
          </NuxtLink>
        </li>
      </ul>
    </ProductCatalogueSection>

    <ProductCatalogueSection v-if="focusSpecs.length" :title="t.catalogue.keyParameters" :heading="sectionHeading">
      <dl class="grid gap-y-4 @3xl:gap-y-3">
        <div
          v-for="spec in focusSpecs"
          :key="spec.label"
          class="grid gap-x-8 gap-y-0.5 @lg:grid-cols-[clamp(12rem,12vw,15rem)_minmax(0,1fr)]"
        >
          <dt class="type-body leading-[1.6] text-muted">{{ spec.label }}</dt>
          <dd class="type-body font-semibold leading-[1.6] text-heading">{{ spec.value }}</dd>
        </div>
      </dl>
    </ProductCatalogueSection>

    <ProductCatalogueModels
      v-if="focusEntries.length"
      :entries="focusEntries"
      :sheet-entry-id="sheetEntry?.id"
      :is-family="Boolean(activeGroup)"
      :heading="sectionHeading"
      @select="openSheet"
    />

    <ProductCatalogueSection v-if="focusDescription.length || parentDescription.length" :title="t.catalogue.description" :heading="sectionHeading">
      <div class="max-w-[72ch] space-y-4">
        <p v-for="(paragraph, index) in focusDescription" :key="index" class="design-body">
          {{ paragraph }}
        </p>
      </div>

      <details v-if="parentDescription.length" class="group mt-6 max-w-[72ch]">
        <summary class="inline-flex min-h-11 cursor-pointer list-none items-center gap-2 type-body font-semibold text-heading transition-colors hover:text-brand focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand [&::-webkit-details-marker]:hidden">
          <span>{{ t.catalogue.aboutCategory }} {{ props.category.label }}</span>
          <UIcon
            name="i-lucide-chevron-down"
            class="size-5 shrink-0 transition-transform duration-200 group-open:rotate-180 motion-reduce:transition-none"
            aria-hidden="true"
          />
        </summary>
        <div class="mt-3 space-y-4">
          <p v-for="(paragraph, index) in parentDescription" :key="index" class="design-body">
            {{ paragraph }}
          </p>
        </div>
      </details>
    </ProductCatalogueSection>

    <div
      v-if="sheetEntry?.details"
      :id="sheetEntry.id"
      :key="sheetEntry.id"
      class="scroll-mt-[calc(var(--site-header-height)+1rem)] max-lg:scroll-mt-[calc(var(--site-header-height)+var(--catalogue-bar)+1.5rem)]"
    >
      <ProductCatalogueDetail
        :product="sheetEntry.details"
        :is-draft="sheetEntry.isDraft"
        hide-media
      />
    </div>

    <ProductCatalogueDisclosure
      v-for="entry in detailedCategoryEntries"
      :key="entry.details.slug"
      :product="entry.details"
      :is-draft="entry.isDraft"
    />
  </article>
</template>
