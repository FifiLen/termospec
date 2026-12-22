<script setup lang="ts">
import { en_gb, pl } from '@nuxt/ui/locale'

const { locale } = useSiteLocale()
const uiLocale = computed(() => locale.value === 'en' ? en_gb : pl)

provide(Symbol.for('nuxt-ui.locale-context'), uiLocale)
</script>

<template>
  <slot />
</template>
