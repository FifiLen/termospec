<script setup lang="ts">
import { gsap } from "gsap";
import { accessibilityPreferencesEvent } from "~/composables/useAccessibilityPreferences";
import type { HomeHeroFact, HomeHeroSlide } from "~~/types/home";

const { t } = useSiteLocale();
const props = withDefaults(defineProps<{
  slides: HomeHeroSlide[];
  // Fallback facts for slides without their own (the first three company figures).
  defaultFacts?: HomeHeroFact[];
}>(), {
  defaultFacts: () => [],
});

const heroRoot = ref<HTMLElement | null>(null);
const activeIndex = ref(0);
function slideFacts(slide: HomeHeroSlide) {
  return slide.facts?.length ? slide.facts : props.defaultFacts;
}

// Art-directed <picture> sources need explicit srcsets, so build them with useImage
// instead of NuxtImg. The blurred backdrop only needs a small rendition.
const image = useImage();
const heroImageSizes = "sm:100vw md:100vw lg:100vw xl:100vw 2xl:100vw 3xl:100vw";
const heroMobileMedia = "(max-width: 1023px)";

function heroImageSources(src: string) {
  return image.getSizes(src, {
    sizes: heroImageSizes,
    densities: "x1",
    modifiers: { format: "webp" },
  });
}

const heroImages = computed(() =>
  props.slides.map((slide) => ({
    mobile: heroImageSources(slide.image.mobile.src),
    desktop: heroImageSources(slide.image.desktop.src),
    backdropMobile: image(slide.image.mobile.src, { width: 640, format: "webp" }),
    backdropDesktop: image(slide.image.desktop.src, { width: 640, format: "webp" }),
  })),
);

useHead(() => {
  const first = heroImages.value[0];
  if (!first) return {};

  return {
    link: [
      {
        rel: "preload",
        as: "image",
        media: heroMobileMedia,
        imagesrcset: first.mobile.srcset,
        imagesizes: first.mobile.sizes,
        fetchpriority: "high",
      },
      {
        rel: "preload",
        as: "image",
        media: "(min-width: 1024px)",
        imagesrcset: first.desktop.srcset,
        imagesizes: first.desktop.sizes,
        fetchpriority: "high",
      },
    ],
  };
});

let animationContext: gsap.Context | null = null;
let mediaQueries: gsap.MatchMedia | null = null;
let transitionTimeline: gsap.core.Timeline | null = null;
let autoplayCall: gsap.core.Tween | null = null;
let reducedMotion = false;
let interactionPaused = false;
let isTransitioning = false;

const autoplayDelay = 6.5;

function shouldReduceMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches
    || document.documentElement.dataset.accessibilityMotion === "reduced";
}

function getContentSlides() {
  if (!heroRoot.value) {
    return [];
  }

  return Array.from(
    heroRoot.value.querySelectorAll<HTMLElement>("[data-hero-content]"),
  );
}

function getMediaSlides() {
  if (!heroRoot.value) {
    return [];
  }

  return Array.from(
    heroRoot.value.querySelectorAll<HTMLElement>("[data-hero-media-slide]"),
  );
}

function cancelAutoplay() {
  autoplayCall?.kill();
  autoplayCall = null;
}

function getProgressBars() {
  if (!heroRoot.value) {
    return [];
  }

  return Array.from(
    heroRoot.value.querySelectorAll<HTMLElement>("[data-hero-progress]"),
  );
}

function scheduleAutoplay() {
  cancelAutoplay();

  if (
    reducedMotion ||
    interactionPaused ||
    document.hidden ||
    props.slides.length < 2
  ) {
    return;
  }

  const progressBars = getProgressBars();
  const activeProgress = progressBars[0];

  gsap.set(progressBars, { scaleX: 0, transformOrigin: "left" });

  if (!activeProgress) {
    return;
  }

  autoplayCall = gsap.to(activeProgress, {
    scaleX: 1,
    duration: autoplayDelay,
    ease: "none",
    onComplete: () => {
      goToSlide((activeIndex.value + 1) % props.slides.length, 1);
    },
  });
}

function revealSlideImmediately(targetIndex: number) {
  const contentSlides = getContentSlides();
  const mediaSlides = getMediaSlides();

  contentSlides.forEach((slide, index) => {
    gsap.set(slide, {
      autoAlpha: index === targetIndex ? 1 : 0,
      zIndex: index === targetIndex ? 2 : 1,
    });

    const revealElements = slide.querySelectorAll("[data-hero-reveal]");

    if (revealElements.length) {
      gsap.set(revealElements, {
        autoAlpha: index === targetIndex ? 1 : 0,
        y: 0,
      });
    }
  });

  mediaSlides.forEach((slide, index) => {
    gsap.set(slide, {
      autoAlpha: index === targetIndex ? 1 : 0,
      zIndex: index === targetIndex ? 2 : 1,
    });

    gsap.set(slide.querySelector("[data-hero-image]"), {
      scale: 1,
      xPercent: 0,
    });
  });

  activeIndex.value = targetIndex;
}

function goToSlide(targetIndex: number, direction = 1) {
  if (
    targetIndex === activeIndex.value ||
    isTransitioning ||
    targetIndex < 0 ||
    targetIndex >= props.slides.length
  ) {
    scheduleAutoplay();
    return;
  }

  cancelAutoplay();

  if (reducedMotion) {
    revealSlideImmediately(targetIndex);
    return;
  }

  const contentSlides = getContentSlides();
  const mediaSlides = getMediaSlides();
  const currentContentSlide = contentSlides[activeIndex.value];
  const nextContentSlide = contentSlides[targetIndex];
  const currentMediaSlide = mediaSlides[activeIndex.value];
  const nextMediaSlide = mediaSlides[targetIndex];

  if (!currentContentSlide || !nextContentSlide || !currentMediaSlide || !nextMediaSlide) {
    return;
  }

  const currentImage = currentMediaSlide.querySelector("[data-hero-image]");
  const currentContent = currentContentSlide.querySelectorAll("[data-hero-reveal]");
  const nextImage = nextMediaSlide.querySelector("[data-hero-image]");
  const nextContent = nextContentSlide.querySelectorAll("[data-hero-reveal]");

  isTransitioning = true;
  activeIndex.value = targetIndex;
  transitionTimeline?.kill();

  gsap.set(nextContentSlide, { autoAlpha: 0, zIndex: 3 });
  gsap.set(nextMediaSlide, { autoAlpha: 0, zIndex: 3 });
  gsap.set(nextImage, { scale: 1.075, xPercent: direction * 1.5 });
  if (nextContent.length) {
    gsap.set(nextContent, { autoAlpha: 0, y: 24 });
  }

  transitionTimeline = gsap.timeline({
    onComplete: () => {
      gsap.set(currentContentSlide, { autoAlpha: 0, zIndex: 1 });
      gsap.set(currentMediaSlide, { autoAlpha: 0, zIndex: 1 });
      gsap.set(nextContentSlide, { zIndex: 2 });
      gsap.set(nextMediaSlide, { zIndex: 2 });
      isTransitioning = false;
      transitionTimeline = null;
      scheduleAutoplay();
    },
  });

  if (currentContent.length) {
    transitionTimeline.to(
      currentContent,
      {
        autoAlpha: 0,
        y: -14,
        duration: 0.32,
        stagger: 0.025,
        ease: "power2.in",
      },
      0,
    );
  }

  transitionTimeline
    .to(
      currentImage,
      { scale: 1.035, duration: 0.9, ease: "power2.inOut" },
      0,
    )
    .to(
      currentContentSlide,
      { autoAlpha: 0, duration: 0.62, ease: "power2.inOut" },
      0.12,
    )
    .to(
      currentMediaSlide,
      { autoAlpha: 0, duration: 0.62, ease: "power2.inOut" },
      0.12,
    )
    .to(
      nextContentSlide,
      { autoAlpha: 1, duration: 0.74, ease: "power2.out" },
      0.18,
    )
    .to(
      nextMediaSlide,
      { autoAlpha: 1, duration: 0.74, ease: "power2.out" },
      0.18,
    )
    .to(
      nextImage,
      {
        scale: 1,
        xPercent: 0,
        duration: 1.15,
        ease: "power3.out",
      },
      0.18,
    );

  if (nextContent.length) {
    transitionTimeline.to(
      nextContent,
      {
        autoAlpha: 1,
        y: 0,
        duration: 0.62,
        stagger: 0.055,
        ease: "power3.out",
      },
      0.4,
    );
  }
}

function showPreviousSlide() {
  const targetIndex =
    (activeIndex.value - 1 + props.slides.length) % props.slides.length;
  goToSlide(targetIndex, -1);
}

function showNextSlide() {
  goToSlide((activeIndex.value + 1) % props.slides.length, 1);
}

function pauseAutoplay() {
  interactionPaused = true;
  cancelAutoplay();
}

function resumeAutoplay() {
  interactionPaused = false;
  scheduleAutoplay();
}

function handleFocusOut(event: FocusEvent) {
  const nextTarget = event.relatedTarget;

  if (
    nextTarget instanceof Node &&
    heroRoot.value?.contains(nextTarget)
  ) {
    return;
  }

  resumeAutoplay();
}

function handleVisibilityChange() {
  if (document.hidden) {
    cancelAutoplay();
  } else {
    scheduleAutoplay();
  }
}

function syncAccessibilityMotionPreference() {
  reducedMotion = shouldReduceMotion();

  if (reducedMotion) {
    transitionTimeline?.kill();
    transitionTimeline = null;
    isTransitioning = false;
    revealSlideImmediately(activeIndex.value);
    cancelAutoplay();
    return;
  }

  scheduleAutoplay();
}

watch(
  () => props.slides.length,
  async (slideCount) => {
    cancelAutoplay();

    if (!slideCount) {
      activeIndex.value = 0;
      return;
    }

    activeIndex.value = Math.min(activeIndex.value, slideCount - 1);
    await nextTick();
    revealSlideImmediately(activeIndex.value);
    scheduleAutoplay();
  },
);

onMounted(() => {
  if (!heroRoot.value) {
    return;
  }

  const contentSlides = getContentSlides();
  const mediaSlides = getMediaSlides();

  if (!contentSlides.length || !mediaSlides.length) {
    return;
  }

  const firstContentSlide = contentSlides[0];
  const firstMediaSlide = mediaSlides[0];

  if (!firstContentSlide || !firstMediaSlide) {
    return;
  }

  animationContext = gsap.context(() => {
    gsap.set(contentSlides, { autoAlpha: 0, zIndex: 1 });
    gsap.set(mediaSlides, { autoAlpha: 0, zIndex: 1 });
    gsap.set(
      contentSlides.slice(1).flatMap((slide) =>
        Array.from(slide.querySelectorAll("[data-hero-reveal]")),
      ),
      { autoAlpha: 0, y: 24 },
    );
    gsap.set(
      mediaSlides
        .slice(1)
        .map((slide) => slide.querySelector("[data-hero-image]")),
      { scale: 1.075 },
    );
    gsap.set(firstContentSlide, { autoAlpha: 1, zIndex: 2 });
    gsap.set(firstMediaSlide, { autoAlpha: 1, zIndex: 2 });

    const firstImage = firstMediaSlide.querySelector("[data-hero-image]");

    if (firstImage) {
      gsap.set(firstImage, { scale: 1 });
    }
  }, heroRoot.value);

  mediaQueries = gsap.matchMedia();
  mediaQueries.add(
    {
      reduceMotion: "(prefers-reduced-motion: reduce)",
      allowMotion: "(prefers-reduced-motion: no-preference)",
    },
    () => {
      reducedMotion = shouldReduceMotion();

      if (reducedMotion) {
        revealSlideImmediately(activeIndex.value);
        cancelAutoplay();
      } else {
        scheduleAutoplay();
      }
    },
    heroRoot.value,
  );

  document.addEventListener("visibilitychange", handleVisibilityChange);
  window.addEventListener(accessibilityPreferencesEvent, syncAccessibilityMotionPreference);
});

onUnmounted(() => {
  document.removeEventListener("visibilitychange", handleVisibilityChange);
  window.removeEventListener(accessibilityPreferencesEvent, syncAccessibilityMotionPreference);
  cancelAutoplay();
  transitionTimeline?.kill();
  mediaQueries?.revert();
  animationContext?.revert();
});
</script>

<template>
  <section
    ref="heroRoot"
    :aria-label="t.home.hero.label"
    :aria-roledescription="t.home.hero.role"
    class="relative isolate overflow-hidden bg-ink text-white"
    @mouseenter="pauseAutoplay"
    @mouseleave="resumeAutoplay"
    @focusin="pauseAutoplay"
    @focusout="handleFocusOut"
  >
    <div class="relative min-h-[44rem] w-full overflow-hidden bg-ink lg:min-h-[max(100svh,40rem)]">
      <div class="absolute inset-0 z-0 overflow-hidden">
        <!-- The first slide shows before the scripts load; they take over the visibility later. -->
        <article
          v-for="(slide, index) in props.slides"
          :key="`media-${index}`"
          data-hero-media-slide
          :aria-hidden="activeIndex !== index"
          class="absolute inset-0"
          :class="{ invisible: index > 0 }"
        >
          <picture
            v-if="slide.presentation === 'pelny-kadr'"
            aria-hidden="true"
            class="absolute -inset-8 block overflow-hidden"
          >
            <source :media="heroMobileMedia" :srcset="heroImages[index]?.backdropMobile" />
            <img
              :src="heroImages[index]?.backdropDesktop"
              alt=""
              loading="lazy"
              decoding="async"
              class="hero-media h-full w-full scale-110 object-cover opacity-35 blur-2xl"
              :style="{
                '--hero-position-mobile': slide.image.mobile.position,
                '--hero-position-desktop': slide.image.desktop.position,
              }"
            />
          </picture>

          <picture class="absolute inset-0 block overflow-hidden">
            <source
              :media="heroMobileMedia"
              :srcset="heroImages[index]?.mobile.srcset"
              :sizes="heroImages[index]?.mobile.sizes"
            />
            <img
              data-hero-image
              :src="heroImages[index]?.desktop.src"
              :srcset="heroImages[index]?.desktop.srcset"
              :sizes="heroImages[index]?.desktop.sizes"
              :alt="slide.image.alt"
              :loading="index === 0 ? 'eager' : 'lazy'"
              :fetchpriority="index === 0 ? 'high' : 'auto'"
              decoding="async"
              class="hero-media h-full w-full will-change-transform"
              :class="
                slide.presentation === 'pelny-kadr'
                  ? 'object-cover lg:object-contain'
                  : 'object-cover'
              "
              :style="{
                '--hero-position-mobile': slide.image.mobile.position,
                '--hero-position-desktop': slide.image.desktop.position,
              }"
            />
          </picture>

          <div
            v-if="slide.presentation !== 'pelny-kadr'"
            class="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/45 to-ink/10 lg:hidden"
            aria-hidden="true"
          />
        </article>
      </div>

      <!-- Below lg the slides share one grid cell, so the hero grows with the tallest slide instead of clipping it. -->
      <div data-hero-stack class="relative z-10 grid min-h-[inherit] lg:absolute lg:inset-0 lg:block">
        <article
          v-for="(slide, index) in props.slides"
          :key="`content-${index}`"
          data-hero-content
          :aria-hidden="activeIndex !== index"
          :inert="activeIndex !== index"
          class="relative [grid-area:1/1] lg:absolute lg:inset-0"
          :class="index > 0 ? 'invisible' : 'hero-entrance'"
        >
          <div
            v-if="slide.presentation !== 'pelny-kadr'"
            class="hero-stage design-shell flex h-full flex-col justify-end pb-32 pt-28 lg:justify-center lg:pb-[var(--hero-gap)] lg:pt-[calc(var(--site-header-height)+var(--hero-gap))]"
          >
            <div class="max-w-[clamp(20rem,46vw,55rem)]">
              <!-- From lg up the title size also follows the window height (browser
                   toolbars differ between Edge, Chrome and Safari), so its width is in em:
                   the line breaks stay the same in every browser, screen and zoom level. -->
              <h2
                data-hero-reveal
                :aria-label="slide.title.replace('\n', ' ')"
                class="max-w-[clamp(17rem,46vw,55rem)] lg:max-w-[9.5em] text-[clamp(2.4rem,min(4.84vw,8.6svh),5.8rem)] font-bold leading-[0.99] tracking-[-0.018em] text-white"
              >
                <span
                  v-for="(line, lineIndex) in slide.title.split('\n')"
                  :key="lineIndex"
                  aria-hidden="true"
                  class="block"
                >
                  {{ line }}
                </span>
              </h2>

              <p
                data-hero-reveal
                class="mt-[clamp(1.25rem,1.95vw,2.35rem)] max-w-[clamp(18rem,30vw,36rem)] type-lead leading-[1.53] text-white"
              >
                {{ slide.lead }}
              </p>

              <div
                data-hero-reveal
                class="mt-[clamp(1.75rem,2.45vw,2.95rem)] flex flex-wrap items-center gap-[clamp(0.75rem,1.6vw,1.9rem)]"
              >
                <NuxtLink
                  :to="slide.primaryLink.href"
                  class="design-button min-h-[clamp(3rem,3.55vw,4.25rem)] px-[clamp(1.25rem,2vw,2.4rem)] bg-brand text-white hover:bg-white hover:text-brand focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  {{ slide.primaryLink.label }}
                  <span aria-hidden="true">→</span>
                </NuxtLink>

                <NuxtLink
                  v-if="slide.secondaryLink?.label && slide.secondaryLink?.href"
                  :to="slide.secondaryLink.href"
                  class="design-button min-h-[clamp(3rem,3.55vw,4.25rem)] px-[clamp(1.25rem,2.2vw,2.65rem)] border-[1.5px] border-white/90 text-white hover:border-white hover:bg-white hover:text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  {{ slide.secondaryLink.label }}
                  <span aria-hidden="true">→</span>
                </NuxtLink>
              </div>

              <dl
                data-hero-reveal
                class="mt-[clamp(2rem,3vw,3.6rem)] hidden max-w-[clamp(18rem,31vw,37.25rem)] flex-wrap gap-x-[clamp(1.5rem,2.6vw,3.1rem)] gap-y-5 xl:flex-nowrap border-t-2 border-white pt-[clamp(1.75rem,3.3vw,3.95rem)] lg:flex"
              >
                <div
                  v-for="fact in slideFacts(slide)"
                  :key="fact.value"
                  class="flex min-w-0 flex-col-reverse ps-[0.6rem] xl:shrink-0 xl:whitespace-nowrap"
                >
                  <dt class="mt-1 type-small leading-snug text-white/85">
                    {{ fact.label }}
                  </dt>
                  <dd class="type-lead font-semibold leading-tight text-white">
                    {{ fact.value }}
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </article>
      </div>

      <div
        v-if="props.slides.length > 1"
        class="pointer-events-none absolute inset-x-0 bottom-5 z-30 sm:bottom-8 lg:bottom-[clamp(2rem,4.05vw,4.9rem)]"
      >
        <div class="design-shell flex justify-end">
          <div
            class="pointer-events-auto relative flex min-h-[clamp(3.75rem,4.1vw,4.9rem)] w-fit max-w-full items-center gap-[clamp(0.75rem,1.6vw,1.9rem)] overflow-hidden rounded-full bg-ink px-[clamp(0.5rem,0.75vw,0.9rem)] text-white"
          >
            <span
              data-hero-progress
              aria-hidden="true"
              class="absolute inset-x-10 bottom-0 h-0.5 origin-left scale-x-0 bg-brand"
            />

            <span class="ps-3 type-small font-medium tabular-nums text-white sm:hidden" aria-hidden="true">
              {{ String(activeIndex + 1).padStart(2, '0') }}<span class="text-white/55"> / {{ String(props.slides.length).padStart(2, '0') }}</span>
            </span>

            <div class="hidden items-center gap-[clamp(0rem,0.4vw,0.5rem)] sm:flex" :aria-label="t.home.hero.choose">
              <button
                v-for="(_slide, index) in props.slides"
                :key="`selector-${index}`"
                type="button"
                :aria-label="t.home.hero.show(index + 1)"
                :aria-current="activeIndex === index ? 'true' : undefined"
                class="grid size-[clamp(2.75rem,2.75vw,3.3rem)] place-items-center rounded-full type-small font-medium tabular-nums transition-colors"
                :class="
                  activeIndex === index
                    ? 'bg-white text-ink'
                    : 'text-white/70 hover:bg-white/10 hover:text-white'
                "
                @click="goToSlide(index, index > activeIndex ? 1 : -1)"
              >
                {{ String(index + 1).padStart(2, '0') }}
              </button>
            </div>

            <span class="h-[clamp(2.25rem,3.1vw,3.75rem)] w-0.5 bg-white/45" aria-hidden="true" />

            <div class="flex items-center gap-[clamp(0.5rem,1vw,1.2rem)]">
              <button
                type="button"
                :aria-label="t.home.hero.previous"
                class="grid size-[clamp(2.75rem,2.65vw,3.2rem)] place-items-center rounded-full type-lead text-white transition-colors hover:bg-white hover:text-ink"
                @click="showPreviousSlide"
              >
                <span aria-hidden="true">←</span>
              </button>
              <button
                type="button"
                :aria-label="t.home.hero.next"
                class="grid size-[clamp(2.75rem,2.65vw,3.2rem)] place-items-center rounded-full bg-brand type-lead text-white transition-colors hover:bg-white hover:text-brand"
                @click="showNextSlide"
              >
                <span aria-hidden="true">→</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <p class="sr-only" aria-live="polite">
      {{ t.home.hero.status(activeIndex + 1, props.slides.length) }}
      {{ props.slides[activeIndex]?.title }}
    </p>
  </section>
</template>

<style scoped>
.hero-stage {
  --hero-gap: clamp(1.5rem, 5svh, 3.5rem);
}

/* Entrance of the first slide. In CSS, so the text does not wait for the scripts. */
.hero-entrance [data-hero-reveal] {
  animation: hero-reveal 0.72s cubic-bezier(0.165, 0.84, 0.44, 1) backwards;
}

.hero-entrance [data-hero-reveal]:nth-child(2) {
  animation-delay: 0.07s;
}

.hero-entrance [data-hero-reveal]:nth-child(3) {
  animation-delay: 0.14s;
}

.hero-entrance [data-hero-reveal]:nth-child(4) {
  animation-delay: 0.21s;
}

@keyframes hero-reveal {
  from {
    opacity: 0;
    transform: translateY(24px);
  }
}

.hero-media {
  object-position: var(--hero-position-mobile, center);
}

@media (min-width: 64rem) {
  .hero-media {
    object-position: var(--hero-position-desktop, center);
  }
}
</style>
