import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { LANG_COOKIE, toLocale, translate, type T } from "./index";

export const getLocale = cache(async () => toLocale((await cookies()).get(LANG_COOKIE)?.value));
export async function getT(): Promise<T> {
  const locale = await getLocale();
  return (text, vars) => translate(locale, text, vars);
}
