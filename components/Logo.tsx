export default function Logo({ size = 38 }: { size?: number }) {
  return <img className="logo" src="/icons/icon-192.png" width={size} height={size} alt="" />;
}
