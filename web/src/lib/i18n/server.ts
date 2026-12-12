import { cookies } from "next/headers";
import type { Language } from "@/types/cms";
import { DEFAULT_LANGUAGE, LANGUAGE_COOKIE_NAME } from "./dictionary";

export async function getServerLanguage(): Promise<Language> {
  const cookieStore = await cookies();
  const value = cookieStore.get(LANGUAGE_COOKIE_NAME)?.value;
  if (value === "en" || value === "ml") {
    return value;
  }
  return DEFAULT_LANGUAGE;
}
