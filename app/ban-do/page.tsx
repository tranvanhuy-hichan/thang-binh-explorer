import { listOffices } from "@/modules/cam-nang/models/guide.model";
import { Suspense } from "react";
import ExplorerClient from "@/modules/ban-do/views/ExplorerClient";
import { listPlaces } from "@/modules/dia-diem/models/place.model";
export const dynamic = "force-dynamic";
export default async function Page() {
  const [all, offices] = await Promise.all([listPlaces(), listOffices()]);
  return (
    <Suspense>
      <ExplorerClient all={all} offices={offices} />
    </Suspense>
  );
}
