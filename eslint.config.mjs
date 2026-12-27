import { FlatCompat } from "@eslint/eslintrc";

const compat = new FlatCompat({ baseDirectory: import.meta.dirname });

const config = [
  {
    // lib/supabase, app/api/notify, supabase: mã Supabase cũ chỉ còn trên máy, không nằm trong git.
    ignores: [
      ".next/**",
      ".next-test/**",
      "node_modules/**",
      "mobile/**",
      "public/**",
      "next-env.d.ts",
      "lib/supabase/**",
      "app/api/notify/**",
      "supabase/**",
    ],
  },
  ...compat.extends("next/core-web-vitals", "next/typescript"),
  // Ảnh đã được thu nhỏ sẵn trên Cloudinary, không đi qua next/image để khỏi tốn hạn mức tối ưu ảnh.
  { rules: { "@next/next/no-img-element": "off" } },
];

export default config;
