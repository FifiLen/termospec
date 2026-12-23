<script setup lang="ts">
withDefaults(defineProps<{
  title: string;
  heading?: "h2" | "h3";
}>(), { heading: "h3" });
</script>

<template>
  <!-- Sections are told apart by the title column and white space, not by rules. -->
  <section
    class="grid gap-x-10 gap-y-5 px-6 pb-12 md:px-8 lg:px-10 lg:pb-16 @3xl:grid-cols-[13rem_minmax(0,1fr)]"
    :aria-label="title"
  >
    <component :is="heading" class="design-subheading text-balance">
      {{ title }}
    </component>
    <div class="min-w-0 @3xl:pt-1">
      <slot />
    </div>
  </section>
</template>
