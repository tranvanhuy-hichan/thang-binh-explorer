"use client";
import { useState } from "react";
import { useT } from "@/shared/i18n/client";
import type { ActionResult } from "@/shared/lib/form";

/** Gửi một biểu mẫu qua server action và giữ các trạng thái đang gửi, đã gửi, câu báo lỗi. */
export function useSubmit(
  action: (form: FormData) => Promise<ActionResult>,
  failureText = "Chưa gửi được. Bạn có thể thử lại.",
) {
  const t = useT();
  const [isSending, setIsSending] = useState(false);
  const [isSent, setIsSent] = useState(false);
  const [message, setMessage] = useState("");

  async function send(form: FormData) {
    if (isSending) return;
    setIsSending(true);
    setMessage("");
    try {
      const result = await action(form);
      if (result.ok) setIsSent(true);
      else setMessage(result.message);
    } catch {
      setMessage(t(failureText));
    } finally {
      setIsSending(false);
    }
  }

  function reset() {
    setIsSent(false);
    setMessage("");
  }

  return { send, reset, setMessage, isSending, isSent, message };
}
