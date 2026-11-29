"use client";

import { useUserContext } from "@/context/AuthenticatedContext";
import {
  Language,
  isLanguage,
  getActiveLanguage,
  setActiveLanguage,
  translateText,
  translateUI,
} from "@/lib/i18n";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

const STORAGE_KEY = "genit-language";

type LanguageContextValue = {
  language: Language;
  setLanguage: (language: Language) => void;
  t: (text: string) => string;
};

const LanguageContext = createContext<LanguageContextValue | null>(null);

const fallbackLanguageContext: LanguageContextValue = {
  get language() {
    return getActiveLanguage();
  },
  setLanguage: () => {},
  t: translateUI,
};

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const { user, updateUserPreferences } = useUserContext();
  const [language, setLanguageState] = useState<Language>("en");
  // Keep the non-hook translator in step during render so children see it.
  setActiveLanguage(language);

  useEffect(() => {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (isLanguage(stored)) setLanguageState(stored);
  }, []);

  useEffect(() => {
    const preferred = user?.preferences?.language;
    if (isLanguage(preferred)) setLanguageState(preferred);
  }, [user?.preferences?.language]);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, language);
    document.documentElement.lang = language;
  }, [language]);

  const setLanguage = useCallback(
    (nextLanguage: Language) => {
      setLanguageState(nextLanguage);
      if (user) {
        void updateUserPreferences({ language: nextLanguage }).catch(() => {
          // Local persistence keeps the preference usable while offline.
        });
      }
    },
    [updateUserPreferences, user]
  );

  const value = useMemo<LanguageContextValue>(
    () => ({
      language,
      setLanguage,
      t: (text) => translateText(language, text),
    }),
    [language, setLanguage]
  );

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  // Outside the provider (portals rendered elsewhere, error boundaries) fall
  // back to the active language instead of crashing the tree.
  return useContext(LanguageContext) ?? fallbackLanguageContext;
}
