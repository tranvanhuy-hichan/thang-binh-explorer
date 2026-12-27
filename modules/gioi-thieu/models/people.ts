// Danh nhân. Dữ liệu nằm trong DB (content, type = person).
export type Source = { title: string; url?: string };

export type Person = {
  slug: string;
  name: string;
  years: string;
  role: string;
  summary: string;
  bio: { heading?: string; text: string }[];
  photo?: string;
  photoCredit?: string;
  note?: string;
  gallery?: { src: string; caption: string }[];
  sources?: Source[];
};

/** Người còn sống được ghi năm dạng "Sinh 1955" (bản tiếng Anh: "Born 1955"). */
export function isLiving(person: Person) {
  return /^\s*(sinh|born)\b/i.test(person.years);
}

/** Năm đầu tiên ghi trong ô năm, dùng để xếp theo thời gian. */
export function firstYear(person: Person) {
  return Number(person.years.match(/\d{4}/)?.[0] ?? 0);
}

export function initials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .map((w) => Array.from(w)[0])
    .slice(0, 3)
    .join("")
    .toUpperCase();
}
