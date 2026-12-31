<script setup lang="ts">
import { cataloguePath } from "~~/data/locales";
import type { ProductNavigationEntry } from "~~/types/navigation";
import { selectableCatalogueEntries } from "~/utils/product-catalogue";

// A category or family in the index of `/produkty`: its name is a link to its page, and the
// arrow beside it shows its models without leaving the current one.
const props = defineProps<{
  slug: string;
  label: string;
  entries: ProductNavigationEntry[];
  modelsLabel: string;
  isFamily?: boolean;
  isActive?: boolean;
  activeEntryId?: string;
}>();

const open = defineModel<boolean>("open", { default: false });
const emit = defineEmits<{ follow: [] }>();

const { locale } = useSiteLocale();
const listId = useId();
const path = computed(() => cataloguePath(locale.value, props.slug));
const models = computed(() => selectableCatalogueEntries(props.entries));

const follow = () => {
  open.value = true;
  emit("follow");
};
</script>

<template>
  <div>
    <div
      class="flex items-stretch text-white transition-colors duration-200"
      :class="props.isActive ? (props.isFamily ? 'bg-white/14' : 'bg-white/15') : (props.isFamily ? 'hover:bg-white/8' : 'hover:bg-white/10')"
    >
      <NuxtLink
        :to="path"
        prefetch-on="interaction"
        class="flex min-w-0 flex-1 items-center leading-snug max-lg:min-h-11 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-white"
        :class="[
          props.isFamily ? 'py-3 ps-7 type-small font-medium' : 'py-4 ps-5 type-body font-semibold',
          models.length ? 'pe-1' : (props.isFamily ? 'pe-4' : 'pe-5'),
        ]"
        :aria-current="props.isActive ? 'page' : undefined"
        @click="follow"
      >
        {{ props.label }}
      </NuxtLink>

      <button
        v-if="models.length"
        type="button"
        class="grid shrink-0 place-items-center ps-3 transition-colors duration-200 hover:bg-white/10 max-lg:min-w-11 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-white"
        :class="props.isFamily ? 'pe-4' : 'pe-5'"
        :aria-label="props.modelsLabel"
        :aria-expanded="open"
        :aria-controls="listId"
        @click="open = !open"
      >
        <UIcon
          name="i-lucide-chevron-down"
          class="transition-transform duration-200 motion-reduce:transition-none"
          :class="[props.isFamily ? 'size-3.5' : 'size-4', open ? 'rotate-180' : '']"
          aria-hidden="true"
        />
      </button>
    </div>

    <UCollapsible
      v-if="models.length"
      :id="listId"
      :open="open"
      :unmount-on-hide="false"
      :ui="{ content: 'overflow-hidden motion-reduce:animate-none motion-reduce:transition-none' }"
    >
      <template #content>
        <ul class="bg-black/10 py-1.5" :aria-label="props.modelsLabel">
          <li v-for="entry in models" :key="entry.id">
            <NuxtLink
              :to="`${path}#${entry.id}`"
              prefetch-on="interaction"
              class="flex w-full items-center py-2 pe-4 type-small font-medium leading-snug text-white transition-colors duration-200 max-lg:min-h-11 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-white"
              :class="[
                props.isFamily ? 'ps-10' : 'ps-7',
                props.activeEntryId === entry.id ? 'bg-white/14' : 'hover:bg-white/8',
              ]"
              :aria-current="props.activeEntryId === entry.id ? 'location' : undefined"
              @click="emit('follow')"
            >
              {{ entry.label }}
            </NuxtLink>
          </li>
        </ul>
      </template>
    </UCollapsible>
  </div>
</template>
