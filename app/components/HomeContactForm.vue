<script setup lang="ts">
import type { CompanyContent } from "~/composables/useCompany";

const props = defineProps<{
  company: CompanyContent;
  topics: string[];
  // Content id of `home.yml`, which stores the topics (double-click editing in Studio).
  topicsContentId?: string;
}>();

const studioEditable = useStudioEditable();

// Keeps the number on one line but lets an extension ("wew. 16") wrap to the
// next line in the narrow two-column layout.
const faxParts = computed(() => (props.company.fax ?? "").split(/\s+(?=wew\.)/));

/*
 * The site does not send messages itself (owner decision, 2026-12-21): the
 * contact block opens the visitor's e-mail program instead of a web form, so
 * no personal data is collected by the page. The previous web form is in git
 * history (HomeContactForm.vue before 2026-12-21) if delivery is added later.
 */
const mailBody = [
  "Lokalizacja obiektu / instalacji:",
  "",
  "Opis instalacji lub zakresu prac:",
  "",
  "Imię i nazwisko, firma, telefon:",
  "",
].join("\n");

const mailtoHref = (subject: string) =>
  `mailto:${props.company.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(mailBody)}`;

const copied = ref(false);
let copiedTimer: ReturnType<typeof setTimeout> | undefined;

// The Clipboard API can be unavailable (older browsers, embedded views or a
// denied permission), so fall back to copying from a temporary text field.
function copyWithSelection(text: string) {
  const field = document.createElement("textarea");
  field.value = text;
  field.setAttribute("readonly", "");
  field.style.position = "fixed";
  field.style.opacity = "0";
  document.body.appendChild(field);
  field.select();
  const ok = document.execCommand("copy");
  field.remove();
  return ok;
}

async function copyEmail() {
  let ok = false;
  try {
    await navigator.clipboard.writeText(props.company.email);
    ok = true;
  } catch {
    ok = copyWithSelection(props.company.email);
  }
  copied.value = ok;
  clearTimeout(copiedTimer);
  if (ok) {
    copiedTimer = setTimeout(() => {
      copied.value = false;
    }, 2500);
  }
}

// Google Maps loads only after the visitor asks for it, so no Google request
// (and no third-party cookies) happens before that click.
const mapVisible = ref(false);

onBeforeUnmount(() => clearTimeout(copiedTimer));
</script>

<template>
  <section
    id="kontakt"
    aria-labelledby="contact-title"
    class="bg-surface py-[clamp(3.5rem,3.75vw,4.5rem)]"
  >
    <div class="design-shell grid gap-5 lg:grid-cols-[812fr_925fr] lg:gap-[clamp(1.5rem,2.15vw,2.6rem)]">
      <div
        v-bind="studioEditable(props.company.id)"
        class="flex flex-col rounded-[clamp(1.75rem,3.1vw,3.75rem)] bg-ink px-[clamp(1.5rem,3.85vw,4.6rem)] py-[clamp(2rem,3.85vw,4.6rem)] text-white"
      >
        <h2
          id="contact-title"
          class="max-w-none text-[clamp(2rem,2.3vw,2.75rem)] font-bold leading-tight tracking-[-0.015em] text-white"
        >
          Skontaktuj się z&nbsp;nami
        </h2>
        <p class="mt-4 max-w-[42.5rem] text-[clamp(1.05rem,1.31vw,1.57rem)] leading-[1.6] text-white/85">
          Prześlij podstawowe informacje o&nbsp;instalacji, obiekcie lub zakresie prac.
          Wiadomość trafi bezpośrednio do inżyniera odpowiedzialnego za kontakt
          techniczny.
        </p>

        <div
          class="mt-[clamp(2.25rem,3.4vw,4.1rem)] grid gap-8 text-[clamp(1.05rem,1.31vw,1.57rem)] leading-[1.42] sm:grid-cols-[clamp(10rem,15.6vw,18.75rem)_minmax(0,1fr)] sm:gap-x-6 lg:max-xl:grid-cols-1"
        >
          <div>
            <h3 class="text-[clamp(1.3rem,1.44vw,1.73rem)] font-bold text-white">Adres</h3>
            <p class="mt-4 text-white/90">
              {{ bindOneLetterWords(props.company.legalName) }}<br>
              {{ props.company.address.street }}<br>
              {{ props.company.address.postalCode }} {{ props.company.address.city }}
            </p>
          </div>
          <div>
            <h3 class="text-[clamp(1.3rem,1.44vw,1.73rem)] font-bold text-white">Kontakt</h3>
            <p class="mt-4 text-white/90">
              <a :href="`mailto:${props.company.email}`" class="hover:text-white max-xl:inline-flex max-xl:min-h-11 max-xl:items-center">{{ props.company.email }}</a><br>
              <a :href="telephoneHref(props.company.phone)" class="hover:text-white max-xl:inline-flex max-xl:min-h-11 max-xl:items-center whitespace-nowrap">tel. {{ props.company.phone }}</a>
              <template v-if="props.company.fax">
                <br><span class="whitespace-nowrap">fax. {{ faxParts[0] }}</span><template v-if="faxParts[1]">{{ " " }}<span class="whitespace-nowrap">{{ faxParts[1] }}</span></template>
              </template>
            </p>
          </div>
        </div>

        <div class="mt-auto pt-[clamp(2rem,3.4vw,4.1rem)]">
          <ServiceHotline :hotline="props.company.serviceHotline" />
        </div>
      </div>

      <div
        aria-labelledby="contact-write-title"
        class="flex flex-col rounded-[clamp(1.75rem,3.1vw,3.75rem)] bg-white px-[clamp(1.5rem,3.3vw,4rem)] py-[clamp(2rem,2.85vw,3.4rem)]"
        role="region"
      >
        <h3
          id="contact-write-title"
          class="text-[clamp(1.6rem,1.9vw,2.3rem)] font-bold leading-tight tracking-[-0.015em] text-heading"
        >
          Napisz do nas
        </h3>
        <p class="mt-4 max-w-[38rem] text-[clamp(1rem,1.1vw,1.32rem)] leading-[1.6] text-muted">
          W&nbsp;wiadomości podaj lokalizację obiektu lub instalacji i&nbsp;krótki opis zakresu prac.
          Wybierz temat, a&nbsp;program pocztowy otworzy gotową wiadomość.
        </p>

        <div v-bind="studioEditable(props.topicsContentId)" class="mt-[clamp(1.75rem,2.3vw,2.75rem)]">
          <p class="text-[clamp(0.85rem,0.78vw,0.95rem)] text-muted">
            Zakres zapytania technicznego
          </p>
          <ul class="mt-4 flex flex-wrap gap-x-2.5 gap-y-2">
            <li v-for="topic in props.topics" :key="topic">
              <a
                :href="mailtoHref(`Zapytanie: ${topic}`)"
                class="flex min-h-11 items-center rounded-full bg-field px-[clamp(1rem,1.3vw,1.55rem)] py-[clamp(0.75rem,0.95vw,1.1rem)] text-[clamp(0.8rem,0.72vw,0.88rem)] text-ink transition-colors hover:bg-ink hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
              >
                {{ topic }}
              </a>
            </li>
          </ul>
        </div>

        <div class="pt-[clamp(2rem,2.6vw,3.1rem)]">
          <div class="flex flex-wrap items-center gap-[clamp(0.75rem,1.2vw,1.4rem)]">
            <a
              :href="mailtoHref('Zapytanie techniczne')"
              class="design-button min-h-[clamp(3.25rem,4.4vw,5.25rem)] px-[clamp(1.5rem,2.4vw,2.9rem)] bg-brand text-[clamp(1.05rem,1.2vw,1.45rem)] text-white hover:bg-ink"
            >
              napisz e-mail <span aria-hidden="true">→</span>
            </a>
            <a
              :href="telephoneHref(props.company.phone)"
              class="design-button min-h-[clamp(3.25rem,4.4vw,5.25rem)] px-[clamp(1.5rem,2.4vw,2.9rem)] bg-field text-[clamp(1.05rem,1.2vw,1.45rem)] text-ink hover:bg-ink hover:text-white"
            >
              zadzwoń: {{ props.company.phone }}
            </a>
          </div>

          <p class="mt-5 flex flex-wrap items-center gap-x-3 gap-y-1 ps-1.5 text-[clamp(0.85rem,0.78vw,0.95rem)] text-muted">
            <span>Adres e-mail: <span class="font-medium text-ink">{{ props.company.email }}</span></span>
            <button
              type="button"
              class="inline-flex min-h-11 items-center font-medium text-brand underline-offset-4 hover:underline focus-visible:underline"
              @click="copyEmail"
            >
              {{ copied ? "skopiowano" : "skopiuj adres" }}
            </button>
            <span class="sr-only" aria-live="polite">{{ copied ? "Adres e-mail skopiowano do schowka." : "" }}</span>
          </p>
          <p class="mt-1 ps-1.5 text-[clamp(0.85rem,0.78vw,0.95rem)] text-muted">
            Odpowiadamy zwykle w&nbsp;ciągu jednego dnia roboczego.
          </p>
        </div>

        <div class="relative mt-[clamp(1.75rem,2.3vw,2.75rem)] min-h-64 flex-1 lg:min-h-[clamp(10rem,11vw,13rem)] overflow-hidden rounded-[clamp(1.25rem,1.6vw,1.9rem)] bg-ink-deep">
          <iframe
            v-if="mapVisible"
            :src="companyMapUrl(props.company, true)"
            title="Mapa lokalizacji Termospec"
            class="absolute inset-0 h-full w-full border-0"
            referrerpolicy="no-referrer-when-downgrade"
          />
          <div
            v-else
            class="absolute inset-0 flex flex-col justify-center gap-[clamp(1rem,1.3vw,1.5rem)] px-[clamp(1.5rem,2.4vw,2.9rem)] py-6"
          >
            <p class="flex items-center gap-3 text-[clamp(0.95rem,0.95vw,1.12rem)] leading-snug text-white">
              <svg
                class="size-7 shrink-0 text-brand"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.6"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true"
              >
                <path d="M12 21s-7-6.1-7-11.5A7 7 0 0 1 19 9.5C19 14.9 12 21 12 21z" />
                <circle cx="12" cy="9.5" r="2.5" />
              </svg>
              <span>{{ props.company.address.street }}, {{ props.company.address.postalCode }} {{ props.company.address.city }}</span>
            </p>
            <div class="flex flex-wrap gap-2.5">
              <button
                type="button"
                class="inline-flex min-h-11 items-center rounded-full bg-white px-5 py-2.5 text-sm font-medium text-ink transition-colors hover:bg-brand hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                @click="mapVisible = true"
              >
                pokaż mapę
              </button>
              <a
                :href="companyMapUrl(props.company)"
                target="_blank"
                rel="noopener noreferrer"
                class="inline-flex min-h-11 items-center rounded-full border border-white/30 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:border-brand hover:bg-brand"
              >
                otwórz w&nbsp;Mapach Google
              </a>
            </div>
            <p class="text-xs leading-relaxed text-white/60">
              Mapa wczytuje się z&nbsp;serwisu Google dopiero po kliknięciu.
            </p>
          </div>
          <a
            v-if="mapVisible"
            :href="companyMapUrl(props.company)"
            target="_blank"
            rel="noopener noreferrer"
            class="absolute bottom-5 right-5 inline-flex min-h-11 items-center rounded-full bg-ink/90 px-5 py-2.5 text-sm font-medium text-white backdrop-blur-sm transition-colors hover:bg-brand"
          >
            otwórz w&nbsp;Mapach
          </a>
        </div>
      </div>
    </div>
  </section>
</template>
