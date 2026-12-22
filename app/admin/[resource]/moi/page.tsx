import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { findResource } from "@/lib/admin/resources";
import { load } from "@/lib/admin/store";
import { requireAdmin } from "../../require";
import ResourceForm from "../../resource-form";

export const dynamic = "force-dynamic";

export default async function Page({ params }: { params: Promise<{ resource: string }> }) {
  await requireAdmin();
  const r = await findResource((await params).resource);
  if (!r || r.noCreate) notFound();
  const hasPosition = r.sections.some((s) => s.fields.some((f) => f.name === "position"));
  const data = {
    ...(hasPosition ? { position: (await load(r)).length } : {}),
    ...(r.slug === "le-hoi" ? { event_days: 1, event_every: 1 } : {}),
  };
  return (
    <main className="document ad">
      <Link className="back" href={`/admin/${r.slug}`}><ChevronLeft size={15} /> {r.label}</Link>
      <h1>Thêm {r.singular}</h1>
      <ResourceForm slug={r.slug} id="" sections={r.sections} data={data} en={{}} singular={r.singular} />
    </main>
  );
}
