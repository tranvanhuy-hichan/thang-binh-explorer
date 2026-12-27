/** Vị trí hiện tại của người xem. Ném lỗi với câu tiếng Việt (khoá của từ điển) để hiện ra màn hình. */
export type MyPosition = { lat: number; lng: number; accuracy: number };

/** maximumAge: chấp nhận vị trí máy đã đo cách đây bao lâu (mili giây). 0 là bắt đo lại. */
export function getMyPosition(maximumAge = 0): Promise<MyPosition> {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error("Thiết bị này không hỗ trợ định vị."));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => resolve({ lat: coords.latitude, lng: coords.longitude, accuracy: coords.accuracy }),
      (error) => {
        const denied = error.code === error.PERMISSION_DENIED;
        reject(
          new Error(
            denied
              ? "Bạn chưa cho phép dùng vị trí. Bật quyền định vị rồi thử lại."
              : "Chưa lấy được vị trí. Vui lòng thử lại.",
          ),
        );
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge },
    );
  });
}
