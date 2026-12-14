/** Có DATABASE_URL thì dùng cơ sở dữ liệu thật, không thì dùng dữ liệu mẫu trong lib/seed.json. Chỉ dùng phía máy chủ. */
export const connected = Boolean(process.env.DATABASE_URL);
