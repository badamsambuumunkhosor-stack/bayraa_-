import type { Language } from "./copy";

export const landmarks = [
  { id:"square", icon:"✦", point:[0,0,2.6], camera:[9.5,7.4,13.5], mn:{name:"Уулзах талбай",description:"Цасан дунд гэрэлтэх од. Хоёулаа аяллаа эндээс эхлүүлье."}, en:{name:"Meeting Square",description:"A star glowing in the snow. Let our little journey begin here."}},
  { id:"cafe", icon:"☕", point:[5.3,0,-2.6], camera:[10.2,5.4,8.5], mn:{name:"Дулаахан кафе",description:"Цонхоор дулаан гэрэл тусаж, гаднаас цас бударна. Хамтдаа суух бяцхан газар."}, en:{name:"The Little Café",description:"Warm windows and falling snow. A little place to sit together."}},
  { id:"pavilion", icon:"♡", point:[-5.4,0,-2.0], camera:[-10,6,8.7], mn:{name:"Захидлын асар",description:"Бидний хэлж амжаагүй үгсийг хадгалах тайван газар."}, en:{name:"Letter Pavilion",description:"A quiet place for the words we have yet to say."}},
  { id:"stars", icon:"✧", point:[0,0,-8.1], camera:[5,7.2,1.5], mn:{name:"Оддын ажиглалтын цэг",description:"Хоёр өөр зам нэг тэнгэрийн доор уулзана. Оддыг хамтдаа харъя."}, en:{name:"Starlight Observatory",description:"Two paths meet beneath the same sky. Let’s look at the stars together."}},
] as const;
export type LandmarkId = typeof landmarks[number]["id"];
export const townCopy = {
 mn:{ title:"Цастай хот", subtitle:"Гүүрний цаана биднийг хүлээх нэгэн орой.", tour:"Автомат аялал", free:"Чөлөөт аялал", locations:"Очих газрууд", prev:"Өмнөх газар", next:"Дараагийн газар", back:"Гүүр рүү буцах", enter:"Цастай хотод орох", overview:"Хотыг бүхэлд нь харах", explore:"Чирж эргүүл · +/- ойртуулах · WASD шилжих", exploreMobile:"Чирж эргүүл · +/- ойртуулах", map:"Хотын зураг", zoomIn:"Ойртуулах", zoomOut:"Холдуулах", rotateLeft:"Зүүн тийш эргүүлэх", rotateRight:"Баруун тийш эргүүлэх", fallback:"3D харагдац боломжгүй тул хотын интерактив газрын зургаар аялаж байна.", loading:"Хотын гэрлүүдийг асааж байна…", phase:"THE BRIDGE BETWEEN US"},
 en:{ title:"Winter Town", subtitle:"An evening waiting for us beyond the bridge.", tour:"Cinematic tour", free:"Free explore", locations:"Places to visit", prev:"Previous place", next:"Next place", back:"Back to the bridge", enter:"Enter Winter Town", overview:"View the whole town", explore:"Drag to orbit · +/- zoom · WASD to move", exploreMobile:"Drag to orbit · +/- zoom", map:"Town map", zoomIn:"Zoom in", zoomOut:"Zoom out", rotateLeft:"Rotate left", rotateRight:"Rotate right", fallback:"3D is unavailable. Explore the interactive town map instead.", loading:"Lighting the town…", phase:"THE BRIDGE BETWEEN US"}
} satisfies Record<Language,Record<string,string>>;
export type CameraPose={yaw:number;pitch:number;distance:number;x:number;z:number};
export const overview:CameraPose={yaw:.40,pitch:.61,distance:31,x:0,z:-1.0};
export const clampPose=(p:CameraPose):CameraPose=>({yaw:p.yaw,pitch:Math.max(.26,Math.min(1.21,p.pitch)),distance:Math.max(8,Math.min(38,p.distance)),x:Math.max(-9,Math.min(9,p.x)),z:Math.max(-10,Math.min(8,p.z))});
export function poseFor(id:LandmarkId):CameraPose{
  const l=landmarks.find(l=>l.id===id)!;
  const dx=l.camera[0]-l.point[0],dy=l.camera[1]-1.3,dz=l.camera[2]-l.point[2];
  return clampPose({yaw:Math.atan2(dx,dz),pitch:Math.atan2(dy,Math.hypot(dx,dz)),distance:Math.hypot(dx,dy,dz),x:l.point[0],z:l.point[2]});
}
