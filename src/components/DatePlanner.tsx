"use client";
import {useEffect,useRef,useState} from "react";
import type {Language} from "@/lib/copy";
import {ACTIVITIES,PLACES,TIMES,addSlot,slotKey,validSlot,todayUB,formatSlot,reorder,submitProposal,isSubmittable,countdown,slotEpoch,type Proposal,type Reply,type Slot,type ActivityId} from "@/lib/meeting";
type Props={lang:Language;open:boolean;paused:boolean;onClose:()=>void};
const storageKey="bridge-confirmed-slot-v1";
const blank=():Proposal=>({reply:"yes",slots:[],activities:[],place:"",note:""});
function Celebration({paused}:{paused:boolean}){
 return <div className={"finale-sparkles"+(paused?" still":"")} aria-hidden="true">{[0,1,2].map(i=><span className={"firework burst-"+i} key={"burst"+i}>{Array.from({length:12},(_,j)=><b key={j} style={{"--angle":j*30+"deg"} as React.CSSProperties}/>)}</span>)}{Array.from({length:24},(_,i)=><i key={i} style={{"--x":(i*37%100)+"%","--delay":(i%9)*.13+"s","--spin":(i%2?1:-1)*(60+i*9)+"deg","--color":i%3===0?"#f3c1ed":i%3===1?"#f1cb8c":"#d7b5ff"} as React.CSSProperties}>{i%4===0?"✧":i%4===1?"♡":"•"}</i>)}</div>
}
export default function DatePlanner({lang,open,paused,onClose}:Props){
 const mn=lang==="mn",tr=(a:string,b:string)=>mn?a:b;
 const dialog=useRef<HTMLDialogElement>(null),inFlight=useRef(false);
 const [proposal,setProposal]=useState<Proposal>(blank);
 const [day,setDay]=useState(""),[time,setTime]=useState("");
 const [consent,setConsent]=useState(false);
 const [sending,setSending]=useState(false),[sent,setSent]=useState(false);
 const [status,setStatus]=useState<"idle"|"error"|"copied"|"copyerror">("idle");
 const [ticket,setTicket]=useState("");
 const [confirmed,setConfirmed]=useState<Slot|null>(null);
 const [confirmationKey,setConfirmationKey]=useState("");
 const [agreed,setAgreed]=useState(false);
 const [storageError,setStorageError]=useState(false);
 const [now,setNow]=useState(0);
 useEffect(()=>{
  const d=dialog.current;if(!d)return;
  if(open&&!d.open)d.showModal();else if(!open&&d.open)d.close();
 },[open]);
 useEffect(()=>{
  setNow(Date.now());
  try{const value=localStorage.getItem(storageKey);if(value){const saved=JSON.parse(value) as Slot;if(Number.isFinite(slotEpoch(saved)))setConfirmed(saved)}}catch{}
 },[]);
 useEffect(()=>{if(!open)return;setNow(Date.now());const id=window.setInterval(()=>setNow(Date.now()),1000);return ()=>window.clearInterval(id)},[open]);
 const update=(patch:Partial<Proposal>)=>{setProposal(p=>({...p,...patch}));setConsent(false);setStatus("idle")};
 const chooseReply=(reply:Reply)=>update({reply});
 const chosen=proposal.reply==="yes";
 const validCandidate=!!day&&!!time&&validSlot({date:day,time},now||Date.now())&&!proposal.slots.some(s=>slotKey(s)===day+" "+time)&&proposal.slots.length<12;
 const add=()=>{if(!validCandidate)return;update({slots:addSlot(proposal.slots,{date:day,time})});setTime("")};
 const toggleActivity=(id:ActivityId)=>update({activities:proposal.activities.includes(id)?proposal.activities.filter(a=>a!==id):[...proposal.activities,id]});
 const activityName=(id:ActivityId)=>ACTIVITIES.find(a=>a.id===id)?.[lang]??id;
 const summary=()=>[
  ticket?tr("Тасалбар: ","Ticket: ")+ticket:tr("Ноорог · Уулзалтын санал","Draft · Meeting proposal"),
  tr("Хариулт: ","Response: ")+(chosen?tr("Тэгье","Yes"):proposal.reply==="later"?tr("Дараа бодъё","Maybe later"):tr("Үгүй","No")),
  ...(chosen?[...proposal.slots.map(s=>formatSlot(s,lang)),...proposal.activities.map((a,i)=>(i+1)+". "+activityName(a)),tr("Байршил: ","Place: ")+(proposal.place||tr("Хараахан сонгоогүй","Not chosen"))]:[]),
  ...(proposal.note?[tr("Зурвас: ","Note: ")+proposal.note]:[]),tr("Улаанбаатарын цаг · Баталгаажсан уулзалт биш","Ulaanbaatar time · Not a confirmed booking")
 ].join("\n");
 const send=async()=>{
  if(!consent||!isSubmittable(proposal)||inFlight.current||sent)return;
  const id=ticket||"US-"+(typeof crypto.randomUUID==="function"?crypto.randomUUID().slice(0,8).toUpperCase():Date.now().toString(36).toUpperCase());
  inFlight.current=true;setSending(true);setStatus("idle");setTicket(id);
  try{await submitProposal(proposal,id);setSent(true);}
  catch{setStatus("error")}
  finally{inFlight.current=false;setSending(false)}
 };
 const copyTicket=async()=>{try{await navigator.clipboard.writeText(summary());setStatus("copied")}catch{setStatus("copyerror")}};
 const saveConfirmed=()=>{
  const slot=proposal.slots.find(s=>slotKey(s)===confirmationKey);
  if(!slot||!agreed||!validSlot(slot))return;
  setConfirmed(slot);setAgreed(false);setStorageError(false);
  try{localStorage.setItem(storageKey,JSON.stringify(slot))}catch{setStorageError(true)}
 };
 const clearConfirmed=()=>{setConfirmed(null);try{localStorage.removeItem(storageKey)}catch{}};
 const restart=()=>{if(inFlight.current)return;setProposal(blank());setDay("");setTime("");setConsent(false);setSent(false);setTicket("");setStatus("idle");setConfirmationKey("");setAgreed(false)};
 const remaining=confirmed?countdown(confirmed,now||Date.now()):null;
 return <dialog ref={dialog} className={"meeting-dialog"+(paused?" motion-off":"")} onCancel={e=>{e.preventDefault();onClose()}} aria-labelledby="meeting-title">
  <div className="meeting-shell">
   <header className="meeting-top"><div className="meeting-brand"><span>♡</span><div>THE BRIDGE BETWEEN US<small>OUR FIRST MEETING</small></div></div><button className="meeting-icon" type="button" onClick={onClose} aria-label={tr("Хаах","Close")}>×</button></header>
   <div className="meeting-hero"><span className="meeting-kicker">✧ {tr("БИДНИЙ УУЛЗАЛТ","A DAY FOR US")}</span><h1 id="meeting-title">{sent?(chosen?tr("Нэгэн сайхан эхлэл.","A lovely beginning."):tr("Хариулт өгсөнд баярлалаа.","Thank you for answering.")):tr("Хамтдаа өнгөрүүлэх өдөр.","A day to remember.")}</h1><p>{sent?tr("Таны хариултыг Formspree хүлээн авлаа.","Formspree accepted your response."):tr("Хүссэнээрээ сонгоорой. Яарах шаардлагагүй.","Choose what feels right for you. There is no rush.")}</p></div>
   {confirmed&&remaining&&<section className="meeting-countdown"><small>{tr("ХАРИЛЦАН ТОХИРСОН УУЛЗАЛТ","MUTUALLY AGREED MEETING")}</small><h2>{formatSlot(confirmed,lang)}</h2><div className="countdown-grid">{([[remaining.days,tr("Өдөр","Days")],[remaining.hours,tr("Цаг","Hours")],[remaining.minutes,tr("Минут","Minutes")],[remaining.seconds,tr("Секунд","Seconds")]] as const).map(([n,l])=><div key={l}><strong>{String(n).padStart(2,"0")}</strong><span>{l}</span></div>)}</div><p>{remaining.arrived?tr("Товлосон мөч ирлээ!","The moment has arrived!"):tr("Зөвхөн энэ төхөөрөмж дээр хадгалсан тоолол.","Countdown saved on this device only.")}</p><button className="meeting-text" onClick={clearConfirmed}>{tr("Товыг арилгах","Clear date")}</button></section>}
   {!sent?<div className="meeting-layout">
    <fieldset disabled={sending} className="meeting-form">
     <section className="meeting-section"><h2>{tr("Хамт уулзах уу?","Shall we meet?")}</h2><div className="reply-options">{([["yes",tr("Тэгье","Yes")],["later",tr("Дараа бодъё","Maybe later")],["no",tr("Үгүй","No")]] as const).map(([v,l])=><button key={v} type="button" aria-pressed={proposal.reply===v} onClick={()=>chooseReply(v)}>{l}</button>)}</div></section>
     {chosen&&<>
      <section className="meeting-section"><div className="section-head"><h2>{tr("Өдөр, цаг","Date & time")}</h2><span>UBT · UTC+8</span></div><label className="meeting-label">{tr("Өдөр сонгох","Choose a date")}<input type="date" min={todayUB(new Date(now||Date.now()))} value={day} onChange={e=>setDay(e.target.value)}/></label>
       <p className="field-hint">{tr("Өөрт тохирох хэд хэдэн өдөр, цагийг нэмж болно.","Add several options that work for you.")}</p>
       <div className="time-grid">{TIMES.map(t=><button type="button" key={t} aria-pressed={time===t} disabled={!!day&&!validSlot({date:day,time:t},now||Date.now())} onClick={()=>setTime(t)}>{t}</button>)}</div>
       <div className="meeting-time-row"><label className="meeting-label">{tr("Өөр цаг","Custom time")}<input type="time" value={time} onChange={e=>setTime(e.target.value)}/></label><button type="button" className="meeting-primary compact" disabled={!validCandidate} onClick={add}>{tr("Өдөр, цаг нэмэх","Add date & time")} +</button></div>
       {proposal.slots.length>0&&<ul className="slot-list">{proposal.slots.map(s=><li key={slotKey(s)}><span>{formatSlot(s,lang)}</span><button type="button" className="meeting-icon" aria-label={tr("Устгах","Remove")+" "+slotKey(s)} onClick={()=>update({slots:proposal.slots.filter(x=>slotKey(x)!==slotKey(s))})}>×</button></li>)}</ul>}
      </section>
      <section className="meeting-section"><h2>{tr("Хамт юу хийх вэ?","What shall we do?")}</h2><div className="activity-grid">{ACTIVITIES.map(a=><button key={a.id} type="button" aria-pressed={proposal.activities.includes(a.id)} onClick={()=>toggleActivity(a.id)}><span>{a.icon}</span>{a[lang]}</button>)}</div>
       {proposal.activities.length>0&&<ol className="activity-order">{proposal.activities.map((id,i)=><li key={id}><span>{i+1}. {activityName(id)}</span><button disabled={i===0} type="button" aria-label={tr("Дээш зөөх","Move up")+" "+activityName(id)} onClick={()=>update({activities:reorder(proposal.activities,i,-1)})}>↑</button><button disabled={i===proposal.activities.length-1} type="button" aria-label={tr("Доош зөөх","Move down")+" "+activityName(id)} onClick={()=>update({activities:reorder(proposal.activities,i,1)})}>↓</button></li>)}</ol>}
      </section>
      <section className="meeting-section"><h2>{tr("Уулзах байршил","Meeting place")}</h2><div className="place-options">{PLACES.map(p=><button key={p.en} type="button" aria-pressed={proposal.place===p[lang]} onClick={()=>update({place:p[lang]})}>{p[lang]}</button>)}</div><label className="meeting-label">{tr("Газрын нэр, хаяг эсвэл өөр санал","Place name, address or your own idea")}<input value={proposal.place} maxLength={200} onChange={e=>update({place:e.target.value})} placeholder={tr("Өөрийн хүссэн газар","A place of your choice")}/></label></section>
     </>}
     <section className="meeting-section"><label className="meeting-label">{tr("Нэмэлт зурвас (заавал биш)","A little note (optional)")}<textarea value={proposal.note} maxLength={1000} rows={3} onChange={e=>update({note:e.target.value})} placeholder={tr("Хэлэхийг хүссэн зүйл байвал…","Anything you would like to say…")}/></label></section>
    </fieldset>
    <aside className="meeting-review"><Ticket lang={lang} proposal={proposal} ticket={ticket} sent={false}/><div className="meeting-consent"><label><input type="checkbox" checked={consent} disabled={sending} onChange={e=>setConsent(e.target.checked)}/><span>{tr("Дээрх мэдээллийг Formspree-ээр дамжуулан badamsambuumunkhosor@gmail.com хаягт илгээхийг зөвшөөрч байна.","I agree to share the information above with badamsambuumunkhosor@gmail.com through Formspree.")}</span></label></div>
     <button className="meeting-primary" disabled={sending||!consent||!isSubmittable(proposal,now||Date.now())} onClick={send}>{sending?tr("Илгээж байна…","Sending…"):tr("Хариултаа илгээх","Send my response")+" ♡"}</button>
     <button className="meeting-secondary" onClick={copyTicket} disabled={sending}>{tr("Төлөвлөгөөг хуулах","Copy proposal")}</button>
     <p className="meeting-status" role="status">{status==="error"?tr("Илгээж чадсангүй. Интернет болон Formspree тохиргоогоо шалгаад дахин оролдоорой.","Submission failed. Check your connection and Formspree settings, then retry."):status==="copied"?tr("Хуулсан.","Copied."):status==="copyerror"?tr("Тасалбараа гараар хуулна уу.","Please copy the ticket manually."):chosen&&proposal.slots.length===0?tr("Дор хаяж нэг ирээдүйн өдөр, цаг нэмээрэй.","Add at least one future date and time."):""}</p>
     <p className="field-hint">{tr("Илгээсэн санал бол баталгаажсан уулзалт биш. Хоёулаа тохиролцсоны дараа тоолол эхлүүлнэ.","A submitted proposal is not a confirmed meeting. Start the countdown only after you both agree.")}</p>
    </aside>
   </div>:<div className="meeting-sent">
    {chosen&&<Celebration paused={paused}/>}
    <div className="sent-medallion">{chosen?"♡":"✓"}</div><h2>{chosen?tr("Санал илгээгдлээ!","Proposal submitted!"):tr("Хариулт илгээгдлээ.","Response submitted.")}</h2><p>{tr("Хариултыг Formspree амжилттай хүлээн авсан. Имэйл inbox-д хүрсэн эсэхийг эндээс батлах боломжгүй.","Formspree accepted the response. Inbox delivery cannot be verified here.")}</p>
    <Ticket lang={lang} proposal={proposal} ticket={ticket} sent/>
    <button className="meeting-secondary" onClick={copyTicket}>{tr("Тасалбар хуулах","Copy ticket")}</button>
    {chosen&&<section className="meeting-confirm"><h2>{tr("Хоёулаа тохирсон үед","When you both agree")}</h2><p>{tr("Бодитоор харилцан тохирсон өдөр, цагийг сонго. Энэ нь зөвхөн энэ төхөөрөмжийн хувийн тоолол байна.","Select the date and time you have actually agreed on together. This countdown is local to this device.")}</p><label className="meeting-label">{tr("Тохирсон өдөр, цаг","Agreed date and time")}<select value={confirmationKey} onChange={e=>{setConfirmationKey(e.target.value);setAgreed(false)}}><option value="">{tr("Сонгох","Choose")}</option>{proposal.slots.filter(s=>validSlot(s,now||Date.now())).map(s=><option key={slotKey(s)} value={slotKey(s)}>{formatSlot(s,lang)}</option>)}</select></label><label className="confirm-check"><input type="checkbox" checked={agreed} disabled={!confirmationKey} onChange={e=>setAgreed(e.target.checked)}/>{tr("Энэ өдөр, цагийг бид хоёр харилцан тохирсон.","We have both agreed to this date and time.")}</label><button className="meeting-primary" disabled={!agreed||!confirmationKey} onClick={saveConfirmed}>{tr("Тоолол эхлүүлэх","Start countdown")}</button>{storageError&&<p className="field-hint">{tr("Төхөөрөмжид хадгалж чадсангүй. Одоогийн session-д л харагдана.","Could not save to this device. Visible in this session only.")}</p>}</section>}
    <p role="status">{status==="copied"?tr("Хуулсан.","Copied."):status==="copyerror"?tr("Гараар хуулна уу.","Please copy manually."):""}</p><div className="sent-actions"><button className="meeting-secondary" onClick={restart}>{tr("Шинэ хариулт бэлтгэх","Prepare a new response")}</button><button className="meeting-primary" onClick={onClose}>{tr("Хот руу буцах","Return to town")}</button></div>
   </div>}
  </div>
 </dialog>
}
function Ticket({lang,proposal,ticket,sent}:{lang:Language;proposal:Proposal;ticket:string;sent:boolean}){
 const mn=lang==="mn",tr=(a:string,b:string)=>mn?a:b,yes=proposal.reply==="yes";
 return <article className="lux-ticket"><div className="ticket-top"><span>✦</span><small>OUR DATE TICKET</small><span>✦</span></div><h2>Bayrtsetseg <em>♡</em></h2><div className="ticket-state">{sent?tr("ХҮЛЭЭН АВСАН ХАРИУЛТ","RESPONSE SUBMITTED"):tr("НООРОГ · САНАЛ","DRAFT · PROPOSAL")}</div><div className="ticket-rule"/><h3>{yes?tr("Уулзах санал","Our meeting proposal"):proposal.reply==="later"?tr("Дараа бодъё","Maybe later"):tr("Үгүй","No")}</h3>{yes&&<><div className="ticket-slots">{proposal.slots.length?proposal.slots.map(s=><p key={slotKey(s)}>{formatSlot(s,lang)}</p>):<p>{tr("Өдөр, цаг сонгоогүй","Date and time not chosen")}</p>}</div>{proposal.activities.length>0&&<ol>{proposal.activities.map(id=><li key={id}>{ACTIVITIES.find(a=>a.id===id)?.[lang]}</li>)}</ol>}{proposal.place&&<p className="ticket-place">{proposal.place}</p>}</>}{proposal.note&&<blockquote>{proposal.note}</blockquote>}<div className="ticket-rule"/><footer><span>{ticket||"DRAFT"}</span><span>{tr("Улаанбаатар","Ulaanbaatar")}</span></footer></article>
}
