"use client";
export default function PageError({ reset }: { reset: () => void }) {
  return (
    <main className="document narrow">
      <h1>Chưa tải được dữ liệu</h1>
      <p className="lead">
        Kết nối hiện bị gián đoạn. Bạn có thể thử tải lại trang.
      </p>
      <button className="btn" onClick={reset}>
        Tải lại
      </button>
    </main>
  );
}
