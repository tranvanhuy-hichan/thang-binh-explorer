/** Ảnh người dùng gửi chỉ được nhận khi nằm trong kho Cloudinary của trang. */
export function isUploadedImage(url: string): boolean {
  const cloud = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
  return !!cloud && url.startsWith("https://res.cloudinary.com/" + cloud + "/image/upload/") && !/\s/.test(url);
}
