import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { findResource } from "@/lib/admin/resources";
import { load } from "@/lib/admin/store";
import { requireAdmin } from "../../require";
import ResourceForm from "../../resource-form";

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
      <Link className="back" href={`/admin/${r.slug}`}><ChevronLeft size={15} /> {r.label}</Link>
      <h1>{name}</h1>
      <ResourceForm key={record.id} slug={r.slug} id={record.id} sections={sections} data={record.data} en={record.en}
        singular={r.singular} name={name} canDelete={!r.noDelete} />
    </main>
  );
}
