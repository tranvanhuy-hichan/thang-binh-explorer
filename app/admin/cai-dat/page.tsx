import Link from "next/link";
import { Building2, ChevronRight, Clock, Hash, Images, Landmark, Map, PanelTop, Tags, TextQuote } from "lucide-react";
import { settings } from "@/modules/quan-tri/views/menu";
import { requireAdmin } from "@/modules/quan-tri/auth/require";

export const dynamic = "force-dynamic";
const ICONS = {
  map: Map,
  office: Building2,
  tags: Tags,
  banner: PanelTop,
  text: TextQuote,
  images: Images,
  hash: Hash,
  clock: Clock,
  landmark: Landmark,
};

export default async function Page() {
  await requireAdmin();
  return (
    <main className="document ad">
      <h1>Cài đặt hệ thống</h1>
      <div className="st">
        {settings.map(([title, items]) => (
          <section key={title}>
            <h2>{title}</h2>
            {items.map(([slug, label, icon]) => {
              const Icon = ICONS[icon];
              return (
                <Link key={slug} href={"/admin/" + slug}>
                  <Icon size={18} aria-hidden="true" />
                  <span>{label}</span>
                  <ChevronRight size={16} aria-hidden="true" />
                </Link>
              );
            })}
          </section>
        ))}
      </div>
    </main>
  );
}
