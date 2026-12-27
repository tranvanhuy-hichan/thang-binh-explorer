import Crumbs from "@/shared/ui/Crumbs";
import { notFound } from "next/navigation";
import { findResource } from "@/modules/quan-tri/models/resources";
import { load } from "@/modules/quan-tri/models/resource.model";
import { requireAdmin } from "@/modules/quan-tri/auth/require";
import ResourceForm from "@/modules/quan-tri/views/resource-form";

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
      <Crumbs home={null} items={[{ label: r.label, href: `/admin/${r.slug}` }, { label: `Thêm ${r.singular}` }]} />
      <h1>Thêm {r.singular}</h1>
      <ResourceForm slug={r.slug} id="" sections={r.sections} data={data} en={{}} singular={r.singular} />
    </main>
  );
}
