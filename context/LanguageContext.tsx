"use client";

import { useUserContext } from "@/context/AuthenticatedContext";
import {
  Language,
  isLanguage,
  languages,
  getActiveLanguage,
  setActiveLanguage,
  translateInContext,
  translateText,
  translateUI,
} from "@/lib/i18n";
import { Loading03Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { toast } from "sonner";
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
  /** t() for words whose translation depends on meaning: tc("Plan", "noun"). */
  tc: (text: string, context: string) => string;
};

const LanguageContext = createContext<LanguageContextValue | null>(null);

const fallbackLanguageContext: LanguageContextValue = {
  get language() {
    return getActiveLanguage();
  },
  setLanguage: () => {},
  t: translateUI,
  tc: (text, context) => translateInContext(getActiveLanguage(), text, context),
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

  // The account's language wins (it is shared with the mobile app) and becomes
  // this browser's saved choice too.
  useEffect(() => {
    const preferred = user?.preferences?.language;
    if (!isLanguage(preferred)) return;
    setLanguageState(preferred);
    window.localStorage.setItem(STORAGE_KEY, preferred);
  }, [user?.preferences?.language]);

  // Storage is written only when a language is chosen or adopted from the
  // account, never from the initial "en" render: writing it here would
  // overwrite the saved choice before it is read back.
  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  // Saves the choice (to the account when signed in, which the mobile app
  // shares), then reloads the page so every screen starts over in it.
  // The language being switched to; a full-screen overlay shows until the reload.
  const [switchingTo, setSwitchingTo] = useState<Language | null>(null);

  const setLanguage = useCallback(
    (nextLanguage: Language) => {
      if (nextLanguage === language || switchingTo) return;
      setSwitchingTo(nextLanguage);
      void (async () => {
        if (user) {
          try {
            await updateUserPreferences({ language: nextLanguage });
          } catch {
            setSwitchingTo(null);
            // The account still holds the old language and would win after a
            // reload, so keep the current one rather than switch halfway.
            toast.error(
              translateText(
                language,
                "Couldn’t change the language. Check your connection and try again."
              )
            );
            return;
          }
        }
        window.localStorage.setItem(STORAGE_KEY, nextLanguage);
        window.location.reload();
      })();
    },
    [language, switchingTo, updateUserPreferences, user]
  );

  const value = useMemo<LanguageContextValue>(
    () => ({
      language,
      setLanguage,
      t: (text) => translateText(language, text),
      tc: (text, context) => translateInContext(language, text, context),
    }),
    [language, setLanguage]
  );

  return (
    <LanguageContext.Provider value={value}>
      {children}
      {switchingTo ? (
        <div
          role='status'
          aria-live='polite'
          className='bg-background/90 fixed inset-0 z-[9999] flex flex-col items-center justify-center gap-3 backdrop-blur-sm'
        >
          <HugeiconsIcon icon={Loading03Icon} className='text-primary size-8 animate-spin' />
          <p className='text-muted-foreground text-sm'>
            {translateText(language, "Switching to {0}…").replace(
              "{0}",
              languages.find(({ code }) => code === switchingTo)?.label ?? switchingTo
            )}
          </p>
        </div>
      ) : null}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  // Outside the provider (portals rendered elsewhere, error boundaries) fall
  // back to the active language instead of crashing the tree.
  return useContext(LanguageContext) ?? fallbackLanguageContext;
}
