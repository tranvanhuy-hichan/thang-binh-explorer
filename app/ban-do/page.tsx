import { listOffices } from "@/modules/cam-nang/queries";
import { Suspense } from "react";
import ExplorerClient from "@/modules/ban-do/components/ExplorerClient";
import { listPlaces } from "@/modules/dia-diem/queries";
export const dynamic = "force-dynamic";
export default async function Page() {
  const [all, offices] = await Promise.all([listPlaces(), listOffices()]);
  return (
    <Suspense>
      <ExplorerClient all={all} offices={offices} />
    </Suspense>
  );
}
