import { getTranslationText, isValidCode } from "lingva-scraper";

export async function translate(source: string, target: string, query: string) {
  if (
    typeof source !== "string" ||
    typeof target !== "string" ||
    typeof query !== "string" ||
    !query.trim() ||
    !isValidCode(source) ||
    !isValidCode(target, "target")
  ) {
    throw createError({
      statusCode: 400,
      statusMessage: "Invalid translation",
    });
  }
  if (source === target) return { translation: query };

  const translation = await getTranslationText(source, target, query);
  if (!translation) {
    throw createError({ statusCode: 502, statusMessage: "Empty translation" });
  }
  return { translation };
}
