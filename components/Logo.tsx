export default function Logo({ size = 38 }: { size?: number }) {
  return <img className="logo" src="/icon.svg" width={size} height={size} alt="" />;
}
