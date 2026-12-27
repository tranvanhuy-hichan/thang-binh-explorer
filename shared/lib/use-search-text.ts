"use client";
import { useEffect, useState } from "react";
import { updateDiscovery } from "@/modules/dia-diem/models/discovery";

/**
 * Chữ trong ô tìm kiếm, ghi lên địa chỉ trang để chia sẻ được.
 * Ô phải giữ giá trị riêng: địa chỉ trang cập nhật trễ một nhịp, buộc ô theo nó thì React ghi đè
 * giữa chừng và bộ gõ tiếng Việt bị đứt chữ đang ghép.
 */
export function useSearchText(query: string) {
  const [text, setText] = useState(query);
  // Địa chỉ đổi từ nơi khác (nút quay lại, xoá bộ lọc) thì ô theo; đang gõ thì để yên.
  useEffect(() => {
    if (document.activeElement?.getAttribute("type") !== "search") setText(query);
  }, [query]);
  function change(value: string) {
    setText(value);
    updateDiscovery({ q: value });
  }
  return [text, change] as const;
}
