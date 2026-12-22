import { localeOfPath, localizedLinks } from "~~/data/locales";
import { en } from "~~/data/messages/en";
import { pl } from "~~/data/messages/pl";

export const siteMessages = { pl, en };

// Language of the open page, read from its address, with the interface texts and the
// internal links of that language. The switcher reloads the page, so the language does
// not change while the app is running.
export const useSiteLocale = () => {
  const route = useRoute();
  const locale = computed(() => localeOfPath(route.path));
  const t = computed(() => siteMessages[locale.value]);
  const links = computed(() => localizedLinks[locale.value]);

  // Polish keeps one-letter words with the next word; English text stays as written.
  const typeset = <T>(value: T): T => {
    return locale.value === "pl" ? withPolishTypography(value) : value;
  };

  return { locale, t, links, typeset };
};
