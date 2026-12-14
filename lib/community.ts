import {connected} from "./config";
import {sql,iso,isUUID} from "./db";
import type {CommunityNote} from "@/types/database";
export async function publicNotes(placeId?:string):Promise<CommunityNote[]>{
 if(!connected)return [];
 if(placeId&&!isUUID(placeId))return [];
 const r=await sql(`select n.id,n.place_id,n.author,n.body,n.status,n.created_at from thangbinh.community_notes n join thangbinh.places p on p.id=n.place_id where n.status='approved' and p.status='approved'${placeId?" and n.place_id=$1":""} order by n.created_at desc, n.id limit 40`,placeId?[placeId]:[]);
 return r.rows.map(n=>({...n,created_at:iso(n.created_at)!}));
}
