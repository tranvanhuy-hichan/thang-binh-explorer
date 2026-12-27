import { Camera, CloudRain, Flag, MessageCircle, SearchX } from "lucide-react";

const ICONS = { flag: Flag, photo: Camera, chat: MessageCircle, board: CloudRain, search: SearchX };

/** Khung cho danh sách chưa có gì: nằm giữa màn hình, nói rõ khi nào thì có. */
export default function Empty({ icon, title, hint }: { icon: keyof typeof ICONS; title: string; hint?: string }) {
  const Icon = ICONS[icon];
  return (
    <div className="em">
      <span>
        <Icon size={30} strokeWidth={1.8} aria-hidden="true" />
      </span>
      <b>{title}</b>
      {hint && <p>{hint}</p>}
    </div>
  );
}
