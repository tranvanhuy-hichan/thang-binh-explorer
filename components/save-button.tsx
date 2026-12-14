"use client";
import {Bookmark} from "lucide-react";
import {useSavedPlaces} from "./place-grid";
export default function SaveButton({id,name}:{id:string;name:string}){const {saved,toggle}=useSavedPlaces(),on=saved.includes(id);return <button className={"outline save-btn"+(on?" on":"")} aria-pressed={on} onClick={()=>toggle(id)}><Bookmark size={15} fill={on?"currentColor":"none"}/>{on?"Đã lưu vào danh sách":"Lưu vào danh sách"}<span className="sr">{name}</span></button>}
