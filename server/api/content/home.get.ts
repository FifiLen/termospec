import { queryCollection } from "@nuxt/content/server";

export default defineEventHandler((event) => {
  return queryCollection(event, contentLocale(event) === "en" ? "homeEn" : "home").first();
});
