import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/admin";
import { connected } from "@/lib/config";
import { sql, iso, toPlace } from "@/lib/db";
import Dashboard from "./dashboard";
export const dynamic = "force-dynamic";
export default async function Admin() {
  if (!connected || !(await isAdmin())) redirect("/login?next=/admin");
  const [places, reports, notes, offices] = await Promise.all([
    sql("select * from thangbinh.places order by created_at desc, id limit 5000"),
    sql("select * from thangbinh.reports order by created_at desc, id limit 5000"),
    sql("select * from thangbinh.community_notes order by created_at desc, id limit 5000"),
    sql("select key,data from thangbinh.offices order by position,key"),
  ]);
  return (
    <Dashboard
      places={places.rows.map((p) => toPlace(p))}
      reports={reports.rows.map((r) => ({ ...r, created_at: iso(r.created_at)! }))}
      notes={notes.rows.map((n) => ({ ...n, created_at: iso(n.created_at)! }))}
      offices={offices.rows.map((o) => ({ ...o.data, key: o.key }))}
    />
  );
}
