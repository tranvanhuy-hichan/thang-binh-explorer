"use client";
import { useState } from "react";
import { login } from "@/modules/quan-tri/controllers/login.controller";
export default function LoginForm() {
  const [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  return (
    <form
      className="lg-form"
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        setError("");
        const f = new FormData(e.currentTarget);
        f.set("next", new URLSearchParams(location.search).get("next") || "");
        try {
          const msg = await login(f);
          if (msg) setError(msg);
        } catch (err) {
          // redirect() của server action được Next xử lý; lỗi thật mới hiện ra đây.
          if (!(err instanceof Error && err.message === "NEXT_REDIRECT"))
            setError("Không thể kết nối. Vui lòng thử lại.");
        } finally {
          setBusy(false);
        }
      }}
    >
      <label>
        Email
        <input name="email" type="email" required autoComplete="username" />
      </label>
      <label>
        Mật khẩu
        <input name="password" type="password" required autoComplete="current-password" />
      </label>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      <button className="btn" disabled={busy}>
        {busy ? "Đang đăng nhập…" : "Đăng nhập"}
      </button>
    </form>
  );
}
