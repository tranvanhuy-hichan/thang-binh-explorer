"use client";
import { createContext, useCallback, useContext } from "react";
import { translate, type Locale, type T } from "./index";

const Ctx = createContext<Locale>("vi");
export function LocaleProvider({ locale, children }: { locale: Locale; children: React.ReactNode }) {
  return <Ctx.Provider value={locale}>{children}</Ctx.Provider>;
}
export const useLocale = () => useContext(Ctx);
export function useT(): T {
  const locale = useContext(Ctx);
  return useCallback((text, vars) => translate(locale, text, vars), [locale]);
}
