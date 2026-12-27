import { createHash } from "node:crypto";
import Crumbs from "@/shared/ui/Crumbs";
import { notFound } from "next/navigation";
import { findResource } from "@/modules/quan-tri/models/resources";
import { load } from "@/modules/quan-tri/models/resource.model";
import { requireAdmin } from "@/modules/quan-tri/auth/require";
import ResourceForm from "@/modules/quan-tri/views/resource-form";

/** Dữ liệu đổi (duyệt nhanh, máy khác sửa) thì dựng lại biểu mẫu, tránh lưu đè bằng bản cũ đang được giữ trong bộ nhớ. */
const version = (v: unknown) => createHash("sha1").update(JSON.stringify(v)).digest("base64url");

export const dynamic = "force-dynamic";
const decode = (v: string) => {
  try {
    return decodeURIComponent(v);
  } catch {
    return v;
  }
};

export default async function Page({ params }: { params: Promise<{ resource: string; id: string }> }) {
  await requireAdmin();
  const { resource, id: raw } = await params;
  const r = await findResource(resource);
  if (!r) notFound();
  const record = (await load(r, decode(raw)))[0];
  if (!record) notFound();
  const name = r.title(record.data) || "(chưa đặt tên)";
  const hidden = r.hide?.(record.id) ?? [];
  const sections = r.sections.map((x) => ({ ...x, fields: x.fields.filter((f) => !hidden.includes(f.name)) }));
  return (
    <main className="document ad">
      <Crumbs home={null} items={[{ label: r.label, href: `/admin/${r.slug}` }, { label: name }]} />
      <h1>{name}</h1>
      <ResourceForm
        key={record.id + version([record.data, record.en])}
        slug={r.slug}
        id={record.id}
        sections={sections}
        data={record.data}
        en={record.en}
        singular={r.singular}
        name={name}
        canDelete={!r.noDelete}
      />
    </main>
  );
}
