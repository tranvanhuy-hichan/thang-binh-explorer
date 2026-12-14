"use client";
import Link from "next/link";
import {useState} from "react";
import {ArrowDown,ArrowUp,Bookmark,Copy,Navigation,Trash2,Check} from "lucide-react";
import type {Place} from "@/types/database";
import {categories} from "@/lib/categories";
import {routeURL} from "@/lib/near";
import {useSavedPlaces} from "@/components/place-grid";
import PlacePhoto from "@/components/PlacePhoto";
export default function MyList({all}:{all:Place[]}){
 const {saved,toggle,move,clear}=useSavedPlaces(),[done,setDone]=useState("");
 const list=saved.flatMap(id=>all.find(p=>p.id===id)||[]);
 const text=()=>"Lịch trình của tôi ở Thăng Bình:\n"+list.map((p,i)=>(i+1)+". "+p.name+" – "+p.address_new).join("\n")+"\n"+location.origin;
 async function copy(){try{await navigator.clipboard.writeText(text());setDone("Đã sao chép danh sách.")}catch{setDone("Trình duyệt chưa cho phép sao chép.")}}
 async function share(){try{if(navigator.share)await navigator.share({title:"Lịch trình của tôi ở Thăng Bình",text:text()});else await copy()}catch{}}
 const route=routeURL(list);
 return <main className="travel-shell subpage"><div className="kicker"><span/> CỦA TÔI</div><h1>Danh sách của tôi</h1><p className="lead">Lưu các nơi bạn muốn ghé, sắp xếp thứ tự rồi mở lộ trình trong Google Maps. Danh sách được lưu ngay trên trình duyệt này.</p>
  {list.length>0&&<div className="my-actions"><a className="btn" href={route} target="_blank" rel="noreferrer"><Navigation size={16}/>Mở lộ trình trong Google Maps</a><button className="outline" onClick={copy}><Copy size={15}/>Sao chép danh sách</button><button className="outline" onClick={share}>Chia sẻ</button><button className="text-link my-clear" onClick={()=>confirm("Xóa toàn bộ danh sách?")&&clear()}>Xóa tất cả</button><small role="status">{done}</small></div>}
  {list.length>9&&<p className="my-note">Google Maps chỉ nhận tối đa 10 điểm; lộ trình sẽ gồm 9 điểm đầu và điểm cuối.</p>}
  {list.length?<ol className="my-list">{list.map((p,i)=><li key={p.id}><span className="my-no">{i+1}</span><Link href={"/dia-diem/"+p.slug} className="my-thumb"><PlacePhoto place={p}/></Link><div className="my-info"><small>{categories[p.category].label} · {p.commune_new}</small><Link href={"/dia-diem/"+p.slug}><h2>{p.name}</h2></Link><p>{p.address_new}</p></div><div className="my-ctl"><button aria-label="Lên" disabled={i===0} onClick={()=>move(p.id,-1)}><ArrowUp size={16}/></button><button aria-label="Xuống" disabled={i===list.length-1} onClick={()=>move(p.id,1)}><ArrowDown size={16}/></button><button aria-label={"Bỏ "+p.name} onClick={()=>toggle(p.id)}><Trash2 size={16}/></button></div></li>)}</ol>
  :<div className="empty"><Bookmark size={34}/><h2>Danh sách còn trống</h2><p>Bấm biểu tượng dấu trang trên một địa điểm để thêm vào đây.</p><Link className="btn" href="/kham-pha">Khám phá địa điểm</Link></div>}
 </main>
}
