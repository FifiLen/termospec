import { queryCollection } from "@nuxt/content/server";

export default defineEventHandler(async (event) => {
  const record = await queryCollection(event, contentLocale(event) === "en" ? "koncesjaEn" : "koncesja").first();

  if (!record) {
    throw createError({ statusCode: 404, statusMessage: "Brak treści strony Koncesja" });
  }

  return {
    id: record.id,
    title: record.title,
    paragraphs: record.paragraphs,
    documentsTitle: record.documentsTitle,
    documents: record.documents,
  };
});
