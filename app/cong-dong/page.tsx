import { mediaUrl } from "@/lib/media";
import Link from "next/link";
import PageHero from "@/components/PageHero";
import {PenLine,Plus} from "lucide-react";
import {listPlaces} from "@/lib/places";
import {publicNotes} from "@/lib/community";
import NoteForm from "@/components/note-form";
import NoteList from "@/components/note-list";
export const dynamic="force-dynamic";
export const metadata={title:"Góc người Thăng Bình · Thăng Bình Quê Tôi"};
export default async function Community({searchParams}:{searchParams:Promise<{dia_diem?:string}>}){
 const [places,notes,params]=await Promise.all([listPlaces(),publicNotes(),searchParams]);
 const tally=new Map<string,{places:number;notes:number}>();for(const p of places){const t=tally.get(p.contributor_name)||{places:0,notes:0};t.places++;tally.set(p.contributor_name,t)}for(const n of notes){const t=tally.get(n.author)||{places:0,notes:0};t.notes++;tally.set(n.author,t)}
 const people=[...tally].sort((a,b)=>(b[1].places+b[1].notes)-(a[1].places+a[1].notes)).slice(0,6);
 return <main className="travel-shell subpage"><PageHero kicker="Cộng đồng" title="Góc người Thăng Bình" lead="Một món nên thử, một lối vào làng, một kỷ niệm ngày còn nhỏ. Góp câu chuyện của bạn vào cẩm nang quê mình." image={mediaUrl("/images/ha-lam.webp")} position="center 40%"><div className="button-row"><a className="btn pg-btn-gold" href="#viet-chia-se"><PenLine size={15}/>Viết chia sẻ</a><Link className="outline pg-btn-ghost" href="/dong-gop"><Plus size={16}/>Giới thiệu địa điểm</Link></div></PageHero><div className="community-columns"><section><h2>Chia sẻ mới nhất</h2>{notes.length?<NoteList notes={notes} places={places}/>:<p className="empty-note">Chưa có chia sẻ được đăng. Hãy mở đầu bằng một kinh nghiệm của bạn.</p>}<h2>Người đóng góp</h2><ul className="people">{people.map(([name,t])=><li key={name}><span className="avatar">{Array.from(name)[0]?.toUpperCase()}</span><b>{name}</b><small>{t.places} nơi · {t.notes} chia sẻ</small></li>)}</ul><h2>Địa điểm vừa được giới thiệu</h2><div className="recent-places">{places.slice().sort((a,b)=>b.created_at.localeCompare(a.created_at)).slice(0,4).map(p=><Link href={"/dia-diem/"+p.slug} key={p.id}><strong>{p.name}</strong><small>{p.contributor_name} · {p.commune_new}</small></Link>)}</div></section><aside className="document note-document"><NoteForm places={places.map(({id,name})=>({id,name}))} initial={places.find(p=>p.slug===params.dia_diem)?.id}/></aside></div></main>
}
