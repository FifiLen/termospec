<script setup lang="ts">
import { anchorIn } from "~~/data/anchors";
import { locales, pathInLocale, type Locale } from "~~/data/locales";

// Links to the open page in the other language. A plain link, not a NuxtLink: loading the
// page afresh is what switches `lang`, the menus and the search index together.
const props = defineProps<{ onDark?: boolean }>();

const route = useRoute();
const { locale, t } = useSiteLocale();

// Opening a model sheet changes the address without the router, so the selected model or
// section is read when the visitor uses the link, not when it is rendered.
const keepAnchor = (event: Event, target: Locale) => {
  const link = event.currentTarget as HTMLAnchorElement;
  const anchor = anchorIn(target, decodeURIComponent(window.location.hash.slice(1)));

  link.hash = anchor ? `#${anchor}` : "";
};

const itemClass = computed(() => props.onDark ? "min-h-11 min-w-11" : "min-h-9 min-w-10");
const currentClass = computed(() => props.onDark ? "bg-white font-semibold text-ink" : "bg-ink text-white");
const linkClass = computed(() => {
  return props.onDark ? "text-white/85 hover:bg-white/10 hover:text-white" : "text-ink hover:bg-field hover:text-brand";
});
</script>

<template>
  <div
    role="group"
    :aria-label="t.language.label"
    class="flex rounded-full p-1 text-xs"
    :class="props.onDark ? 'bg-white/10' : 'min-h-11 items-center bg-chip font-medium'"
  >
    <template v-for="language in locales" :key="language">
      <span
        v-if="language === locale"
        class="grid place-items-center rounded-full px-3 uppercase"
        :class="[itemClass, currentClass]"
        aria-current="true"
      >{{ language }}</span>
      <a
        v-else
        :href="pathInLocale(route.path, language)"
        :hreflang="language"
        :lang="language"
        :aria-label="t.language.switchTo"
        :title="t.language.switchTo"
        class="grid place-items-center rounded-full px-3 uppercase transition-colors"
        :class="[itemClass, linkClass]"
        @mousedown="keepAnchor($event, language)"
        @click="keepAnchor($event, language)"
      >{{ language }}</a>
    </template>
  </div>
</template>
