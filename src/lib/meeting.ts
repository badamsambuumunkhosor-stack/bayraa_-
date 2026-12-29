export const FORM_ENDPOINT = "https://formspree.io/f/xjyrleeq";
export const TIMEZONE = "Asia/Ulaanbaatar";
export const ACTIVITIES = [
  {id:"coffee",icon:"☕",mn:"Кофе уух",en:"Coffee"},
  {id:"cinema",icon:"🎬",mn:"Кино үзэх",en:"Cinema"},
  {id:"skate",icon:"⛸",mn:"Мөсөн гулгуур",en:"Ice skating"},
  {id:"dinner",icon:"🍽",mn:"Хоол идэх",en:"Dinner"},
  {id:"walk",icon:"🌙",mn:"Хамт алхах",en:"Walk"},
  {id:"bowling",icon:"🎳",mn:"Боулинг",en:"Bowling"},
  {id:"art",icon:"🎨",mn:"Зураг зурах",en:"Painting"},
  {id:"photo",icon:"📷",mn:"Зураг авах",en:"Photos"},
  {id:"book",icon:"📚",mn:"Номын дэлгүүр",en:"Bookshop"},
] as const;
export type ActivityId=typeof ACTIVITIES[number]["id"];
export type Slot={date:string;time:string};
export type Reply="yes"|"later"|"no";
export type Proposal={reply:Reply;slots:Slot[];activities:ActivityId[];place:string;note:string};
export const TIMES=Array.from({length:25},(_,i)=>String(10+Math.floor(i/2)).padStart(2,"0")+":"+ (i%2?"30":"00"));
export const PLACES=[{mn:"Төвийн кафе",en:"City-centre café"},{mn:"Кино театр",en:"Cinema"},{mn:"Хотын төвийн уулзах цэг",en:"City-centre meeting point"},{mn:"Парк / алхах газар",en:"Park / walking spot"}];
export const emptyProposal:Proposal={reply:"yes",slots:[],activities:[],place:"",note:""};
export function todayUB(now:Date=new Date()){
 const p=new Intl.DateTimeFormat("en",{timeZone:TIMEZONE,year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(now);
 const part=(t:string)=>p.find(x=>x.type===t)?.value??"";
 return part("year")+"-"+part("month")+"-"+part("day");
}
export function slotKey(s:Slot){return s.date+" "+s.time}
export function slotEpoch(s:Slot){
 if(!/^\d{4}-\d{2}-\d{2}$/.test(s.date)||!/^([01]\d|2[0-3]):[0-5]\d$/.test(s.time))return NaN;
 const ms=Date.parse(s.date+"T"+s.time+":00+08:00");
 if(!Number.isFinite(ms))return NaN;
 const shifted=new Date(ms+8*3600*1000).toISOString().slice(0,10);
 return shifted===s.date?ms:NaN;
}
export function validSlot(s:Slot,now=Date.now()){return slotEpoch(s)>now}
export function addSlot(slots:Slot[],s:Slot,now=Date.now()){
 if(!validSlot(s,now)||slots.some(x=>slotKey(x)===slotKey(s))||slots.length>=12)return slots;
 return [...slots,s].sort((a,b)=>slotEpoch(a)-slotEpoch(b));
}
export function reorder<T>(list:T[],index:number,change:-1|1){
 const target=index+change;if(index<0||index>=list.length||target<0||target>=list.length)return list;
 const copy=[...list];[copy[index],copy[target]]=[copy[target],copy[index]];return copy;
}
export function isSubmittable(p:Proposal,now=Date.now()){
 return p.reply!=="yes" || (p.slots.length>0&&p.slots.every(s=>validSlot(s,now)));
}
export function payload(p:Proposal,ticket:string){
 const yes=p.reply==="yes";
 const acts=yes?p.activities.map(id=>ACTIVITIES.find(a=>a.id===id)!.mn):[];
 const slots=yes?p.slots.map(slotKey):[];
 return {
  _subject:"Bayrtsetseg — Meeting response",
  response:p.reply==="yes"?"Уулзах санал / Interested":p.reply==="later"?"Дараа бодъё / Maybe later":"Үгүй / No",
  ticket_id:ticket,
  proposed_slots:slots.join("\n"),
  activities:acts.map((a,i)=>i+1+". "+a).join("\n"),
  meeting_place:yes?p.place.trim():"",
  message:p.note.trim(),
  timezone:TIMEZONE,
  status:"Proposal only — not a confirmed date",
 };
}
export type Countdown={days:number;hours:number;minutes:number;seconds:number;arrived:boolean};
export function countdown(s:Slot,now=Date.now()):Countdown{
 const ms=slotEpoch(s);const delta=Number.isFinite(ms)?Math.max(0,Math.ceil((ms-now)/1000)):0;
 return {days:Math.floor(delta/86400),hours:Math.floor(delta%86400/3600),minutes:Math.floor(delta%3600/60),seconds:delta%60,arrived:delta===0};
}
export function formatSlot(s:Slot,lang:"mn"|"en"){
 const date=new Date(slotEpoch(s));
 if(!Number.isFinite(date.getTime()))return slotKey(s);
 if(lang==="mn"){
  const [y,m,d]=s.date.split("-");
  const day=new Date(s.date+"T00:00:00Z").getUTCDay();
  return y+" оны "+Number(m)+" сарын "+Number(d)+" • "+["Ням","Даваа","Мягмар","Лхагва","Пүрэв","Баасан","Бямба"][day]+" • "+s.time;
 }
 return new Intl.DateTimeFormat("en-GB",{timeZone:TIMEZONE,weekday:"short",year:"numeric",month:"short",day:"numeric",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).format(date);
}
export async function submitProposal(p:Proposal,ticket:string,fetcher:typeof fetch=fetch){
 if(!isSubmittable(p))throw new Error("invalid proposal");
 const res=await fetcher(FORM_ENDPOINT,{method:"POST",headers:{"Content-Type":"application/json","Accept":"application/json"},body:JSON.stringify(payload(p,ticket))});
 if(!res.ok)throw new Error("Formspree submission failed ("+res.status+")");
 return true;
}
