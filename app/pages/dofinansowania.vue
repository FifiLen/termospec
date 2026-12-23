<script setup lang="ts">
const funding = await useFunding();
const { t } = useSiteLocale();
const studioEditable = useStudioEditable();

await usePageSeo("dofinansowania");
</script>

<template>
  <main v-if="funding" class="bg-surface text-ink">
    <PageIntro
      v-bind="studioEditable(funding.id)"
      :title="funding.title"
      title-id="funding-title"
    />

    <div class="design-shell grid gap-[clamp(1.25rem,2vw,2.4rem)] pb-[clamp(3.5rem,4.1vw,5rem)]">
      <article
        v-for="(project, projectIndex) in funding.projects"
        :key="projectIndex"
        v-bind="studioEditable(funding.id)"
        class="rounded-card bg-white p-[clamp(1.5rem,3.85vw,4.6rem)]"
      >
        <p
          v-if="project.eyebrow"
          class="type-small font-semibold uppercase leading-snug tracking-[0.18em] text-brand"
        >
          {{ project.eyebrow }}
        </p>

        <NuxtImg
          :src="project.image.src"
          :alt="project.image.alt"
          width="2016"
          sizes="sm:100vw md:100vw lg:1400px"
          format="webp"
          class="h-auto w-full max-w-[88rem] object-contain"
          :class="project.eyebrow ? 'mt-[clamp(1.5rem,2.1vw,2.5rem)]' : ''"
          loading="lazy"
          decoding="async"
        />

        <!-- Amounts and dates come first; the long official description follows. -->
        <div class="mt-[clamp(1.75rem,2.6vw,3.1rem)] grid gap-[clamp(1.5rem,4vw,4.8rem)] lg:grid-cols-[58fr_42fr]">
          <div class="space-y-[clamp(1rem,1.3vw,1.55rem)]" :class="project.facts.length ? '' : 'lg:col-span-2 max-w-[64rem]'">
            <p
              v-for="(paragraph, paragraphIndex) in project.paragraphs"
              :key="paragraphIndex"
              :class="paragraph.emphasis ? 'design-lead font-semibold italic text-heading' : 'design-body'"
            >
              <template v-if="paragraph.emphasis">{{ t.funding.quotationMarks.join(paragraph.text) }}</template>
              <template v-else>{{ paragraph.text }}</template>
            </p>
          </div>

          <ul
            v-if="project.facts.length"
            class="grid content-start gap-[clamp(1rem,1.3vw,1.55rem)] self-start rounded-box bg-surface p-[clamp(1.5rem,2vw,2.4rem)]"
          >
            <li v-for="fact in project.facts" :key="fact.label">
              <template v-if="fact.value">
                <span class="design-body block">{{ fact.label }}</span>
                <span class="design-subheading block">{{ fact.value }}</span>
              </template>
              <span v-else class="design-body font-semibold text-heading">{{ fact.label }}</span>
            </li>
          </ul>
        </div>

        <!-- Two balanced columns; a section never splits between them. -->
        <div
          v-if="project.sections.length"
          class="mt-[clamp(1.75rem,2.6vw,3.1rem)]"
          :class="project.sections.length > 1 ? 'gap-[clamp(1.5rem,4vw,4.8rem)] lg:columns-2' : 'max-w-[64rem]'"
        >
          <section
            v-for="(section, index) in project.sections"
            :key="`${projectIndex}-${index}`"
            class="mb-[clamp(1.5rem,2.1vw,2.5rem)] break-inside-avoid space-y-3 last:mb-0"
          >
            <h2 v-if="section.title" class="design-subheading">
              {{ section.title }}
            </h2>

            <p v-for="paragraph in section.paragraphs" :key="paragraph" class="design-body">
              {{ paragraph }}
            </p>

            <ul v-if="section.bullets.length" class="grid gap-[clamp(0.4rem,0.55vw,0.65rem)]">
              <li v-for="bullet in section.bullets" :key="bullet" class="design-body flex gap-2">
                <span aria-hidden="true" class="text-brand">–</span>
                {{ bullet }}
              </li>
            </ul>
          </section>
        </div>
      </article>
    </div>
  </main>
</template>
