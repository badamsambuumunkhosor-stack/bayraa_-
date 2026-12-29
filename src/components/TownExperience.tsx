"use client";
import dynamic from "next/dynamic";
import DatePlanner from "./DatePlanner";
import Chapters from "./Chapters";
import {Component,type ReactNode,useCallback,useEffect,useRef,useState,type PointerEvent} from "react";
import {type Language,copy} from "@/lib/copy";
import {landmarks,townCopy,overview,poseFor,clampPose,type LandmarkId,type CameraPose} from "@/lib/town";
const TownScene=dynamic(()=>import("./TownScene"),{ssr:false,loading:()=>null});
type Props={lang:Language;setLang:(value:Language)=>void;paused:boolean;setPaused:(value:boolean)=>void;light:boolean;setLight:(value:boolean)=>void;initialFallback:boolean;onBack:()=>void};
class Boundary extends Component<{children:ReactNode;onError:()=>void},{failed:boolean}>{
 state={failed:false};static getDerivedStateFromError(){return {failed:true}}componentDidCatch(){this.props.onError()}render(){return this.state.failed?null:this.props.children}
}
export default function TownExperience({lang,setLang,paused,setPaused,light,setLight,initialFallback,onBack}:Props){
 const t=townCopy[lang],g=copy[lang];
 const [planner,setPlanner]=useState(false);
 const [chapter,setChapter]=useState<LandmarkId|null>(null);
 const [selected,setSelected]=useState<LandmarkId|null>(null);
 const [pose,setPose]=useState<CameraPose>({...overview});
 const [tour,setTour]=useState(!paused);
 const [fallback,setFallback]=useState(initialFallback);
 const [ready,setReady]=useState(initialFallback);
 const [visited,setVisited]=useState<LandmarkId[]>([]);
 const lastDrag=useRef(0);
 const pointer=useRef<{id:number;x:number;y:number;startX:number;startY:number;moved:boolean}|null>(null);
 const main=useRef<HTMLElement>(null);
 const onReady=useCallback(()=>setReady(true),[]);
 const onError=useCallback(()=>{setFallback(true);setReady(true)},[]);
 const visit=useCallback((id:LandmarkId,automatic=false)=>{
   if(!automatic)setTour(false);
   setSelected(id);setPose(poseFor(id));
   setVisited(v=>v.includes(id)?v:[...v,id]);
 },[]);
 const showOverview=()=>{setTour(false);setSelected(null);setPose({...overview})};
 const index=landmarks.findIndex(l=>l.id===selected);
 const step=(delta:number,automatic=false)=>{
   const i=index<0?(delta>0?0:landmarks.length-1):(index+delta+landmarks.length)%landmarks.length;
   visit(landmarks[i].id,automatic);
 };
 useEffect(()=>{main.current?.focus({preventScroll:true});return ()=>{document.body.style.cursor=""}},[]);
 useEffect(()=>{if(!ready){const id=window.setTimeout(onError,25000);return ()=>window.clearTimeout(id)}},[ready,onError]);
 useEffect(()=>{
   if(!tour||paused||!ready)return;
   const id=window.setTimeout(()=>{const i=index<0?0:(index+1)%landmarks.length;visit(landmarks[i].id,true)},index<0?4300:9300);
   return ()=>window.clearTimeout(id);
 },[tour,paused,ready,index,visit]);
 const move=useCallback((change:Partial<CameraPose>|((p:CameraPose)=>CameraPose))=>{
   setTour(false);setPose(p=>clampPose(typeof change==="function"?change(p):{...p,...change}));
 },[]);
 useEffect(()=>{
   const key=(e:KeyboardEvent)=>{
     if(planner||chapter||e.altKey||e.ctrlKey||e.metaKey||e.repeat&&e.key==="Escape")return;
     if(e.target instanceof HTMLInputElement||e.target instanceof HTMLTextAreaElement)return;
     const k=e.key.toLowerCase();
     if("wasd".includes(k)&&k.length===1||["arrowleft","arrowright","arrowup","arrowdown","+","-","="].includes(k)){
       e.preventDefault();move(p=>{
         if(k==="arrowleft"||k==="arrowright")return {...p,yaw:p.yaw+(k==="arrowleft"?-.12:.12)};
         if(k==="arrowup"||k==="arrowdown")return {...p,pitch:p.pitch+(k==="arrowup"?.07:-.07)};
         if(k==="+"||k==="="||k==="-")return {...p,distance:p.distance+(k==="-"?1.1:-1.1)};
         const forward=k==="w"?1:k==="s"?-1:0,right=k==="d"?1:k==="a"?-1:0;
         return {...p,x:p.x+(-Math.sin(p.yaw)*forward+Math.cos(p.yaw)*right)*.65,z:p.z+(-Math.cos(p.yaw)*forward-Math.sin(p.yaw)*right)*.65}
       });
     }
   };
   window.addEventListener("keydown",key);return ()=>window.removeEventListener("keydown",key);
 },[move,planner,chapter]);
 const down=(e:PointerEvent<HTMLDivElement>)=>{if(e.button!==0)return;main.current?.focus({preventScroll:true});pointer.current={id:e.pointerId,x:e.clientX,y:e.clientY,startX:e.clientX,startY:e.clientY,moved:false}};
 const drag=(e:PointerEvent<HTMLDivElement>)=>{
   const p=pointer.current;if(!p||p.id!==e.pointerId)return;
   if(!p.moved&&Math.hypot(e.clientX-p.startX,e.clientY-p.startY)<5)return;
   if(!p.moved){p.moved=true;try{e.currentTarget.setPointerCapture(e.pointerId)}catch{}}
   const dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;lastDrag.current=performance.now();
   move(c=>({...c,yaw:c.yaw-dx*.0065,pitch:c.pitch+dy*.0045}));
 };
 const up=(e:PointerEvent<HTMLDivElement>)=>{if(pointer.current?.moved)lastDrag.current=performance.now();pointer.current=null;if(e.currentTarget.hasPointerCapture(e.pointerId))e.currentTarget.releasePointerCapture(e.pointerId)};
 const current=selected?landmarks.find(l=>l.id===selected):null;
 return <main ref={main} tabIndex={-1} className={"town "+(paused?"reduce-motion ":"")+(fallback?"town-fallback":"")} aria-label={t.title}>
   <div className="town-backdrop" aria-hidden="true"/>
   {fallback&&<div className="town-silhouette" aria-hidden="true"><div className="silhouette-moon">✦</div><div className="silhouette-snow"/>{[8,24,42,61,76].map((left,i)=><div key={i} className={"silhouette-house house-"+i} style={{left:left+"%"}}><i/><b/><span/></div>)}{[1,18,36,56,91].map((left,i)=><div key={i} className="silhouette-tree" style={{left:left+"%",height:(80+i%3*22)+"px"}}/>)}</div>}
   {!fallback&&<div className="town-canvas" onPointerDown={down} onPointerMove={drag} onPointerUp={up} onPointerCancel={up} onPointerLeave={e=>{if(!pointer.current?.moved)up(e)}} onWheel={e=>move(p=>({...p,distance:p.distance+Math.sign(e.deltaY)*1.35}))}>
     <Boundary onError={onError}><TownScene pose={pose} paused={paused} light={light} selected={selected} onVisit={id=>{if(performance.now()-lastDrag.current>250)visit(id)}} onReady={onReady}/></Boundary>
   </div>}
   <div className="town-vignette" aria-hidden="true"/>
   <header className="town-top">
     <button className="wordmark" onClick={onBack} title={t.back} aria-label={t.back}><span className="brand-mark">♡</span><span>BAYRTSETSEG<small>THE BRIDGE BETWEEN US</small></span></button>
     <div className="controls">
       <div className="language" aria-label="Language"><button aria-pressed={lang==="mn"} onClick={()=>setLang("mn")}>MN</button><button aria-pressed={lang==="en"} onClick={()=>setLang("en")}>EN</button></div>
       <button className="control" onClick={()=>setPaused(!paused)} aria-pressed={paused} aria-label={paused?g.play:g.pause} title={paused?g.play:g.pause}>{paused?<span className="play-icon">▶</span>:<span className="pause-icon" aria-hidden="true"><i/><i/></span>}</button>
       {!fallback&&<button className="control graphics" onClick={()=>setLight(!light)} title={g.mode} aria-label={g.mode+": "+(light?g.low:g.high)}><span aria-hidden="true">{light?"◐":"◈"}</span><small>{light?"LOW":"HIGH"}</small></button>}
     </div>
   </header>
   <section className="town-introduction">
     <div className="chapter-line"><span/><span className="spark">✧</span><span className="chapter-text">{t.phase}</span></div>
     <h1>{t.title}<span className="town-title-mark">.</span></h1><p>{t.subtitle}</p>
     <div className="town-mode" role="group" aria-label={lang==="mn"?"Аяллын горим":"Tour mode"}>
       <button className={tour?"active":""} aria-pressed={tour} onClick={()=>{setTour(true);if(paused)setPaused(false)}}><span aria-hidden="true">◉</span> {t.tour}</button>
       <button className={!tour?"active":""} aria-pressed={!tour} onClick={()=>setTour(false)}><span aria-hidden="true">✧</span> {t.free}</button>
     </div>
   </section>
   <section className="town-map-panel" aria-label={t.map}>
     <div className="town-map-head"><span>{t.map}</span><button onClick={showOverview} title={t.overview} aria-label={t.overview}>⌖</button></div>
     <div className="town-map" role="group" aria-label={t.locations}>
       <div className="map-island"><div className="map-road map-v"/><div className="map-road map-h"/><div className="map-ring"/><div className="map-entry" aria-hidden="true">♡</div>
         {landmarks.map(l=><button key={l.id} title={l[lang].name} aria-label={l[lang].name} aria-pressed={selected===l.id} className={"map-point "+(selected===l.id?"active":"")+(visited.includes(l.id)?" visited":"")} style={{left:(50+l.point[0]*3.8)+"%",top:(50+l.point[2]*3.5)+"%"}} onClick={()=>visit(l.id)}>{l.icon}</button>)}
       </div>
     </div>
     <div className="town-map-caption"><span>{visited.length}/{landmarks.length} {lang==="mn"?"газар":"visited"}</span><div className="map-progress"><i style={{width:visited.length/landmarks.length*100+"%"}}/></div></div>
     {fallback&&<button className="retry3d" onClick={()=>{setReady(false);setFallback(false)}}>{lang==="mn"?"3D дахин турших":"Try 3D again"}</button>}
   </section>
   <div className="town-bottom">
     <section className="town-detail" aria-live="polite">
       <div className="town-detail-icon">{current?.icon??"✦"}</div>
       <div><h2>{current?.[lang].name??t.title}</h2><p>{current?.[lang].description??(lang==="mn"?"Хүссэн газраа сонгоод хоттой танилцаарай.": "Choose a place and discover the town.")}</p></div>
       <div className="town-step"><button onClick={()=>step(-1)} title={t.prev} aria-label={t.prev}>‹</button><button onClick={()=>step(1)} title={t.next} aria-label={t.next}>›</button></div>
     </section>
     <nav className="town-landmarks" aria-label={t.locations}>
       {landmarks.map(l=><button key={l.id} aria-pressed={selected===l.id} className={selected===l.id?"active":""} onClick={()=>visit(l.id)}><span className="landmark-icon">{l.icon}</span><span>{l[lang].name}</span>{visited.includes(l.id)&&<span className="visited-check" aria-label={lang==="mn"?"Үзсэн":"Visited"}>✓</span>}</button>)}
     </nav>
     <div className="town-actions"><button className="town-open-place" type="button" disabled={!selected} onClick={()=>{if(selected){setTour(false);setChapter(selected)}}}>{lang==="mn"?"✧ Энэ газрыг нээх":"✧ Enter this place"}</button><button className="town-plan" type="button" onClick={()=>{setTour(false);setPlanner(true)}}>{lang==="mn"?"♡ Уулзах өдрөө сонгох":"♡ Plan our meeting"}</button></div>
     <div className="town-footer"><button onClick={onBack} className="town-back">{t.back}</button><span className="town-tip">{fallback?t.fallback:<><span className="desktop-tip">{t.explore}</span><span className="mobile-tip">{t.exploreMobile}</span></>}</span></div>
   </div>
   {!fallback&&<div className="camera-tools" aria-label={t.free}><button onClick={()=>move(p=>({...p,yaw:p.yaw-.25}))} aria-label={t.rotateLeft} title={t.rotateLeft}>⟲</button><button onClick={()=>move(p=>({...p,yaw:p.yaw+.25}))} aria-label={t.rotateRight} title={t.rotateRight}>⟳</button><button onClick={()=>move(p=>({...p,distance:p.distance-2}))} aria-label={t.zoomIn} title={t.zoomIn}>+</button><button onClick={()=>move(p=>({...p,distance:p.distance+2}))} aria-label={t.zoomOut} title={t.zoomOut}>−</button><button onClick={showOverview} aria-label={t.overview} title={t.overview}>⌖</button></div>}
   {!ready&&<div className="town-loading" role="status"><span>✦</span>{t.loading}</div>}
   {chapter&&<Chapters key={chapter} lang={lang} chapter={chapter} paused={paused} onClose={()=>setChapter(null)} onPlan={()=>{setChapter(null);setPlanner(true)}}/>}
   <DatePlanner lang={lang} open={planner} paused={paused} onClose={()=>setPlanner(false)}/>
 </main>
}
