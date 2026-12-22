<script setup lang="ts">
import type { ServiceContent } from "~~/schemas/service";

// Supporting texts of a service, set side by side directly on the page background.
const props = defineProps<{ sections: ServiceContent["sections"] }>();
</script>

<template>
  <div class="mt-[clamp(2rem,3vw,3.6rem)] grid gap-x-[clamp(2rem,4vw,4.8rem)] gap-y-8 lg:grid-cols-2">
    <div v-for="(section, index) in props.sections" :key="section.title ?? index">
      <h3 v-if="section.title" class="design-subheading">{{ section.title }}</h3>
      <p v-for="paragraph in section.paragraphs" :key="paragraph" class="design-body mt-3">
        {{ paragraph }}
      </p>
    </div>
  </div>
</template>
