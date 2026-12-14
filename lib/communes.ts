// Sáu xã hiện tại và các xã cũ đã sáp nhập (nguồn: public/data/thang_binh_new.geojson).
export const communes=[
  {name:"Thăng Bình",area:"68,91",pop:54415,old:"Hà Lam, Bình Nguyên, Bình Phục, Bình Quý"},
  {name:"Thăng An",area:"80,98",pop:51988,old:"Bình Dương, Bình Giang, Bình Triều, Bình Đào, Bình Minh"},
  {name:"Thăng Trường",area:"63,79",pop:24803,old:"Bình Hải, Bình Nam, Bình Sa"},
  {name:"Thăng Điền",area:"61,59",pop:42280,old:"Bình Tú, Bình Trung, Bình An"},
  {name:"Thăng Phú",area:"60,5",pop:17266,old:"Bình Phú, Bình Quế"},
  {name:"Đồng Dương",area:"76,49",pop:24773,old:"Bình Định, Bình Lãnh, Bình Trị"},
] as const;
export const communeNames:string[]=communes.map(c=>c.name);
/** Danh sách xã cũ đã sáp nhập vào một xã mới. */
export const oldCommunesOf=(name:string)=>(communes.find(c=>c.name===name)?.old.split(", ")??[]) as string[];
