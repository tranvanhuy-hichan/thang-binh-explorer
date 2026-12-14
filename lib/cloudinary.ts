export const maxBytes = 3 * 1024 * 1024;
export async function uploadPhoto(
  file: File,
  progress: (n: number) => void,
): Promise<string> {
  if (
    !["image/jpeg", "image/png", "image/webp", "image/avif"].includes(
      file.type,
    ) ||
    file.size > maxBytes
  )
    throw Error("Chọn ảnh JPG, PNG, WebP hoặc AVIF tối đa 3 MB.");
  let sign: {
    cloud: string;
    apiKey: string;
    timestamp: number;
    folder: string;
    allowedFormats: string;
    signature: string;
  };
  try {
    const res = await fetch("/api/upload-sign", { method: "POST" });
    if (res.status === 503)
      throw Error(
        "Chưa cấu hình Cloudinary. Bạn có thể gửi địa điểm không kèm ảnh.",
      );
    if (res.status === 429)
      throw Error("Bạn tải ảnh quá nhiều lần. Vui lòng thử lại sau ít phút.");
    if (!res.ok) throw Error("Không xin được quyền tải ảnh. Vui lòng thử lại.");
    sign = await res.json();
  } catch (e) {
    throw e instanceof Error && e.message
      ? e
      : Error("Không kết nối được máy chủ để tải ảnh.");
  }
  return new Promise((resolve, reject) => {
    const req = new XMLHttpRequest();
    req.open(
      "POST",
      "https://api.cloudinary.com/v1_1/" +
        encodeURIComponent(sign.cloud) +
        "/image/upload",
    );
    req.timeout = 90000;
    req.upload.onprogress = (e) => {
      if (e.lengthComputable) progress(Math.round((100 * e.loaded) / e.total));
    };
    req.onerror = req.ontimeout = () =>
      reject(Error("Tải ảnh bị gián đoạn. Vui lòng thử lại."));
    req.onload = () => {
      try {
        const data = JSON.parse(req.responseText);
        if (
          req.status >= 200 &&
          req.status < 300 &&
          typeof data.secure_url === "string"
        )
          resolve(data.secure_url);
        else
          reject(Error("Cloudinary chưa nhận ảnh. Kiểm tra định dạng ảnh."));
      } catch {
        reject(Error("Phản hồi tải ảnh không hợp lệ."));
      }
    };
    const body = new FormData();
    body.set("file", file);
    body.set("api_key", sign.apiKey);
    body.set("timestamp", String(sign.timestamp));
    body.set("folder", sign.folder);
    body.set("allowed_formats", sign.allowedFormats);
    body.set("signature", sign.signature);
    req.send(body);
  });
}
