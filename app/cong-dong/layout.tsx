import { Suspense } from "react";
import Skeleton from "@/components/Skeleton";

/* Khung chờ đặt ở layout thay cho loading.tsx: chỉ hiện khi mới vào trang. Đổi tab hay sang trang tin khác
   (chỉ đổi ?tin=, ?trang=) thì giữ nguyên nội dung đang xem cho tới khi có nội dung mới, không nháy. */
export default function CommunityLayout({ children }: { children: React.ReactNode }) {
  return <Suspense fallback={<Skeleton path="/cong-dong" />}>{children}</Suspense>;
}
