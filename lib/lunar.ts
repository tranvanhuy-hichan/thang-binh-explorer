// Đổi lịch âm – dương theo thuật toán của Hồ Ngọc Đức, múi giờ Việt Nam (UTC+7).
const TZ = 7;
const { floor: INT, sin, PI } = Math;

export function jdFromDate(d: number, m: number, y: number) {
  const a = INT((14 - m) / 12),
    yy = y + 4800 - a,
    mm = m + 12 * a - 3;
  return d + INT((153 * mm + 2) / 5) + 365 * yy + INT(yy / 4) - INT(yy / 100) + INT(yy / 400) - 32045;
}
function newMoonDay(k: number) {
  const T = k / 1236.85,
    T2 = T * T,
    T3 = T2 * T,
    dr = PI / 180;
  let jd1 = 2415020.75933 + 29.53058868 * k + 0.0001178 * T2 - 0.000000155 * T3;
  jd1 += 0.00033 * sin((166.56 + 132.87 * T - 0.009173 * T2) * dr);
  const M = 359.2242 + 29.10535608 * k - 0.0000333 * T2 - 0.00000347 * T3;
  const Mpr = 306.0253 + 385.81691806 * k + 0.0107306 * T2 + 0.00001236 * T3;
  const F = 21.2964 + 390.67050646 * k - 0.0016528 * T2 - 0.00000239 * T3;
  let C1 = (0.1734 - 0.000393 * T) * sin(M * dr) + 0.0021 * sin(2 * dr * M);
  C1 = C1 - 0.4068 * sin(Mpr * dr) + 0.0161 * sin(dr * 2 * Mpr);
  C1 = C1 - 0.0004 * sin(dr * 3 * Mpr);
  C1 = C1 + 0.0104 * sin(dr * 2 * F) - 0.0051 * sin(dr * (M + Mpr));
  C1 = C1 - 0.0074 * sin(dr * (M - Mpr)) + 0.0004 * sin(dr * (2 * F + M));
  C1 = C1 - 0.0004 * sin(dr * (2 * F - M)) - 0.0006 * sin(dr * (2 * F + Mpr));
  C1 = C1 + 0.001 * sin(dr * (2 * F - Mpr)) + 0.0005 * sin(dr * (2 * Mpr + M));
  const deltat =
    T < -11
      ? 0.001 + 0.000839 * T + 0.0002261 * T2 - 0.00000845 * T3 - 0.000000081 * T * T3
      : -0.000278 + 0.000265 * T + 0.000262 * T2;
  return INT(jd1 + C1 - deltat + 0.5 + TZ / 24);
}
function sunSector(jdn: number) {
  const T = (jdn - 2451545.5 - TZ / 24) / 36525,
    T2 = T * T,
    dr = PI / 180;
  const M = 357.5291 + 35999.0503 * T - 0.0001559 * T2 - 0.00000048 * T * T2;
  const L0 = 280.46645 + 36000.76983 * T + 0.0003032 * T2;
  let DL = (1.9146 - 0.004817 * T - 0.000014 * T2) * sin(dr * M);
  DL += (0.019993 - 0.000101 * T) * sin(dr * 2 * M) + 0.00029 * sin(dr * 3 * M);
  let L = (L0 + DL) * dr;
  L = L - PI * 2 * INT(L / (PI * 2));
  return INT((L / PI) * 6);
}
function month11(y: number) {
  const k = INT((jdFromDate(31, 12, y) - 2415021) / 29.530588853);
  const nm = newMoonDay(k);
  return sunSector(nm) >= 9 ? newMoonDay(k - 1) : nm;
}
function leapOffset(a11: number) {
  const k = INT((a11 - 2415021.076998695) / 29.530588853 + 0.5);
  let i = 1,
    arc = sunSector(newMoonDay(k + i)),
    last: number;
  do {
    last = arc;
    i++;
    arc = sunSector(newMoonDay(k + i));
  } while (arc !== last && i < 14);
  return i - 1;
}
/** Số ngày Julius của một ngày âm lịch (bỏ qua tháng nhuận, lễ hội theo tháng chính). */
export function jdFromLunar(day: number, month: number, year: number) {
  const a11 = month < 11 ? month11(year - 1) : month11(year);
  const b11 = month < 11 ? month11(year) : month11(year + 1);
  const k = INT(0.5 + (a11 - 2415021.076998695) / 29.530588853);
  let off = month - 11;
  if (off < 0) off += 12;
  if (b11 - a11 > 365) {
    const leapOff = leapOffset(a11);
    let leapMonth = leapOff - 2;
    if (leapMonth < 0) leapMonth += 12;
    if (off >= leapOff || (month === leapMonth + 1 && off + 1 > leapOff)) off++;
  }
  return newMoonDay(k + off) + day - 1;
}

/** Ngày âm lịch của một ngày Julius: ngày, tháng, có phải tháng nhuận không. */
export function lunarFromJd(jd: number, solarYear: number) {
  let k = INT((jd - 2415021.076998695) / 29.530588853) + 1;
  while (newMoonDay(k) > jd) k--;
  const start = newMoonDay(k);
  const day = jd - start + 1;
  // Tìm tháng âm có mùng 1 trùng ngày trăng non này. Không có tháng nào trùng thì đây là tháng nhuận.
  for (const year of [solarYear, solarYear - 1]) {
    for (let month = 12; month >= 1; month--) {
      const first = jdFromLunar(1, month, year);
      if (first === start) return { day, month, isLeap: false };
      if (first < start) return { day, month, isLeap: true };
    }
  }
  return { day, month: 1, isLeap: false };
}
