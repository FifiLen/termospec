<script setup lang="ts">
// Main scope list of a service: one wide card, three columns on a desktop.
const props = defineProps<{ title?: string; lead?: string; points: string[] }>();
</script>

<template>
  <div class="mt-[clamp(1.5rem,2.4vw,2.9rem)] rounded-card bg-white p-[clamp(1.75rem,3vw,3.6rem)]">
    <h3 v-if="props.title" class="design-subheading">{{ props.title }}</h3>
    <p v-if="props.lead" class="design-body mt-2">{{ props.lead }}</p>
    <ul class="mt-[clamp(1.25rem,1.8vw,2.2rem)] grid gap-x-[clamp(2rem,3vw,3.6rem)] gap-y-[clamp(0.75rem,1vw,1.2rem)] md:grid-cols-2 xl:grid-cols-3">
      <li v-for="point in props.points" :key="point" class="design-body flex gap-2">
        <span aria-hidden="true" class="text-brand">–</span>
        <span>{{ point }}</span>
      </li>
    </ul>
  </div>
</template>
