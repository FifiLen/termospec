<script setup lang="ts">
import { searchQuickLinks } from "~~/data/search";
import { toServiceNavigation } from "~~/data/navigation";
import { normalizeCatalogueCategories } from "~/utils/product-catalogue";

const route = useRoute()
const config = useRuntimeConfig()

const { locale, t, links } = useSiteLocale()

const company = await useCompany()
const services = await useServices()
const serviceNavigation = computed(() => toServiceNavigation(services.value, links.value.services))
useSiteSeo(company)
useHead({ script: [{ innerHTML: accessibilityBootScript, tagPosition: "head", tagPriority: "critical" }] })

const searchTerm = ref('')

const { data: siteContent } = await useFetch('/api/content/site', contentRequest('site-content', locale.value))

const { data: catalogueContent } = await useFetch('/api/content/catalogue', contentRequest('catalogue-navigation', locale.value))

const baseProductNavigation = computed(() => {
  return normalizeCatalogueCategories(
    catalogueContent.value?.categories ?? siteContent.value?.catalogue?.categories,
  )
})
const productNavigation = useProductCatalogue(baseProductNavigation)
const studioEnabled = computed(() => config.public.studioEnabled)
const isStudioLogin = computed(() => route.path === '/studio-login')

type SearchSection = {
  id: string
  title: string
  titles: string[]
  level: number
  content: string
}

const searchFiles = computed<SearchSection[]>(() => {
  return (siteContent.value?.searchSections ?? []) as SearchSection[]
})

const contentSearchItems = computed(() => {
  return searchFiles.value.map((file) => {
    const prefixParts = [...new Set(file.titles.filter((title) => title && title !== file.title))]

    return {
      label: file.title,
      prefix: prefixParts.length ? `${prefixParts.join(' > ')} >` : undefined,
      suffix: file.content.replaceAll('<', '&lt;').replaceAll('>', '&gt;'),
      to: file.id,
      icon: file.level > 1 ? 'i-lucide-hash' : 'i-lucide-file',
    }
  })
})

const searchGroups = computed(() => [
  ...searchQuickLinks[locale.value],
  {
    id: 'content',
    label: t.value.search.contentGroup,
    items: contentSearchItems.value,
    postFilter: (term: string, items: typeof contentSearchItems.value) => term ? items : [],
  },
])

const contentSearchUi = {
  modal: 'sm:max-w-4xl sm:h-[34rem]',
  viewport: 'scroll-py-2 divide-y divide-ink/10',
  group: 'px-3 py-4',
  label: 'px-3 pb-2 text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-muted',
  item: 'min-h-12 rounded-detail px-3 py-2.5',
  itemLeadingIcon: 'text-muted',
  // Below `sm` the breadcrumb, title and matched text stack on separate lines,
  // so a long breadcrumb no longer truncates the title away.
  itemLabel: 'truncate space-x-1 text-muted max-sm:flex max-sm:flex-col max-sm:space-x-0 max-sm:whitespace-normal',
  itemLabelBase: 'font-medium text-ink max-sm:line-clamp-2',
  itemLabelPrefix: 'text-muted max-sm:truncate max-sm:text-xs',
  itemLabelSuffix: 'text-muted max-sm:truncate max-sm:text-xs',
}

</script>

<template>
  <NuxtRouteAnnouncer />
  <NuxtPage v-if="isStudioLogin" />

  <div
    v-else
    class="min-h-svh overflow-x-clip bg-surface"
  >
    <SiteHeader
      :product-categories="productNavigation"
      :services="serviceNavigation"
      :service-hotline="company?.serviceHotline"
    />
    <div
      class="relative z-[1] min-h-svh bg-surface"
    >
      <NuxtPage />
    </div>
    <SiteFooter v-if="company" :company="company" />
  </div>

  <ClientOnly v-if="!isStudioLogin">
    <UiLocaleProvider>
      <LazyProductJsonImporter
        v-if="studioEnabled"
        :catalogue="baseProductNavigation"
      />

      <LazyUContentSearch
        v-model:search-term="searchTerm"
        :groups="searchGroups"
        :color-mode="false"
        :ui="contentSearchUi"
        preserve-group-order
        size="lg"
        shortcut="meta_k"
        :title="t.search.title"
        :description="t.search.description"
        :placeholder="t.search.placeholder"
        :fuse="{ fuseOptions: { ignoreDiacritics: true, threshold: 0.22 }, resultLimit: 10 }"
      />
    </UiLocaleProvider>
  </ClientOnly>
</template>
