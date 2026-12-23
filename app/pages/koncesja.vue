<script setup lang="ts">
const koncesja = await useKoncesja();
const { t } = useSiteLocale();
const studioEditable = useStudioEditable();

await usePageSeo("koncesja");
</script>

<template>
  <main v-if="koncesja" class="bg-surface text-ink">
    <PageIntro
      v-bind="studioEditable(koncesja.id)"
      :title="koncesja.title"
      title-id="koncesja-title"
    />

    <div class="design-shell pb-[clamp(3.5rem,4.1vw,5rem)]">
      <article v-bind="studioEditable(koncesja.id)" class="rounded-card bg-white p-[clamp(1.5rem,3.85vw,4.6rem)]">
        <div class="grid gap-[clamp(1rem,1.3vw,1.55rem)]">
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
          class="mt-[clamp(2.25rem,3.4vw,4rem)]"
        >
          <h2
            id="koncesja-documents-title"
            class="max-w-none type-subheading font-semibold leading-[1.3] text-heading"
          >
            {{ koncesja.documentsTitle }}
          </h2>

          <ul class="mt-[clamp(0.5rem,0.65vw,0.8rem)]">
            <li v-for="document in koncesja.documents" :key="document.href">
              <a
                :href="document.href"
                target="_blank"
                rel="noopener"
                type="application/pdf"
                class="group flex min-h-12 items-center gap-4 py-[clamp(0.5rem,0.65vw,0.8rem)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand"
              >
                <span class="shrink-0 rounded-full border border-brand px-2 py-0.5 type-small font-semibold leading-[1.4] text-brand">
                  PDF
                </span>
                <span class="design-body text-heading group-hover:text-brand">
                  {{ document.label }}
                </span>
                <span class="sr-only">{{ t.concession.opensInNewTab }}</span>
                <span class="type-lead text-brand transition-transform group-hover:translate-x-1" aria-hidden="true">→</span>
              </a>
            </li>
          </ul>
        </section>
      </article>
    </div>
  </main>
</template>
