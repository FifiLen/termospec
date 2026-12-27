<script setup lang="ts">
import { cataloguePath } from "~~/data/locales";
import type { ProductNavigationCategory } from "~~/types/navigation";
import { selectableCatalogueEntries } from "~/utils/product-catalogue";

const props = defineProps<{
  categories: ProductNavigationCategory[];
  activeCategorySlug: string;
  activeGroupSlug: string;
  activeEntryId?: string;
  expandedCategorySlug: string;
  expandedGroupSlug?: string;
  // `families` stops at device families and links to their pages; models are chosen in the
  // catalogue content.
  depth?: "families" | "models";
}>();

const searchQuery = defineModel<string>("searchQuery", { default: "" });
const searchId = useId();
// Every catalogue address carries the data of the whole catalogue, so its links load it on
// hover or touch (`prefetch-on`), not for each visible link.
const { locale, t } = useSiteLocale();
const emit = defineEmits<{
  categoryExpanded: [categorySlug: string, open: boolean];
  groupExpanded: [categorySlug: string, groupSlug: string, open: boolean];
  selectEntry: [categorySlug: string, groupSlug: string, entryId: string];
  // A link to a category or family page was used.
  follow: [];
}>();
</script>

<template>
  <aside
    class="overflow-y-auto overscroll-contain bg-brand text-white"
    data-lenis-prevent
    :aria-label="t.catalogue.index"
  >
    <div class="sticky top-0 z-20 border-b border-white/15 bg-brand px-5 py-5">
      <label :for="searchId" class="sr-only">
        {{ t.catalogue.searchLabel }}
      </label>
      <div class="relative">
        <UIcon
          name="i-lucide-search"
          class="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-white/70"
          aria-hidden="true"
        />
        <input
          :id="searchId"
          v-model="searchQuery"
          type="search"
          class="h-12 w-full rounded-nested-5 border border-white/20 bg-black/10 pl-10 pr-3 type-small max-lg:type-body font-medium text-white outline-none transition placeholder:text-white/85 focus:border-white focus:ring-2 focus:ring-white/60"
          :placeholder="t.catalogue.searchPlaceholder"
          autocomplete="off"
        />
      </div>
    </div>

    <nav :aria-label="t.catalogue.categories">
      <div
        v-for="category in props.categories"
        :key="category.slug"
        class="border-b border-white/15 last:border-b-0"
      >
        <NuxtLink
          v-if="props.depth === 'families' && !category.groups.length"
          :to="cataloguePath(locale, category.slug)"
          prefetch-on="interaction"
          class="block w-full px-5 py-4 text-left transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-white"
          :class="props.activeCategorySlug === category.slug ? 'bg-white/15 text-white' : 'text-white hover:bg-white/10'"
          :aria-current="props.activeCategorySlug === category.slug ? 'page' : undefined"
          @click="emit('follow')"
        >
          <span class="block type-body font-semibold leading-snug">
            {{ category.label }}
          </span>
        </NuxtLink>

        <UCollapsible
          v-else
          :open="props.expandedCategorySlug === category.slug"
          :unmount-on-hide="false"
          :ui="{
            content:
              'overflow-hidden motion-reduce:animate-none motion-reduce:transition-none',
          }"
          @update:open="emit('categoryExpanded', category.slug, $event)"
        >
          <template #default="{ open }">
            <button
              type="button"
              class="group grid w-full grid-cols-[minmax(0,1fr)_1rem] items-center gap-2 px-5 py-4 text-left transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-white"
              :class="
                props.activeCategorySlug === category.slug || open
                  ? 'bg-white/15 text-white'
                  : 'text-white hover:bg-white/10'
              "
              :aria-current="props.activeCategorySlug === category.slug ? 'location' : undefined"
            >
              <span class="block type-body font-semibold leading-snug">
                {{ category.label }}
              </span>
              <UIcon
                name="i-lucide-chevron-down"
                class="size-4 transition-transform duration-200 motion-reduce:transition-none"
                :class="open ? 'rotate-180' : ''"
                aria-hidden="true"
              />
            </button>
          </template>

          <template #content>
            <div class="border-t border-white/15 bg-black/10 py-1.5">
              <ul v-if="props.depth === 'families'" :aria-label="t.catalogue.familiesIn(category.label)">
                <li v-for="group in category.groups" :key="group.slug">
                  <NuxtLink
                    :to="cataloguePath(locale, group.slug)"
                    prefetch-on="interaction"
                    class="block w-full py-3 pe-4 ps-7 text-left type-small font-medium leading-snug transition-colors duration-200 max-lg:min-h-11 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-white"
                    :class="props.activeGroupSlug === group.slug ? 'bg-white/14 text-white' : 'text-white hover:bg-white/8'"
                    :aria-current="props.activeGroupSlug === group.slug ? 'page' : undefined"
                    @click="emit('follow')"
                  >
                    {{ group.label }}
                  </NuxtLink>
                </li>
              </ul>

              <div v-else-if="category.groups.length">
                <UCollapsible
                  v-for="group in category.groups"
                  :key="group.slug"
                  :open="props.expandedGroupSlug === group.slug"
                  :unmount-on-hide="false"
                  :ui="{
                    content:
                      'overflow-hidden motion-reduce:animate-none motion-reduce:transition-none',
                  }"
                  @update:open="emit('groupExpanded', category.slug, group.slug, $event)"
                >
                  <template #default="{ open }">
                    <button
                      type="button"
                      class="grid w-full grid-cols-[minmax(0,1fr)_1rem] items-center gap-2 py-3 pe-4 ps-7 text-left type-small font-medium leading-snug transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-white"
                      :class="props.activeGroupSlug === group.slug ? 'bg-white/12 text-white' : 'text-white hover:bg-white/8'"
                    >
                      <span>{{ group.label }}</span>
                      <UIcon
                        name="i-lucide-chevron-down"
                        class="size-3.5 transition-transform duration-200 motion-reduce:transition-none"
                        :class="open ? 'rotate-180' : ''"
                        aria-hidden="true"
                      />
                    </button>
                  </template>

                  <template #content>
                    <ul
                      class="border-y border-white/10 bg-black/10 py-1.5"
                      :aria-label="t.catalogue.typesInFamily(group.label)"
                    >
                      <li
                        v-for="entry in selectableCatalogueEntries(group.entries)"
                        :key="entry.id"
                      >
                        <button
                          type="button"
                          class="w-full py-2 pe-4 ps-10 text-left type-small font-medium leading-snug max-lg:min-h-11 transition-colors duration-200 hover:bg-white/8 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-white"
                          :class="props.activeEntryId === entry.id ? 'bg-white/14 text-white' : 'text-white'"
                          @click="emit('selectEntry', category.slug, group.slug, entry.id)"
                        >
                          {{ entry.label }}
                        </button>
                      </li>
                    </ul>
                  </template>
                </UCollapsible>
              </div>

              <ul
                v-else
                :aria-label="t.catalogue.typesInCategory(category.label)"
              >
                <li
                  v-for="entry in selectableCatalogueEntries(category.entries)"
                  :key="entry.id"
                >
                  <button
                    type="button"
                    class="w-full py-2.5 pe-4 ps-7 text-left type-small font-medium leading-snug max-lg:min-h-11 transition-colors duration-200 hover:bg-white/8 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-white"
                    :class="props.activeEntryId === entry.id ? 'bg-white/14 text-white' : 'text-white'"
                    @click="emit('selectEntry', category.slug, '', entry.id)"
                  >
                    {{ entry.label }}
                  </button>
                </li>
              </ul>
            </div>
          </template>
        </UCollapsible>
      </div>
    </nav>
    <p v-if="!props.categories.length" class="px-5 py-6 type-small text-white" role="status">
      {{ t.catalogue.noProducts }}
    </p>
  </aside>
</template>
