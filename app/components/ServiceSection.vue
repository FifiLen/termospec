<script setup lang="ts">
import type { ServiceContent } from "~~/schemas/service";

// Shared frame of every service on /uslugi: name, intro and enquiry on the left,
// photo on the right, then the service's own blocks from the default slot.
const props = defineProps<{
  service: ServiceContent;
  image?: { src: string; alt: string; width: number; height: number };
  /** Intro paragraphs shown next to the photo; the whole intro by default. */
  intro?: string[];
}>();

const studioEditable = useStudioEditable();
const { t, links } = useSiteLocale();
const intro = computed(() => props.intro ?? props.service.intro);
</script>

<template>
  <section
    v-bind="studioEditable(props.service.id)"
    :id="props.service.slug"
    class="scroll-mt-[var(--site-header-height)] py-[clamp(3.5rem,3.75vw,4.5rem)]"
    :aria-labelledby="`${props.service.slug}-title`"
  >
    <div class="design-shell">
      <div class="grid gap-x-[clamp(2rem,4vw,4.8rem)] gap-y-8 lg:grid-cols-2">
        <div class="lg:py-[clamp(0.5rem,1vw,1.2rem)]" :class="props.image ? '' : 'lg:contents'">
          <h2 :id="`${props.service.slug}-title`" class="design-heading type-title leading-[1.12] tracking-[-0.015em]">
            {{ props.service.label }}
          </h2>

          <div :class="props.image ? 'mt-[clamp(1.25rem,1.8vw,2.2rem)]' : 'max-lg:mt-[clamp(1.25rem,1.8vw,2.2rem)]'">
            <div class="space-y-4">
              <p v-for="(paragraph, index) in intro" :key="paragraph" :class="index === 0 ? 'design-lead' : 'design-body'">
                {{ paragraph }}
              </p>
            </div>

            <template v-if="props.image">
              <p v-if="props.service.cta" class="design-body mt-[clamp(1.25rem,1.8vw,2.2rem)] font-semibold text-heading">
                {{ props.service.cta }}
              </p>
              <NuxtLink :to="links.contact" class="design-button mt-[clamp(1.25rem,1.8vw,2.2rem)] bg-brand text-white hover:bg-ink">
                {{ t.common.sendEnquiry }} <span aria-hidden="true">→</span>
              </NuxtLink>
            </template>
          </div>
        </div>

        <!-- From lg up the photo takes the height of the text, so both columns end together. -->
        <div v-if="props.image" class="relative aspect-[4/3] overflow-hidden rounded-card lg:aspect-auto lg:min-h-[clamp(20rem,28vw,34rem)]">
          <NuxtImg
            :src="props.image.src"
            sizes="sm:100vw md:100vw lg:50vw xl:50vw 2xl:888px"
            format="webp"
            :alt="props.image.alt"
            :width="props.image.width"
            :height="props.image.height"
            loading="lazy"
            decoding="async"
            class="absolute inset-0 h-full w-full object-cover"
          />
        </div>
      </div>

      <slot />
    </div>
  </section>
</template>
