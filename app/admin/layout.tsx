import { Suspense } from "react";
import { isAdmin } from "@/modules/quan-tri/auth/auth";
import { connected } from "@/shared/db/config";
import { sql } from "@/shared/db/db";
import Sidebar, { type Counts } from "@/modules/quan-tri/views/sidebar";
import "./admin.css";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  let counts: Counts = { places: 0, reports: 0, notes: 0, board: 0, suggestions: 0, producers: 0 };
  if (connected && (await isAdmin())) {
    const r = await sql<Counts>(
      `select (select count(*) from thangbinh.places where status='pending')::int as places,
        (select count(*) from thangbinh.reports where status='open')::int as reports,
        (select count(*) from thangbinh.place_suggestions where status='pending')::int as suggestions,
        (select count(*) from thangbinh.community_notes where status='pending')::int as notes,
        (select count(*) from thangbinh.board_posts where status='pending' and kind in ('ride','lost','flood') and expires_at>now())::int as board,
        (select count(*) from thangbinh.producers where status='pending')::int as producers`,
    );
    counts = r.rows[0];
  }
  return (
    <div className="adm-shell">
      <Suspense>
        <Sidebar counts={counts} />
      </Suspense>
      <div className="adm-content">{children}</div>
    </div>
  );
}
