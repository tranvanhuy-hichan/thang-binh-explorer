import { BadgeCheck, MapPin, MessageCircle, Phone } from "lucide-react";
import { getT } from "@/shared/i18n/server";
import { photo } from "@/shared/lib/img";
import type { Producer } from "@/modules/cho-que/models/producer.model";
import { producerKinds } from "@/modules/cho-que/models/producer-kinds";

export default async function ProducerCard({ producer }: { producer: Producer }) {
  const t = await getT();
  const [cover, ...others] = producer.images;
  const where = [producer.address, producer.commune].filter(Boolean).join(", ");
  return (
    <li className="mk-card">
      {cover && (
        <a href={cover} target="_blank" rel="noreferrer">
          <img className="mk-cover" src={photo(cover, 640)} alt={producer.name} loading="lazy" />
        </a>
      )}
      <div className="mk-body">
        <div className="mk-tags">
          <b>{t(producerKinds[producer.category])}</b>
          {producer.verified && (
            <em>
              <BadgeCheck size={14} aria-hidden="true" /> {t("Đã xác minh")}
            </em>
          )}
        </div>
        <h2>{producer.name}</h2>
        <p>{producer.products}</p>
        {producer.price && <p className="mk-price">{producer.price}</p>}
        <small>
          <MapPin size={13} aria-hidden="true" /> {where}
        </small>
        {others.length > 0 && (
          <div className="mk-more">
            {others.map((src) => (
              <a key={src} href={src} target="_blank" rel="noreferrer">
                <img src={photo(src, 160)} alt={producer.name} loading="lazy" />
              </a>
            ))}
          </div>
        )}
        <div className="mk-actions">
          <a className="btn" href={"tel:" + producer.phone}>
            <Phone size={15} aria-hidden="true" /> {producer.phone}
          </a>
          <a className="outline" href={"https://zalo.me/" + producer.phone} target="_blank" rel="noreferrer">
            <MessageCircle size={15} aria-hidden="true" /> Zalo
          </a>
        </div>
      </div>
    </li>
  );
}
