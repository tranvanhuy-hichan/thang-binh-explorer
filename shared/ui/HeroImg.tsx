import { photo, photoSet } from "@/shared/lib/img";

/** Ảnh phủ đầu trang: tải trước, chọn cỡ theo màn hình. */
export default function HeroImg({
  src,
  position,
  alt = "",
  className,
}: {
  src?: string;
  position?: string;
  alt?: string;
  className?: string;
}) {
  if (!src) return null;
  return (
    <img
      className={className}
      srcSet={photoSet(src)}
      sizes="100vw"
      src={photo(src, 1200)}
      alt={alt}
      style={{ objectPosition: position }}
      fetchPriority="high"
    />
  );
}
