"use client";

import { useLanguage } from "@/context/LanguageContext";
import type { ReactNode } from "react";

/** Renders `text` in the active UI language. Non-string values pass through unchanged. */
export function LocalizedText({ text }: { text: ReactNode }) {
  const { t } = useLanguage();
  return typeof text === "string" ? t(text) : text;
}
