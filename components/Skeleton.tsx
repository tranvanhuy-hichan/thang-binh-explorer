"use client";
import { useT } from "@/lib/i18n/client";
/** Các khung xương tải trang (Skeleton Loading) đồng bộ bố cục, chuyển động mượt bằng GPU. */

export function HomeSkeleton() {
  const t = useT();
  
  return (
    <main aria-busy="true" aria-label={t("Đang tải trang chủ")}>
      <div className="sk-box sk-hero" />
      <div className="sk-shell">
        <div className="sk-box" style={{ height: 78, borderRadius: 18 }} />
        <div className="sk-row">
          {[110, 96, 124, 108, 92].map((w, i) => (
            <div
              key={i}
              className="sk-box sk-pill"
              style={{ width: w, height: 38 }}
            />
          ))}
        </div>
        <div className="sk-box" style={{ width: 240, height: 30 }} />
        <div className="sk-grid">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="sk-card">
              <div className="sk-box sk-card-img" />
              <div className="sk-box" style={{ width: "42%", height: 14 }} />
              <div className="sk-box" style={{ width: "85%", height: 20 }} />
              <div className="sk-box" style={{ width: "68%", height: 14 }} />
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}

export function GridSkeleton({ cards = 8 }: { cards?: number }) {
  const t = useT();
  
  return (
    <main aria-busy="true" aria-label={t("Đang tải danh sách")}>
      <div className="sk-shell">
        <div className="sk-box" style={{ width: 120, height: 16 }} />
        <div className="sk-box" style={{ width: "min(420px, 85%)", height: 38 }} />
        <div className="sk-box" style={{ width: "min(560px, 95%)", height: 18 }} />
        <div className="sk-row">
          {[96, 114, 102, 128, 88].map((w, i) => (
            <div
              key={i}
              className="sk-box sk-pill"
              style={{ width: w, height: 36 }}
            />
          ))}
        </div>
        <div className="sk-grid">
          {Array.from({ length: cards }).map((_, i) => (
            <div key={i} className="sk-card">
              <div className="sk-box sk-card-img" />
              <div className="sk-box" style={{ width: "38%", height: 14 }} />
              <div className="sk-box" style={{ width: "82%", height: 20 }} />
              <div className="sk-box" style={{ width: "65%", height: 14 }} />
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}

export function DetailSkeleton() {
  const t = useT();
  
  return (
    <main aria-busy="true" aria-label={t("Đang tải chi tiết")}>
      <div className="sk-shell">
        <div className="sk-box" style={{ width: 180, height: 16 }} />
        <div
          className="sk-box"
          style={{ width: "100%", height: "clamp(240px, 38vh, 420px)", borderRadius: 18 }}
        />
        <div className="sk-detail">
          <div className="sk-card" style={{ gap: 16 }}>
            <div className="sk-box" style={{ width: 130, height: 24, borderRadius: 100 }} />
            <div className="sk-box" style={{ width: "78%", height: 36 }} />
            <div className="sk-box" style={{ width: "55%", height: 18 }} />
            <div className="sk-box" style={{ width: "100%", height: 14 }} />
            <div className="sk-box" style={{ width: "96%", height: 14 }} />
            <div className="sk-box" style={{ width: "88%", height: 14 }} />
            <div className="sk-box" style={{ width: "92%", height: 14 }} />
          </div>
          <div className="sk-card" style={{ gap: 16 }}>
            <div className="sk-box" style={{ width: "100%", height: 240, borderRadius: 16 }} />
            <div className="sk-box" style={{ width: "100%", height: 110, borderRadius: 14 }} />
          </div>
        </div>
      </div>
    </main>
  );
}

export function ListSkeleton({ rows = 5 }: { rows?: number }) {
  const t = useT();
  
  return (
    <main aria-busy="true" aria-label={t("Đang tải nội dung")}>
      <div className="sk-shell">
        <div className="sk-box" style={{ width: 110, height: 16 }} />
        <div className="sk-box" style={{ width: "min(380px, 80%)", height: 38 }} />
        <div className="sk-box" style={{ width: "min(520px, 95%)", height: 18 }} />
        <div style={{ display: "grid", gap: 16 }}>
          {Array.from({ length: rows }).map((_, i) => (
            <div
              key={i}
              className="sk-box"
              style={{ width: "100%", height: 132, borderRadius: 16 }}
            />
          ))}
        </div>
      </div>
    </main>
  );
}

export function MapSkeleton() {
  const t = useT();
  
  return (
    <main className="explorer" aria-busy="true" aria-label={t("Đang tải bản đồ")}>
      <div className="sk-map-shell">
        <div style={{ padding: 20, display: "grid", gap: 14, alignContent: "start" }}>
          <div className="sk-box" style={{ width: "100%", height: 42, borderRadius: 10 }} />
          <div className="sk-row">
            {[74, 86, 78].map((w, i) => (
              <div key={i} className="sk-box sk-pill" style={{ width: w, height: 32 }} />
            ))}
          </div>
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="sk-box" style={{ width: "100%", height: 92, borderRadius: 12 }} />
          ))}
        </div>
        <div className="sk-box" style={{ width: "100%", height: "100%", borderRadius: 0 }} />
      </div>
    </main>
  );
}
