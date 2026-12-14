/** Logo Thăng Bình: cột mốc vị trí, bên trong là mặt trời mọc trên sóng biển. */
export default function Logo({ size = 32 }: { size?: number }) {
  return (
    <svg
      width={size * 0.86}
      height={size}
      viewBox="0 0 34 40"
      role="img"
      aria-label="Thăng Bình"
      className="logo"
    >
      <path
        d="M17 1.5C8.9 1.5 2.5 8 2.5 16c0 10.2 11.9 20.2 14 21.9a.8.8 0 0 0 1 0C19.6 36.2 31.5 26.2 31.5 16 31.5 8 25.1 1.5 17 1.5Z"
        fill="#c8202f"
      />
      <circle cx="17" cy="10.6" r="2.7" fill="#fff" />
      <path
        d="M9.2 17.2q2.5-2.9 5 0t5 0 5 0M9.2 22.4q2.5-2.9 5 0t5 0 5 0"
        fill="none"
        stroke="#fff"
        strokeWidth="2.1"
        strokeLinecap="round"
      />
    </svg>
  );
}
