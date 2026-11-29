import { z } from "zod/v4";

interface KoncesjaEditorOptions {
  label: string;
  description?: string;
  input?: "textarea";
}

const koncesjaField = <T extends z.ZodType>(
  schema: T,
  options: KoncesjaEditorOptions,
) => {
  const definition = schema.def as typeof schema.def & {
    $content?: { editor?: KoncesjaEditorOptions };
  };

  definition.$content = {
    ...definition.$content,
    editor: {
      ...definition.$content?.editor,
      ...options,
    },
  };

  return schema;
};

const documentSchema = z.object({
  label: koncesjaField(z.string().trim().min(1, "Podaj nazwę dokumentu"), {
    label: "Nazwa dokumentu",
    description: "Tekst odnośnika widoczny na stronie.",
  }),
  href: koncesjaField(
    z.string().trim().regex(/^\/documents\/.+\.pdf$/i, "Podaj ścieżkę do pliku PDF, np. /documents/koncesja/plik.pdf"),
    {
      label: "Plik PDF",
      description: "Ścieżka do pliku w katalogu public/documents, np. /documents/koncesja/plik.pdf.",
    },
  ),
});

export const koncesjaSchema = z.object({
  title: koncesjaField(z.string().trim().min(1, "Podaj nagłówek strony"), {
    label: "Nagłówek strony",
  }),
  paragraphs: koncesjaField(z.array(z.string().trim().min(1, "Usuń pusty akapit")).min(1, "Dodaj co najmniej jeden akapit"), {
    label: "Treść",
    description: "Akapity informacji o koncesji.",
  }),
  documentsTitle: koncesjaField(z.string().trim().min(1, "Podaj nagłówek listy dokumentów"), {
    label: "Nagłówek listy dokumentów",
  }),
  documents: koncesjaField(z.array(documentSchema).default([]), {
    label: "Dokumenty do pobrania",
    description: "Pliki PDF wyświetlane pod treścią, w podanej kolejności.",
  }),
});

export type KoncesjaData = z.output<typeof koncesjaSchema>;
