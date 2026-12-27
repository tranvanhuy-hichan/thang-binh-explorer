import { countPending } from "@/modules/quan-tri/queries";
import { Suspense } from "react";
import { isAdmin } from "@/modules/quan-tri/auth";
import { connected } from "@/shared/db/config";
import Sidebar, { type Counts } from "@/modules/quan-tri/components/sidebar";
import "./admin.css";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  let counts: Counts = { places: 0, reports: 0, notes: 0, board: 0, suggestions: 0, producers: 0 };
  if (connected && (await isAdmin())) {
    counts = await countPending();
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
