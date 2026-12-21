/** Có DATABASE_URL thì dùng cơ sở dữ liệu thật, không có thì không tải được nội dung (mọi dữ liệu nằm trong DB). Chỉ dùng phía máy chủ. */
export const connected = Boolean(process.env.DATABASE_URL);
