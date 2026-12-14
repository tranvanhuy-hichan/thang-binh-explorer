import Link from "next/link";
export default function NotFound() {
  return (
    <main className="document narrow">
      <h1>Không tìm thấy địa điểm</h1>
      <p className="lead">
        Địa điểm này chưa được đăng hoặc đường dẫn đã thay đổi.
      </p>
      <Link className="btn" href="/">
        Quay lại khám phá
      </Link>
    </main>
  );
}
