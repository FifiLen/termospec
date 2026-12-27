import { readFileSync } from 'node:fs'
import tailwindcss from '@tailwindcss/vite'
import { parse } from 'yaml'
import { cataloguePageSlugs } from './data/catalogue-pages'
import { cataloguePath, localizedRoutes, pathInLocale } from './data/locales'

const studioMode = process.env.NUXT_STUDIO_ENABLED
const enableStudio = studioMode === '1'
const publicRoutes = Object.values(localizedRoutes)
const catalogue = parse(readFileSync(new URL('./content/catalogue.yml', import.meta.url), 'utf8'))
const prerenderedPaths = [
  ...publicRoutes.flatMap(({ pl, en }) => [pl, en]),
  ...cataloguePageSlugs(catalogue)
    .map(slug => cataloguePath('pl', slug))
    .flatMap(path => [path, pathInLocale(path, 'en')]),
]

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  buildDir: '.nuxt',
  // The dev server stores `_payload.json` of prerendered pages in `.nuxt/cache` and never
  // refreshes it, so links between pages would load months-old content and break.
  $development: {
    experimental: { payloadExtraction: false },
  },
  modules: [
    '@nuxt/ui',
    '@nuxt/content',
    '@nuxt/image',
    ...(enableStudio ? ['nuxt-studio'] : []),
  ],
  plugins: enableStudio ? ['~/plugins/studio-preview.client'] : [],
  hooks: {
    // English addresses render the same page components; the language follows the address.
    'pages:extend'(pages) {
      for (const { pl, en } of publicRoutes) {
        // Includes the optional part of `/produkty/:slug?`.
        const polishPages = pages.filter(({ path }) => path.replace(/\/:.*$/, '') === pl)

        if (!polishPages.length) {
          throw new Error(`Brak strony ${pl} dla adresu ${en}`)
        }

        pages.push(...polishPages.map(page => ({ ...page, name: `en-${String(page.name)}`, path: page.path.replace(pl, en) })))
      }
    },
  },
  content: {
    experimental: {
      sqliteConnector: 'native',
    },
  },
  runtimeConfig: {
    studioLogin: {
      email: '',
      passwordHash: '',
      displayName: 'Redaktor Termospec',
    },
    public: {
      studioEnabled: enableStudio,
      // Production origin for canonical, Open Graph, robots.txt and sitemap URLs.
      // Override per environment with NUXT_PUBLIC_SITE_URL.
      siteUrl: 'https://termospec.pl',
    },
  },
  css: ['~/assets/css/main.css'],
  postcss: {
    plugins: {
      '~~/postcss/text-scale.mjs': {},
    },
  },
  devtools: { enabled: true },
  app: {
    head: {
      // Default for pages outside the site shell; `useSiteSeo` sets the language of each page.
      htmlAttrs: { lang: 'pl' },
      // Icons are rendered from the emblem in public/images/brand/termospec-logo.svg.
      link: [
        { rel: 'icon', href: '/favicon.ico', sizes: '48x48' },
        { rel: 'icon', href: '/favicon.svg', type: 'image/svg+xml' },
        { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' },
        { rel: 'manifest', href: '/site.webmanifest' },
      ],
      meta: [
        { name: 'theme-color', content: '#0a1847' },
      ],
    },
  },
  vite: {
    build: {
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (id.includes('/node_modules/tailwind-merge/')) {
              return 'style-runtime'
            }
          },
        },
      },
    },
    optimizeDeps: {
      include: [
        '@vue/devtools-core',
        '@vue/devtools-kit',
        'gsap',
        'lenis',
        'zod/v4',
      ],
    },
    plugins: [
      tailwindcss(),
    ],
  },
  // @ts-ignore Nuxt Studio augments this config only in Studio-enabled builds.
  studio: {
    route: '/_studio',
    i18n: {
      defaultLocale: 'pl',
    },
  },
  image: {
    quality: 80,
    // Tailwind defaults plus `xs` (small phones), `3xl` (full-bleed 1920 px hero)
    // and `4xl` (high-density screens).
    // Vercel image optimization only serves these widths.
    screens: {
      'xs': 480,
      'sm': 640,
      'md': 768,
      'lg': 1024,
      'xl': 1280,
      '2xl': 1536,
      '3xl': 1920,
      '4xl': 2560,
    },
  },
  // Host Grotesk is downloaded at build time and served from /_fonts (no Google Fonts request).
  fonts: {
    families: [{
      name: 'Host Grotesk',
      provider: 'google',
      weights: ['300 800'],
      styles: ['normal'],
      // Polish text needs both subsets; @nuxt/fonts would preload only one of them,
      // so rely on font-display: swap with the generated metric fallbacks instead.
      subsets: ['latin', 'latin-ext'],
    }],
  },
  icon: {
    provider: 'none',
    serverBundle: false,
    clientBundle: {
      scan: true,
      icons: [
        'lucide:accessibility',
        'lucide:chevron-down',
        'lucide:file',
        'lucide:file-json',
        'lucide:hash',
        'lucide:search',
        'lucide:x',
      ],
    },
  },
  nitro: {
    handlers: enableStudio
      ? [{
          route: '/api/studio/login',
          method: 'post',
          handler: './server/studio/login.post.ts',
        }]
      : [],
    prerender: {
      routes: ['/robots.txt', '/sitemap.xml'],
      ignore: [/^\/__nuxt_content\//],
    },
  },
  routeRules: {
    ...Object.fromEntries(
      prerenderedPaths.map(path => [path, { prerender: true }]),
    ),
    '/o-nas': { redirect: { to: '/o-firmie', statusCode: 301 } },
    '/kontakt': { redirect: { to: '/#kontakt', statusCode: 301 } },
    // Addresses from the menu of the old website.
    '/glowna': { redirect: { to: '/', statusCode: 301 } },
    '/o-firmie-3': { redirect: { to: '/o-firmie', statusCode: 301 } },
    '/dotacje-2': { redirect: { to: '/dofinansowania', statusCode: 301 } },
    '/contact-us': { redirect: { to: '/#kontakt', statusCode: 301 } },
    // Old-site certificates page. Temporary (302) until a certificates page exists.
    '/certyfikaty-2': { redirect: { to: '/koncesja', statusCode: 302 } },
    '/studio-login': {
      headers: {
        'cache-control': 'no-store',
        'x-robots-tag': 'noindex, nofollow',
      },
    },
  },
  compatibilityDate: '2024-04-03',
})
