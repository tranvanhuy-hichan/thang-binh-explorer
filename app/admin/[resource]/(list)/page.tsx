import Link from "next/link";
import { notFound } from "next/navigation";
import { Plus } from "lucide-react";
import { fieldsOf, findResource } from "@/modules/quan-tri/models/resources";
import { load } from "@/modules/quan-tri/models/resource.model";
import { requireAdmin } from "@/modules/quan-tri/auth/require";
import ResourceList, { type Item } from "@/modules/quan-tri/views/resource-list";

export const dynamic = "force-dynamic";
const PUBLIC: Record<string, string> = {
  "dia-diem": "/dia-diem/",
  "le-hoi": "/le-hoi/",
  "cam-nang": "/cam-nang/",
  "lich-trinh": "/lich-trinh/",
  "danh-nhan": "/gioi-thieu/",
};

export default async function Page({
  params,
  searchParams,
}: {
  params: Promise<{ resource: string }>;
  searchParams: Promise<{ da?: string }>;
}) {
  await requireAdmin();
  const { resource } = await params;
  const r = await findResource(resource);
  if (!r) notFound();
  const translated = fieldsOf(r).filter((f) => f.en);
  const items: Item[] = (await load(r)).map(({ id, data, en }) => {
    const status = typeof data.status === "string" ? data.status : undefined;
    const slug = String(data.slug ?? id);
    return {
      id,
      title: r.title(data) || "(chưa đặt tên)",
      sub: r.sub?.(data) ?? "",
      image: r.image?.(data),
      status,
      group: r.group?.of(data),
      href:
        PUBLIC[r.slug] && (!status || status === "approved") ? PUBLIC[r.slug] + encodeURIComponent(slug) : undefined,
      missingEn: translated.some((f) => {
        const v = data[f.name];
        return typeof v === "string" && v.trim() !== "" && !en[f.name];
      }),
    };
  });
  return (
    <main className="document ad">
      <header className="al-head">
        <h1>{r.label}</h1>
        {!r.noCreate && (
          <Link className="btn" href={`/admin/${r.slug}/moi`}>
            <Plus size={16} />
            <span>
              Thêm<span className="al-sing"> {r.singular}</span>
            </span>
          </Link>
        )}
      </header>
      {(await searchParams).da === "luu" && (
        <p className="al-ok" role="status">
          Đã lưu.
        </p>
      )}
      <ResourceList
        slug={r.slug}
        canCreate={!r.noCreate}
        items={items}
        groupAll={r.group?.all}
        filterStatus={r.store.kind === "places" || r.store.kind === "festivals" || r.store.kind === "producers"}
      />
    </main>
  );
}
