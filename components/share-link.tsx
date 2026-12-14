"use client";
import {useState} from "react";
import {Share2} from "lucide-react";
export default function ShareLink({title}:{title:string}){const [message,setMessage]=useState("");return <div className="share-link"><button className="outline" onClick={async()=>{try{if(navigator.share)await navigator.share({title,url:location.href});else{await navigator.clipboard.writeText(location.href);setMessage("Đã sao chép liên kết.")}}catch(e){if(!(e instanceof DOMException&&e.name==="AbortError"))setMessage(location.href)}}}><Share2 size={15}/>Chia sẻ</button><small role="status">{message}</small></div>}
