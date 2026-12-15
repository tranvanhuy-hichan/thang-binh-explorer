/** Logo Thăng Bình: huy hiệu địa phương vẽ Tháp Sáng Đồng Dương, gò đồi, mặt trời mọc và sông biển Bình Minh. */
export default function Logo({ size = 38 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      role="img"
      aria-label="Biểu trưng Thăng Bình"
      className="logo"
    >
      <defs>
        <linearGradient id="logo-sky" x1="32" y1="6" x2="32" y2="42" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#fff4da" />
          <stop offset="55%" stopColor="#fde0a6" />
          <stop offset="100%" stopColor="#f7be7c" />
        </linearGradient>
        <linearGradient id="logo-sun" x1="40" y1="12" x2="40" y2="30" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffdf7d" />
          <stop offset="100%" stopColor="#e4682b" />
        </linearGradient>
        <linearGradient id="logo-sea" x1="32" y1="36" x2="32" y2="58" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#1b746f" />
          <stop offset="100%" stopColor="#13453d" />
        </linearGradient>
        <clipPath id="logo-clip">
          <rect x="4" y="4" width="56" height="56" rx="14" />
        </clipPath>
      </defs>

      <rect width="64" height="64" rx="16" fill="#203d35" />

      <g clipPath="url(#logo-clip)">
        <rect x="4" y="4" width="56" height="56" fill="url(#logo-sky)" />
        <circle cx="42" cy="22" r="8.5" fill="url(#logo-sun)" />
        <circle cx="42" cy="22" r="12" fill="#f7be7c" fillOpacity="0.28" />

        <path d="M4 37 Q16 25 32 33 T60 32 L60 46 L4 46 Z" fill="#2b6b53" />
        <path d="M4 39 Q20 31 37 37 T60 36 L60 48 L4 48 Z" fill="#1e5240" />

        <g fill="#b73826">
          <rect x="13" y="34" width="12" height="4" rx="0.6" />
          <rect x="14.5" y="23" width="9" height="11.5" rx="0.5" />
          <polygon points="14,23 24,23 22.8,19.2 15.2,19.2" />
          <polygon points="15.4,19.2 22.6,19.2 21.4,15.8 16.6,15.8" />
          <polygon points="17.2,15.8 20.8,15.8 19,12.2" />
        </g>
        <path d="M17.5 34.5 V28.8 A1.5 1.5 0 0 1 20.5 28.8 V34.5 Z" fill="#fff4da" />
        <rect x="15.2" y="23.4" width="7.6" height="1" fill="#f5b963" fillOpacity="0.7" />
        <rect x="16" y="19.6" width="6" height="0.9" fill="#f5b963" fillOpacity="0.7" />

        <path d="M4 41 Q15 36.5 27 40.5 T50 40 Q55 39 60 40.5 L60 60 L4 60 Z" fill="url(#logo-sea)" />

        <path d="M38 40.2 Q43 43.2 49.5 40.2 L47.5 38.6 L40 38.6 Z" fill="#203d35" />
        <path d="M43.8 38.6 L43.8 31.8 L48.2 37.4 Z" fill="#fff8eb" />

        <path d="M7 46.5 Q14 43.5 21 46.5 T35 46.5 T49 46.5 T59 46.5" stroke="#dff3ee" strokeWidth="2" strokeLinecap="round" fill="none" />
        <path d="M10 52.5 Q17 49.5 24 52.5 T38 52.5 T52 52.5" stroke="#8fd1c6" strokeWidth="1.8" strokeLinecap="round" fill="none" />
      </g>

      <rect x="4" y="4" width="56" height="56" rx="14" stroke="#f0c475" strokeWidth="1.6" strokeOpacity="0.75" />
    </svg>
  );
}
