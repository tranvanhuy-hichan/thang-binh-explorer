import { FlatCompat } from "@eslint/eslintrc";

const compat = new FlatCompat({ baseDirectory: import.meta.dirname });

const config = [
  {
    ignores: [
      ".next/**",
      ".next-test/**",
      "node_modules/**",
      "mobile/**",
      "public/**",
      "next-env.d.ts",
      ".github/**",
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
