import { listOffices } from "@/lib/guides";
import Directory from "./directory";
export const metadata = {
  title: "Tra cứu cơ quan xã · Thăng Bình Explorer",
  description:
    "Tìm địa chỉ, số điện thoại và đầu mối hành chính theo tên xã cũ hoặc mới ở Thăng Bình.",
};
export const dynamic = "force-dynamic";
export default async function Offices() {
  return (
    <main className="travel-shell subpage civic">
      <div className="kicker">
        <span /> DÀNH CHO NGƯỜI DÂN
      </div>
      <h1>Tra cứu cơ quan</h1>
      <p className="lead">
        Tìm theo việc cần làm, số điện thoại hoặc tên xã trước và sau sáp nhập.
      </p>
      <Directory offices={await listOffices()} />
    </main>
  );
}
