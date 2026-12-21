import { mediaUrl } from "@/lib/media";
import {listPlaces} from "@/lib/places";
import TripCards from "@/components/trip-cards";
import PageHero from "@/components/PageHero";
export const dynamic="force-dynamic";
export const metadata={title:"Lịch trình gợi ý · Thăng Bình Quê Tôi"};
export default async function Page(){return <main className="travel-shell subpage"><PageHero kicker="Cẩm nang địa phương" title="Lịch trình gợi ý" lead="Chọn một buổi hoặc cả ngày để khám phá Thăng Bình theo từng điểm dừng." image={mediaUrl("/images/thuyen-thung.webp")} position="center 70%"/><TripCards places={await listPlaces()}/></main>}
