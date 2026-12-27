import { Suspense } from "react";
import Skeleton from "@/components/Skeleton";

/* Như trang cộng đồng: khung chờ chỉ hiện khi mới vào trang, đổi lọc hay sang trang thì không nháy. */
export default function MarketLayout({ children }: { children: React.ReactNode }) {
  return <Suspense fallback={<Skeleton path="/cho-que" />}>{children}</Suspense>;
}
