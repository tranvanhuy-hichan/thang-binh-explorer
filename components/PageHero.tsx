import HeroImg from "@/components/HeroImg";

export default function PageHero({
  kicker,
  title,
  lead,
  image,
  position = "center",
  children,
}: {
  kicker?: string;
  title: string;
  lead?: string;
  image: string;
  position?: string;
  children?: React.ReactNode;
}) {
  return (
    <header className="pg-hero">
      <HeroImg src={image} position={position} />
      <div className="pg-hero-in">
        {kicker && <p className="pg-kicker">{kicker}</p>}
        <h1>{title}</h1>
        {lead && <p className="pg-lead">{lead}</p>}
        {children}
      </div>
    </header>
  );
}
