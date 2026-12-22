import type { Office } from "./guides";
import { normalize } from "./geo";
/** Loại cơ quan, lấy từ DB (content, type = service). */
export type Service = { code: string; title: string; about: string };

export function officeSearch(o: Office) {
  return (
    "https://www.google.com/maps/search/?api=1&query=" +
    encodeURIComponent(
      [o.title + " xã " + o.name, o.address, "Đà Nẵng"]
        .filter(Boolean)
        .join(", "),
    )
  );
}
const clean = (s: string) => normalize(s).replace(/[.\s()-]+/g, "");
export function filterOffices(
  offices: Office[],
  q: string,
  area: string,
  type = "",
) {
  return offices.filter((o) => {
    const text = normalize(
      [
        o.title,
        "xã",
        o.name,
        o.old,
        o.code,
        o.address,
        o.about,
        o.phone,
        o.code === "BCHQS" ? "bch qs ban chqs nvqs" : "",
        o.name === "Đồng Dương" ? "Bình Định Bắc Bình Định Nam" : "",
      ].join(" "),
    );
    const term = normalize(q)
      .replace(/\bcong an\b/g, "ca")
      .replace(/\bquan su\b/g, "bchqs")
      .replace(/\bdang uy\b/g, "du");
    const words = term.split(/\s+/).filter((w) => w && w !== "xa");
    return (
      (!area || o.name === area) &&
      (!type || o.code === type) &&
      ((/^[0-9]+$/.test(clean(term)) && (o.phone ?? "").includes(clean(term))) ||
        words.every((word) =>
          text.split(/[^a-z0-9]+/).some((token) => token === word),
        ))
    );
  });
}
