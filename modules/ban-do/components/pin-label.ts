/* Đo trước kích thước tên địa điểm để biết có còn chỗ đặt không. Khớp với .place-label trong CSS. */

export const LABEL_MAX_WIDTH = 120;
const LINE_HEIGHT = 14;
const FONT = '700 11.5px "Inter Variable", sans-serif';

let context: CanvasRenderingContext2D | null = null;

export function measureLabel(text: string): { labelWidth: number; labelHeight: number } {
  context ??= document.createElement("canvas").getContext("2d");
  if (!context) return { labelWidth: LABEL_MAX_WIDTH, labelHeight: LINE_HEIGHT * 2 };
  context.font = FONT;
  const width = context.measureText(text).width;
  // Tên dài xuống tối đa hai dòng, phần dư bị cắt.
  const lines = Math.min(2, Math.ceil(width / LABEL_MAX_WIDTH));
  return { labelWidth: Math.min(width, LABEL_MAX_WIDTH), labelHeight: lines * LINE_HEIGHT };
}
