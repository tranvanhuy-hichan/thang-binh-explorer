/** Tách nội dung dài thành các đoạn, chịu được xuống dòng kiểu Windows (\r\n) do form quản trị sinh ra. */
export function paragraphs(text: string) {
  return text
    .replace(/\r\n?/g, "\n")
    .split(/\n{2,}/)
    .map((t) => t.trim())
    .filter(Boolean);
}
