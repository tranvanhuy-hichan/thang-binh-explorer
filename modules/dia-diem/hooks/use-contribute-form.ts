"use client";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { useT } from "@/shared/i18n/client";
import { coordinates } from "@/shared/lib/geo";
import { contribute } from "@/modules/dia-diem/actions";
import { usePhotoUpload } from "./use-photo-upload";

export type ContributeValues = {
  name: string;
  category: string;
  short: string;
  story: string;
  commune: string;
  address: string;
  hoursMode: string;
  openAt: string;
  closeAt: string;
  lat: string;
  lng: string;
  who: string;
};

const EMPTY: ContributeValues = {
  name: "",
  category: "",
  short: "",
  story: "",
  commune: "",
  address: "",
  hoursMode: "",
  openAt: "06:00",
  closeAt: "21:00",
  lat: "",
  lng: "",
  who: "",
};

/** Giá trị cột opening_hours ghép từ kiểu giờ người dùng chọn. */
function openingHoursOf({ hoursMode, openAt, closeAt }: ContributeValues): string {
  if (hoursMode === "all") return "Cả ngày";
  if (hoursMode === "call") return "Liên hệ trước";
  if (hoursMode === "range") return openAt + " – " + closeAt;
  return "";
}

/** Toàn bộ trạng thái và xử lý của biểu mẫu đóng góp địa điểm; giao diện chỉ việc hiển thị. */
export function useContributeForm() {
  const t = useT();
  const [values, setValues] = useState<ContributeValues>(EMPTY);
  const [error, setError] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [isDone, setIsDone] = useState(false);
  const lock = useRef(false);
  const upload = usePhotoUpload(setError);

  const hasPoint = values.lat !== "" && values.lng !== "" && coordinates(+values.lat, +values.lng);
  const checks: [string, boolean][] = [
    ["Tên và danh mục", Boolean(values.name.trim() && values.category)],
    ["Mô tả ngắn và câu chuyện", Boolean(values.short.trim() && values.story.trim())],
    ["Xã và địa chỉ", Boolean(values.commune && values.address.trim())],
    ["Vị trí trên bản đồ", hasPoint],
  ];

  function change(changes: Partial<ContributeValues>) {
    setValues((current) => ({ ...current, ...changes }));
  }

  function reset() {
    setIsDone(false);
    // Giữ lại giờ mở, đóng đã chọn cho lần gửi sau.
    setValues((current) => ({ ...EMPTY, openAt: current.openAt, closeAt: current.closeAt }));
    upload.clearPhotos();
  }

  // Trang được giữ lại khi rời đi: gửi xong rồi thì lần sau mở ra là biểu mẫu mới.
  useEffect(
    () => () => {
      if (isDone) reset();
    },
    // reset chỉ gọi setState nên không cần đưa vào danh sách phụ thuộc.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [isDone],
  );

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (lock.current) return;
    lock.current = true;
    setIsSending(true);
    setError("");
    try {
      const form = new FormData(event.currentTarget);
      for (const photo of upload.photos) {
        if (photo.url) form.append("image", photo.url);
      }
      const result = await contribute(form);
      if (result.ok) {
        setIsDone(true);
        window.scrollTo(0, 0);
      } else {
        setError(result.message);
      }
    } catch {
      setError(t("Chưa gửi được địa điểm. Hãy thử lại."));
    } finally {
      lock.current = false;
      setIsSending(false);
    }
  }

  return {
    values,
    change,
    reset,
    submit,
    error,
    isSending,
    isDone,
    checks,
    isReady: checks.every(([, isDone]) => isDone),
    openingHours: openingHoursOf(values),
    ...upload,
  };
}

export type ContributeFormState = ReturnType<typeof useContributeForm>;
