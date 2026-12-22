<script setup lang="ts">
import type { ServiceContent } from "~~/schemas/service";

// Native <details>: works without JavaScript and the browser's page search opens a closed machine.
const props = defineProps<{ machines: ServiceContent["machines"] }>();
</script>

<template>
  <div class="grid gap-[clamp(0.75rem,1vw,1.2rem)]">
    <details
      v-for="(machine, index) in props.machines"
      :key="machine.title"
      :open="index === 0"
      class="group rounded-card bg-white"
    >
      <summary class="flex cursor-pointer list-none items-center justify-between gap-6 rounded-card px-[clamp(1.75rem,3vw,3.6rem)] py-[clamp(1.1rem,1.5vw,1.8rem)] text-heading transition-colors hover:text-brand focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand [&::-webkit-details-marker]:hidden">
        <h4 class="design-subheading text-[clamp(1.2rem,1.3vw,1.55rem)] text-inherit">{{ machine.title }}</h4>
        <span aria-hidden="true" class="grid size-11 shrink-0 place-items-center rounded-full bg-chip text-ink transition-colors group-open:bg-ink group-open:text-white">
          <svg class="size-5 transition-transform group-open:rotate-180" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="m6 9 6 6 6-6" />
          </svg>
        </span>
      </summary>

      <div class="grid gap-x-[clamp(2rem,4vw,4.8rem)] gap-y-7 px-[clamp(1.75rem,3vw,3.6rem)] pb-[clamp(1.75rem,3vw,3.6rem)] pt-1 lg:grid-cols-[1fr_2fr]">
        <p class="design-body">{{ machine.description }}</p>
        <dl class="grid grid-cols-2 content-start gap-x-6 gap-y-[clamp(1.1rem,1.5vw,1.8rem)] md:grid-cols-3">
          <div v-for="specification in machine.specifications" :key="specification.label" class="flex flex-col-reverse justify-end">
            <dt class="mt-1 text-[clamp(0.9rem,0.92vw,1.1rem)] leading-snug text-muted">{{ specification.label }}</dt>
            <dd class="text-[clamp(1.05rem,1.31vw,1.57rem)] font-semibold leading-tight text-heading">{{ specification.value }}</dd>
          </div>
        </dl>
      </div>
    </details>
  </div>
</template>
