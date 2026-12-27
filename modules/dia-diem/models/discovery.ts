import { findCommune, type Commune } from "@/shared/content/communes";
import type { Service } from "@/modules/cam-nang/models/offices";
import { categories } from "./categories";
import { normalize } from "@/shared/lib/geo";
import type { Place } from "@/shared/types/database";
import type { Summary } from "@/modules/cam-nang/models/guide.model";

const filterKeys = ["q", "xa", "cat", "view", "sort", "service", "tab"] as const;
type FilterKey = (typeof filterKeys)[number];
type Query = Pick<URLSearchParams, "get">;

type Ref = { communes: Commune[] };

export function discoveryFilters(params: Query, { communes }: Ref) {
  const query = params.get("q") || "";
  const rawArea = params.get("xa") || "";
  const area = findCommune(communes, rawArea)?.name || rawArea;
  const category = params.get("cat") || "";
  const onlySaved = params.get("view") === "saved";
  const officeMode = category === "offices" && !onlySaved;
  return {
    query,
    area,
    cat: officeMode || Object.hasOwn(categories, category) ? category : "",
    onlySaved,
    officeMode,
    sort: params.get("sort") === "az" ? "az" : "",
    service: params.get("service") || "",
    suggestedCommune: findCommune(communes, query),
  };
}

export function discoveryHref(path: string, params: Query, changes: Partial<Record<FilterKey, string>> = {}) {
  const next = new URLSearchParams();
  for (const key of filterKeys) {
    const value = changes[key] ?? params.get(key);
    if (value) next.set(key, value);
  }
  return next.size ? `${path}?${next}` : path;
}

export function updateDiscovery(changes: Partial<Record<FilterKey, string>>) {
  const { pathname, searchParams, hash } = new URL(window.location.href);
  const href = discoveryHref(pathname, searchParams, changes) + hash;
  if (href !== pathname + window.location.search + hash) {
    window.history.replaceState(null, "", href);
  }
}

export function officeDirectoryHref(services: Service[], area: string, query = "", service = "") {
  const params = new URLSearchParams({ tab: "co-quan" });
  if (area) params.set("xa", area);
  if (query) params.set("q", query);
  if (services.some(({ code }) => code === service)) params.set("service", service);
  return `/tien-ich?${params}`;
}

export function filterDiscovery(
  places: Place[],
  summaries: Summary[],
  saved: string[],
  { query, area, onlySaved, suggestedCommune }: ReturnType<typeof discoveryFilters>,
  { communes }: Ref,
) {
  const term = normalize(query);
  const matches = (commune: string, fields: (string | null)[]) => {
    const name = findCommune(communes, commune)?.name || commune;
    return (!area || name === area) && (name === suggestedCommune?.name || normalize(fields.join(" ")).includes(term));
  };
  return {
    places: places.filter(
      (p) =>
        (!onlySaved || saved.includes(p.id)) &&
        matches(p.commune_new, [p.name, p.short_description, p.commune_old, p.commune_new, p.address_new]),
    ),
    stories: onlySaved ? [] : summaries.filter((g) => matches(g.area, [g.name, g.old, g.area, g.intro])),
  };
}
