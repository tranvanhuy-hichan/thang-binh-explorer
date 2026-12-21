import { mediaUrl } from "@/lib/media";
import type { Place } from "@/types/database";

export const itineraries = [
  {
    slug: "buoi-sang-mien-bien",
    name: "Một buổi sáng miền biển",
    image: mediaUrl("/images/thuyen-thung.webp"),
    duration: "Nửa ngày",
    intro:
      "Ra bãi biển Bình Minh khi chợ cá còn họp, ghé lăng cá Ông của ngư dân rồi về thăm lăng Bà và chợ Được.",
    stops: [
      [
        "bien-binh-minh",
        "Sáng sớm",
        "Chợ cá ven biển họp từ khoảng 4 giờ 30 và thường tan vào khoảng 6 giờ.",
      ],
      [
        "lang-tho-ca-ong-binh-minh",
        "Giữa buổi",
        "Thăm lăng của ngư dân, cách bãi tắm khoảng 100 m về phía bắc.",
      ],
      [
        "cho-duoc",
        "Cuối buổi",
        "Thăm lăng Bà ở thôn Phước Ấm và dạo khu chợ Được.",
      ],
    ],
  },
  {
    slug: "tu-ha-lam-ve-dong-duong",
    name: "Từ Hà Lam về Đồng Dương",
    image: mediaUrl("/images/temple.webp"),
    duration: "Một ngày",
    intro:
      "Bắt đầu ở thị trấn Hà Lam, ghé mộ chí sĩ Tiểu La rồi về dấu tích Phật viện Chăm Pa ở Đồng Dương.",
    stops: [
      [
        "trung-tam-ha-lam",
        "Buổi sáng",
        "Dạo trung tâm Hà Lam, ăn sáng với món địa phương như mì Quảng.",
      ],
      [
        "mo-chi-si-tieu-la-nguyen-thanh",
        "Giữa buổi",
        "Tìm về nơi an nghỉ của chí sĩ Tiểu La Nguyễn Thành, một trong những người sáng lập Duy Tân hội.",
      ],
      [
        "phat-vien-dong-duong",
        "Buổi chiều",
        "Tham quan phế tích Phật viện, di tích quốc gia đặc biệt.",
      ],
    ],
  },
  {
    slug: "ve-mien-go-doi-ho-thac",
    name: "Về miền đồng bằng & Hố Thác",
    image: mediaUrl("/images/ho-thac.webp"),
    duration: "Một ngày",
    intro:
      "Ăn sáng mì gà Bình Tú ở Thăng Điền, ghé chợ Đo Đo hoài niệm rồi vào vùng núi Thăng Phú tắm mát ở Hố Thác.",
    stops: [
      [
        "mi-ga-binh-tu",
        "Buổi sáng",
        "Thưởng thức tô mì Quảng gà vườn đậm vị ở vùng Bình Tú cũ.",
      ],
      [
        "cho-do-do",
        "Giữa buổi",
        "Dạo quanh không gian chợ quê gắn liền với ký ức văn học nhà văn Nguyễn Nhật Ánh.",
      ],
      [
        "khu-du-lich-sinh-thai-ho-thac",
        "Buổi chiều",
        "Hóng gió và dã ngoại bên dòng thác nước tự nhiên ở thôn Linh Cang.",
      ],
    ],
  },
  {
    slug: "chieu-ven-song-truong-giang",
    name: "Chiều ven sông Trường Giang",
    image: mediaUrl("/images/song-truong-giang.webp"),
    duration: "Nửa ngày",
    intro:
      "Khám phá vẻ đẹp mộc mạc của xã Thăng Trường từ chợ Tây Giang, dòng sông Trường Giang đến biển Bình Hải – Bình Nam.",
    stops: [
      [
        "cho-tay-giang",
        "Đầu giờ chiều",
        "Ghé thăm ngôi chợ quê từng lên hình trong phim Mắt Biếc.",
      ],
      [
        "song-truong-giang",
        "Xế chiều",
        "Ngắm cảnh sông nước lợ hiền hòa, vuông tôm và rặng dừa nước ven bờ.",
      ],
      [
        "bai-bien-binh-hai-binh-nam",
        "Hoàng hôn",
        "Đi dạo dọc bờ cát hoang sơ dưới rặng dương xanh rì rào gió biển.",
      ],
    ],
  },
];

export function availableTrips(places: Place[]) {
  return itineraries
    .map((t) => ({
      ...t,
      stops: t.stops.flatMap(([slug, time, note]) => {
        const place = places.find((p) => p.slug === slug);
        return place ? [{ place, time, note }] : [];
      }),
    }))
    .filter((t) => t.stops.length >= 2);
}
