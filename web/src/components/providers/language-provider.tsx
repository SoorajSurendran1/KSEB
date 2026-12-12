"use client";

import React, { createContext, useContext, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import type { Language } from "@/types/cms";
import {
  DEFAULT_LANGUAGE,
  LANGUAGE_COOKIE_NAME,
  getDictionary,
} from "@/lib/i18n/dictionary";

interface LanguageContextValue {
  lang: Language;
  setLanguage: (next: Language) => void;
  toggleLanguage: () => void;
  isPending: boolean;
  t: ReturnType<typeof getDictionary>;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({
  initialLang = DEFAULT_LANGUAGE,
  children,
}: {
  initialLang?: Language;
  children: React.ReactNode;
}) {
  const [lang, setLang] = useState<Language>(initialLang);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const setLanguage = (next: Language) => {
    setLang(next);
    document.cookie = `${LANGUAGE_COOKIE_NAME}=${next}; path=/; max-age=31536000; SameSite=Lax`;
    try {
      localStorage.setItem(LANGUAGE_COOKIE_NAME, next);
    } catch {
      // Ignore storage restriction errors
    }
    document.documentElement.lang = next;
    startTransition(() => {
      router.refresh();
    });
  };

  const toggleLanguage = () => {
    setLanguage(lang === "ml" ? "en" : "ml");
  };

  const t = getDictionary(lang);

  return (
    <LanguageContext.Provider
      value={{ lang, setLanguage, toggleLanguage, isPending, t }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error("useLanguage must be used within LanguageProvider");
  }
  return ctx;
}
