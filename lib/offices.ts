export const helpSource =
  "https://dongduong.danang.gov.vn/chi-tiet-tin/group/113/nid/4414/huong-dan-quan-tam-oa-zalo-tong-dai-1-22-da-nang";
export const services = [
  {
    code: "UBND",
    title: "Ủy ban nhân dân",
    about:
      "Điều hành công việc của xã, tiếp nhận phản ánh và hướng dẫn liên hệ bộ phận chuyên môn.",
  },
  {
    code: "HCC",
    title: "Trung tâm Phục vụ hành chính công",
    about:
      "Hỏi về thủ tục, giấy tờ hộ tịch, chứng thực, nộp hồ sơ và nhận kết quả tại bộ phận một cửa.",
  },
  {
    code: "ĐU",
    title: "Đảng ủy",
    about:
      "Liên hệ văn phòng cấp ủy, hỏi về tổ chức đảng, đảng viên và sinh hoạt chi bộ.",
  },
  {
    code: "HĐND",
    title: "Hội đồng nhân dân",
    about:
      "Tìm lịch tiếp xúc cử tri, gửi kiến nghị đến đại biểu và hỏi về các kỳ họp, nghị quyết.",
  },
  {
    code: "CA",
    title: "Công an",
    about:
      "Hỏi về đăng ký cư trú, tạm trú, định danh điện tử và an ninh trật tự tại địa phương.",
  },
  {
    code: "BCHQS",
    title: "Ban Chỉ huy quân sự",
    about:
      "Hỏi về đăng ký nghĩa vụ quân sự, lịch sơ tuyển và chính sách hậu phương quân đội.",
  },
];

import type { Office } from "./guides";
import { normalize } from "./geo";
export function officeSearch(o: Office) {
  return (
    "https://www.google.com/maps/search/?api=1&query=" +
    encodeURIComponent(
      [o.title + " xã " + o.name, o.address, "Đà Nẵng"]
        .filter(Boolean)
        .join(", "),
    )
  );
}
const clean = (s: string) => normalize(s).replace(/[.\s()-]+/g, "");
export function filterOffices(
  offices: Office[],
  q: string,
  area: string,
  type = "",
) {
  return offices.filter((o) => {
    const text = normalize(
      [
        o.title,
        "xã",
        o.name,
        o.old,
        o.code,
        o.address,
        o.about,
        o.phone,
        o.code === "BCHQS" ? "bch qs ban chqs nvqs" : "",
        o.name === "Đồng Dương" ? "Bình Định Bắc Bình Định Nam" : "",
      ].join(" "),
    );
    const term = normalize(q)
      .replace(/\bcong an\b/g, "ca")
      .replace(/\bquan su\b/g, "bchqs")
      .replace(/\bdang uy\b/g, "du");
    const words = term.split(/\s+/).filter((w) => w && w !== "xa");
    return (
      (!area || o.name === area) &&
      (!type || o.code === type) &&
      ((/^[0-9]+$/.test(clean(term)) && (o.phone ?? "").includes(clean(term))) ||
        words.every((word) =>
          text.split(/[^a-z0-9]+/).some((token) => token === word),
        ))
    );
  });
}
