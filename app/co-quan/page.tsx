import { mediaUrl } from "@/lib/media";
import { listOffices } from "@/lib/guides";
import PageHero from "@/components/PageHero";
import Directory from "./directory";
export const metadata = {
  title: "Tra cứu cơ quan xã · Thăng Bình Quê Tôi",
  description:
    "Tìm địa chỉ, số điện thoại và đầu mối hành chính theo tên xã cũ hoặc mới ở Thăng Bình.",
};
export const dynamic = "force-dynamic";
export default async function Offices() {
  return (
    <main className="travel-shell subpage civic">
      <PageHero kicker="Dành cho người dân" title="Tra cứu cơ quan" lead="Tìm theo việc cần làm, số điện thoại hoặc tên xã trước và sau sáp nhập." image={mediaUrl("/images/song-truong-giang.webp")} position="center 40%" />
      <Directory offices={await listOffices()} />
    </main>
  );
}
