import type Lenis from 'lenis'
import { isNavigationFailure, NavigationFailureType } from 'vue-router'
import 'lenis/dist/lenis.css'
import { accessibilityPreferencesEvent } from '~/composables/useAccessibilityPreferences'

export default defineNuxtPlugin((nuxtApp) => {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
  let lenis: Lenis | null = null
  let lenisLoad: Promise<typeof import('lenis')> | null = null
  let disposed = false

  const stopLenis = () => {
    lenis?.destroy()
    lenis = null
  }

  const shouldReduceMotion = () => {
    return reducedMotion.matches
      || document.documentElement.dataset.accessibilityMotion === 'reduced'
  }

  const startLenis = async () => {
    if (lenis || shouldReduceMotion() || disposed) {
      return
    }

    const { default: LenisConstructor } = await (lenisLoad ??= import('lenis'))

    if (lenis || shouldReduceMotion() || disposed) {
      return
    }

    lenis = new LenisConstructor({
      autoRaf: true,
      smoothWheel: true,
      syncTouch: false,
      lerp: 0.105,
      wheelMultiplier: 0.92,
      touchMultiplier: 1,
      // The room for the header comes from `scroll-mt-*` of the target.
      anchors: {
        lerp: 0.12,
      },
      stopInertiaOnNavigate: true,
    })
  }

  const syncMotionPreference = () => {
    if (shouldReduceMotion()) {
      stopLenis()
      return
    }

    void startLenis()
  }

  void startLenis()

  reducedMotion.addEventListener('change', syncMotionPreference)
  window.addEventListener(accessibilityPreferencesEvent, syncMotionPreference)

  nuxtApp.hook('page:finish', () => {
    window.requestAnimationFrame(() => {
      lenis?.resize()
    })
  })

  // A link to the page that is already open (e.g. the logo on the homepage) changes no
  // route, so the router leaves the scroll position alone. Go back to the top instead.
  const removeSamePageHook = useRouter().afterEach((to, _from, failure) => {
    if (to.hash || !isNavigationFailure(failure, NavigationFailureType.duplicated)) {
      return
    }

    if (lenis) {
      lenis.scrollTo(0)
      return
    }

    window.scrollTo({ top: 0, behavior: 'instant' })
  })

  if (import.meta.hot) {
    import.meta.hot.dispose(() => {
      disposed = true
      reducedMotion.removeEventListener('change', syncMotionPreference)
      window.removeEventListener(accessibilityPreferencesEvent, syncMotionPreference)
      removeSamePageHook()
      stopLenis()
    })
  }
})
