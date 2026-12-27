"use client";
import { useEffect } from "react";

/** Cho mọi ô textarea tự cao theo nội dung, kể cả ô mới xuất hiện sau khi chuyển trang hoặc mở hộp thoại. */
export default function AutoGrow() {
  useEffect(() => {
    const widths = new WeakMap<Element, number>();
    function fit(el: HTMLTextAreaElement) {
      // Ô đang ẩn thì chưa đo được; ResizeObserver sẽ gọi lại khi nó hiện ra.
      if (!el.offsetWidth) return;
      const scroll = window.scrollY;
      el.style.height = "auto";
      el.style.height = `${el.scrollHeight + el.offsetHeight - el.clientHeight}px`;
      el.style.overflowY = "hidden";
      el.style.resize = "none";
      if (window.scrollY !== scroll) window.scrollTo({ top: scroll, behavior: "instant" });
    }
    // Chỉ đo lại khi chiều rộng đổi, để việc đổi chiều cao không tự gọi lại chính nó.
    const sizes = new ResizeObserver((entries) => {
      for (const { target } of entries) {
        const el = target as HTMLTextAreaElement;
        if (widths.get(el) === el.offsetWidth) continue;
        widths.set(el, el.offsetWidth);
        fit(el);
      }
    });
    const watch = (node: Node) => {
      if (!(node instanceof Element)) return;
      const found = node instanceof HTMLTextAreaElement ? [node] : node.querySelectorAll("textarea");
      found.forEach((el) => sizes.observe(el));
    };
    const added = new MutationObserver((changes) => changes.forEach((c) => c.addedNodes.forEach(watch)));
    const typed = (e: Event) => {
      if (e.target instanceof HTMLTextAreaElement) fit(e.target);
    };
    // Sau khi form được xoá trắng, giá trị chỉ đổi ở lượt kế tiếp.
    const reset = (e: Event) => {
      const form = e.target as HTMLFormElement;
      setTimeout(() => form.querySelectorAll("textarea").forEach(fit));
    };
    watch(document.body);
    added.observe(document.body, { childList: true, subtree: true });
    document.addEventListener("input", typed);
    document.addEventListener("reset", reset);
    return () => {
      sizes.disconnect();
      added.disconnect();
      document.removeEventListener("input", typed);
      document.removeEventListener("reset", reset);
    };
  }, []);
  return null;
}
