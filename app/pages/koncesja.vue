<script setup lang="ts">
const koncesja = await useKoncesja();
const studioEditable = useStudioEditable();

await usePageSeo("koncesja");
</script>

<template>
  <main v-if="koncesja" class="bg-surface text-ink">
    <PageIntro
      v-bind="studioEditable(koncesja.id)"
      eyebrow="Informacja"
      :title="koncesja.title"
      title-id="koncesja-title"
    />

    <div class="design-shell pb-[clamp(3.5rem,4.1vw,5rem)]">
      <article v-bind="studioEditable(koncesja.id)" class="rounded-[clamp(1.5rem,2.6vw,3.1rem)] bg-white p-[clamp(1.5rem,3.85vw,4.6rem)]">
        <div class="grid max-w-[64rem] gap-[clamp(1rem,1.3vw,1.55rem)]">
          <p
            v-for="paragraph in koncesja.paragraphs"
            :key="paragraph"
            class="design-lead"
          >
            {{ paragraph }}
          </p>
        </div>

        <section
          v-if="koncesja.documents.length"
          aria-labelledby="koncesja-documents-title"
          class="mt-[clamp(2.25rem,3.4vw,4rem)] max-w-[64rem]"
        >
          <h2
            id="koncesja-documents-title"
            class="max-w-none text-[clamp(1.15rem,1.45vw,1.75rem)] font-semibold leading-[1.3] text-heading"
          >
            {{ koncesja.documentsTitle }}
          </h2>

          <ul class="mt-[clamp(1rem,1.3vw,1.55rem)] border-t-2 border-line">
            <li v-for="document in koncesja.documents" :key="document.href" class="border-b border-line">
              <a
                :href="document.href"
                target="_blank"
                rel="noopener"
                type="application/pdf"
                class="group flex min-h-12 items-center gap-4 py-[clamp(1rem,1.3vw,1.55rem)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand"
              >
                <span class="shrink-0 rounded-md border border-brand px-2 py-0.5 text-sm font-semibold leading-[1.4] text-brand">
                  PDF
                </span>
                <span class="design-body flex-1 text-heading group-hover:text-brand">
                  {{ document.label }}
                </span>
                <span class="sr-only">(otwiera się w nowej karcie)</span>
                <span class="text-lg text-brand transition-transform group-hover:translate-x-1" aria-hidden="true">→</span>
              </a>
            </li>
          </ul>
        </section>
      </article>
    </div>
  </main>
</template>
