// Sáu xã và các xã cũ đã sáp nhập. Dữ liệu nằm trong DB (content, type = commune).
import { normalize } from "@/shared/lib/geo";

export type Commune = {
  name: string;
  area: string;
  pop: number;
  old: string;
  image: string;
  tagline: string;
  intro: string;
};

const oldList = (c?: Commune) =>
  c?.old
    ? c.old
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
    : [];

/** Danh sách xã cũ đã sáp nhập vào một xã mới. */
export const oldCommunesOf = (communes: Commune[], name: string) => oldList(communes.find((c) => c.name === name));

export function findCommune(communes: Commune[], value: string) {
  const name = normalize(value).replace(/^(?:xa|thi tran) /, "");
  // "Bình Định Bắc/Nam" là tên trước sáp nhập của Bình Định.
  const wanted = name === "binh dinh bac" || name === "binh dinh nam" ? "binh dinh" : name;
  return communes.find((c) => [c.name, ...oldList(c)].some((label) => normalize(label) === wanted));
}
