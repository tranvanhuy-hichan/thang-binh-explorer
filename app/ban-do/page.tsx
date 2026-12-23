import { listOffices } from "@/lib/guides";
import Crumbs from "@/components/Crumbs";
import { Suspense } from "react";
import ExplorerClient from "@/components/ExplorerClient";
import { listPlaces } from "@/lib/places";
export const dynamic = "force-dynamic";
export default async function Page() {
  const [all, offices] = await Promise.all([listPlaces(), listOffices()]);
  return (
    <>
    <Crumbs path="/ban-do" />
    <Suspense>
      <ExplorerClient all={all} offices={offices} />
    </Suspense>
    </>
  );
}
