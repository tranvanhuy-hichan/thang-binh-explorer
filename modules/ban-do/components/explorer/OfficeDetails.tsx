"use client";
import Link from "next/link";
import { ArrowUpRight, MapPin, Navigation, Phone } from "lucide-react";
import { officeSearch } from "@/modules/cam-nang/offices";
import type { Office } from "@/modules/cam-nang/queries";
import { officeDirectoryHref } from "@/modules/dia-diem/discovery";
import { useSite } from "@/shared/content/site-context";
import { useT } from "@/shared/i18n/client";

export default function OfficeDetails({ offices }: { offices: Office[] }) {
  const t = useT();
  const { services } = useSite();

  return (
    <div className="tb-map-office-details">
      {offices.map((office) => {
        const phone = office.phone || (office as { via?: string }).via;
        const directions =
          typeof office.lat === "number" && typeof office.lng === "number"
            ? `https://www.google.com/maps/search/?api=1&query=${office.lat},${office.lng}`
            : officeSearch(office);
        return (
          <article key={office.name + office.code} className="tb-map-office-card">
            {offices.length > 1 && <h3>{office.title}</h3>}
            {office.address && (
              <p>
                <MapPin size={14} /> {office.address}
              </p>
            )}
            {office.label && <p>{office.label}</p>}
            {phone && (
              <p>
                <Phone size={14} /> {phone}
              </p>
            )}
            <div className="tb-map-place-actions tb-map-office-actions">
              <a className="btn" href={directions} target="_blank" rel="noreferrer">
                <Navigation size={15} /> {t("Chỉ đường")}
              </a>
              {phone && (
                <a className="outline" href={`tel:${phone}`}>
                  <Phone size={15} /> {t("Gọi điện")}
                </a>
              )}
              <Link className="outline" href={officeDirectoryHref(services, office.name, "", office.code)}>
                {t("Chi tiết")} <ArrowUpRight size={14} />
              </Link>
            </div>
          </article>
        );
      })}
    </div>
  );
}
