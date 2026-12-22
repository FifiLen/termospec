import { pageTitleTemplate } from "~~/data/seo";

// A `titleTemplate` in nuxt.config reaches only the server-rendered HTML: after a
// client-side navigation the tab title lost the brand. A plugin runs on both sides.
export default defineNuxtPlugin(() => {
  useHead({ titleTemplate: pageTitleTemplate });
});
