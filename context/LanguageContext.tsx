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
import {
  LANGUAGE_COOKIE,
  PENDING_LANGUAGE_COOKIE,
  readSharedCookie,
  writeSharedCookie,
} from "@/lib/domains";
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

/** Saves the choice in this browser and in the cookie the site and app share. */
function remember(language: Language) {
  window.localStorage.setItem(STORAGE_KEY, language);
  writeSharedCookie(LANGUAGE_COOKIE, language);
}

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

  // The cookie shared by the site and the app comes first, so a choice made
  // on either host carries over to the other.
  useEffect(() => {
    const shared = readSharedCookie(LANGUAGE_COOKIE);
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (isLanguage(shared)) setLanguageState(shared);
    else if (isLanguage(stored)) setLanguageState(stored);
  }, []);

  // The account's language wins (it is shared with the mobile app) and becomes
  // this browser's saved choice too. The exception is a language picked on the
  // site since the last visit, where the session can't reach the account: it
  // is newer, so it is saved to the account here.
  useEffect(() => {
    if (!user) return;
    const pending = readSharedCookie(PENDING_LANGUAGE_COOKIE);
    if (isLanguage(pending)) {
      writeSharedCookie(PENDING_LANGUAGE_COOKIE, null);
      if (pending !== user.preferences?.language) {
        remember(pending);
        setLanguageState(pending);
        void Promise.resolve(updateUserPreferences({ language: pending })).catch(() => {});
        return;
      }
    }
    const preferred = user.preferences?.language;
    if (!isLanguage(preferred)) return;
    setLanguageState(preferred);
    remember(preferred);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.preferences?.language, Boolean(user)]);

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
        remember(nextLanguage);
        // Signed out here but signed in to the app (the site can't reach the
        // session): leave the choice for the app to save to the account.
        writeSharedCookie(PENDING_LANGUAGE_COOKIE, user ? null : nextLanguage);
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
