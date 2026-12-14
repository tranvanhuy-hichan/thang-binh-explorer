"use client";
import {useState} from "react";
import {Send,CheckCircle2} from "lucide-react";
import {submitNote} from "@/app/actions";
import type {Place} from "@/types/database";
export default function NoteForm({places,initial}:{places:Pick<Place,"id"|"name">[];initial?:string}){
 const [busy,setBusy]=useState(false),[message,setMessage]=useState(""),[sent,setSent]=useState(false);
 if(sent)return <div role="status" className="form-panel"><CheckCircle2/><h2>Cảm ơn bạn đã chia sẻ</h2><p>Bài viết đã vào hàng chờ duyệt. Sau khi được duyệt, bài sẽ xuất hiện tại địa điểm và trong góc cộng đồng.</p><button className="outline" onClick={()=>{setSent(false);setMessage("")}}>Viết chia sẻ khác</button></div>;
 return <form id="viet-chia-se" className="form-panel note-form" onSubmit={async e=>{e.preventDefault();if(busy)return;const f=new FormData(e.currentTarget);setBusy(true);setMessage("");try{const r=await submitNote(f);if(r.ok)setSent(true);else setMessage(r.message)}catch{setMessage("Chưa gửi được. Bạn có thể thử lại.")}finally{setBusy(false)}}}><h2>Viết chia sẻ của bạn</h2><div className="form-grid"><label>Địa điểm<select name="place_id" required defaultValue={initial||""}><option value="">Chọn một địa điểm</option>{places.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></label><label>Tên hiển thị<input name="author" maxLength={80} required placeholder="Tên hoặc biệt danh"/></label></div><label>Câu chuyện hoặc kinh nghiệm<textarea name="body" required minLength={10} maxLength={1500} rows={4} placeholder="Bạn nhớ điều gì nhất khi ghé nơi này?"/></label><input className="trap" tabIndex={-1} aria-hidden="true" name="website_url" autoComplete="off"/><p>Chia sẻ sẽ được quản trị viên đọc trước khi đăng.</p>{message&&<p className="error" role="alert">{message}</p>}<button disabled={busy||!places.length} className="btn"><Send size={15}/>{busy?"Đang gửi…":"Gửi chia sẻ"}</button></form>
}
