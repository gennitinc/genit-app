"use client";

import { useLanguage } from "@/context/LanguageContext";
import type { ReactNode } from "react";

/** Renders `text` in the active UI language. Non-string values pass through unchanged. */
export function LocalizedText({ text, context }: { text: ReactNode; context?: string }) {
  const { t, tc } = useLanguage();
  if (typeof text !== "string") return text;
  return context ? tc(text, context) : t(text);
}

/** "5 min read" from the API, in the active UI language. */
export function LocalizedReadTime({ value }: { value?: string }) {
  const { t } = useLanguage();
  if (!value) return null;
  return value.replace(/min read/i, t("min read"));
}
