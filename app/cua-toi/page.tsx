import {listPlaces} from "@/lib/places";
import MyList from "./my-list";
export const dynamic="force-dynamic";
export const metadata={title:"Danh sách của tôi · Thăng Bình Explorer"};
export default async function Page(){return <MyList all={await listPlaces()}/>}
