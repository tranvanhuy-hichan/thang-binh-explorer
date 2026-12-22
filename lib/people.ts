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

export function initials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .map((w) => Array.from(w)[0])
    .slice(0, 3)
    .join("")
    .toUpperCase();
}
