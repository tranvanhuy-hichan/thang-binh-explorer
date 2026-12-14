import {listPlaces} from "@/lib/places";
import TripCards from "@/components/trip-cards";
export const dynamic="force-dynamic";
export const metadata={title:"Lịch trình gợi ý · Thăng Bình Explorer"};
export default async function Page(){return <main className="travel-shell subpage"><div className="kicker"><span/> CẨM NANG ĐỊA PHƯƠNG</div><h1>Lịch trình gợi ý</h1><p className="lead">Chọn một buổi hoặc cả ngày để khám phá Thăng Bình theo từng điểm dừng.</p><TripCards places={await listPlaces()}/></main>}
