"use client";
import dynamic from "next/dynamic";
import { Component, type ReactNode, useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { copy, type Language } from "@/lib/copy";
import TownExperience from "./TownExperience";
import { townCopy } from "@/lib/town";
import type { Stage } from "./BridgeScene";

const BridgeScene=dynamic(()=>import("./BridgeScene"),{ssr:false,loading:()=>null});
class SceneBoundary extends Component<{children:ReactNode;onError:()=>void},{failed:boolean}> {
  state={failed:false};
  static getDerivedStateFromError(){return {failed:true}}
  componentDidCatch(){this.props.onError()}
  render(){return this.state.failed?null:this.props.children}
}
function Spark({className=""}:{className?:string}) {
  return <span aria-hidden="true" className={"spark "+className}>✧</span>;
}
export default function Entrance(){
  const [lang,setLang]=useState<Language>("mn");
  const [stage,setStage]=useState<Stage>("arrival");
  const [inTown,setInTown]=useState(false);
  const [paused,setPaused]=useState(false);
  const [light,setLight]=useState(false);
  const [ready,setReady]=useState(false);
  const [fallback,setFallback]=useState(false);
  const t=copy[lang];
  const page=useRef<HTMLDivElement>(null);
  const intro=useRef<HTMLDivElement>(null);
  const main=useRef<HTMLDivElement>(null);
  const curtain=useRef<HTMLDivElement>(null);
  const complete=useRef<HTMLDivElement>(null);
  const enterButton=useRef<HTMLButtonElement>(null);
  const backButton=useRef<HTMLButtonElement>(null);
  const timeline=useRef<gsap.core.Timeline|null>(null);
  const actualReduced=useRef(false);
  const onReady=useCallback(()=>setReady(true),[]);
  const onError=useCallback(()=>{setFallback(true);setReady(true)},[]);
  useEffect(()=>{
    const mq=window.matchMedia("(prefers-reduced-motion: reduce)");
    const change=()=>{actualReduced.current=mq.matches; if(mq.matches)setPaused(true)};
    change();mq.addEventListener("change",change);
    if(window.matchMedia("(max-width: 700px)").matches)setLight(true);
    try{const c=document.createElement("canvas");const gl=c.getContext("webgl2");if(!gl)onError();else gl.getExtension("WEBGL_lose_context")?.loseContext()}catch{onError()}
    return ()=>mq.removeEventListener("change",change);
  },[onError]);
  useEffect(()=>{document.documentElement.lang=lang},[lang]);
  useEffect(()=>{
    if(ready)return;
    const timer=setTimeout(()=>{onError()},25000);
    return ()=>clearTimeout(timer);
  },[ready,onError]);
  useEffect(()=>{
    if(!ready||stage!=="arrival")return;
    timeline.current?.kill();
    const tl=gsap.timeline({onComplete:()=>setStage("idle")});timeline.current=tl;
    if(paused||actualReduced.current){
      tl.set(intro.current,{autoAlpha:0}).set(main.current,{autoAlpha:1});return ()=>{tl.kill()};
    }
    tl.fromTo(".intro-title",{y:25,opacity:0,filter:"blur(12px)"},{y:0,opacity:1,filter:"blur(0px)",duration:1.05,ease:"power3.out"})
      .fromTo(".intro-sub",{opacity:0},{opacity:1,duration:.55},"-=.65")
      .to(intro.current,{autoAlpha:0,duration:.95,ease:"power2.inOut"},"+=.45")
      .fromTo(main.current,{autoAlpha:0,y:18},{autoAlpha:1,y:0,duration:1.1,ease:"power3.out"},"-=.4");
    return ()=>{tl.kill()};
  },[ready,stage,paused]);
  useEffect(()=>{
    if(stage!=="arrival"||!ready||inTown)return;
    const timer=window.setTimeout(()=>{timeline.current?.kill();gsap.set(intro.current,{autoAlpha:0});gsap.set(main.current,{autoAlpha:1,y:0});setStage("idle")},4200);
    return ()=>window.clearTimeout(timer);
  },[stage,ready,inTown]);
  useEffect(()=>{
    if(stage!=="entering")return;
    const timer=window.setTimeout(()=>{timeline.current?.kill();gsap.set(curtain.current,{opacity:0});setStage("complete")},3600);
    return ()=>window.clearTimeout(timer);
  },[stage]);
  const enter=()=>{
    if(stage!=="idle")return;
    timeline.current?.kill();
    setStage("entering");
    if(paused||actualReduced.current||fallback){setStage("complete");return}
    const tl=gsap.timeline({onComplete:()=>setStage("complete")});timeline.current=tl;
    tl.to(main.current,{autoAlpha:0,y:-15,duration:.6,ease:"power2.in"})
      .fromTo(curtain.current,{opacity:0},{opacity:1,duration:1.1,ease:"power2.inOut"},"+=1.1");
  };
  const reset=()=>{
    timeline.current?.kill();
    gsap.set(curtain.current,{opacity:0});gsap.set(main.current,{y:0,autoAlpha:1});
    setStage("idle");
    requestAnimationFrame(()=>enterButton.current?.focus());
  };
  const replay=()=>{
    if(stage==="arrival")return;
    timeline.current?.kill(); gsap.set(intro.current,{autoAlpha:1});gsap.set(main.current,{autoAlpha:0,y:0});gsap.set(curtain.current,{opacity:0});setStage("arrival")
  };
  useEffect(()=>{
    if(stage==="complete"){
      gsap.set(curtain.current,{opacity:0});
      gsap.fromTo(complete.current,{opacity:0,y:18},{opacity:1,y:0,duration:paused?0:.9,ease:"power3.out"});
      backButton.current?.focus({preventScroll:true});
    }
  },[stage,paused]);
  useEffect(()=>()=>{timeline.current?.kill()},[]);
  useEffect(()=>{
    if(stage==="entering" && paused){timeline.current?.kill();gsap.set(curtain.current,{opacity:0});setStage("complete")}
  },[paused,stage]);
  if(inTown)return <TownExperience lang={lang} setLang={setLang} paused={paused} setPaused={setPaused} light={light} setLight={setLight} initialFallback={fallback} onBack={()=>{setReady(fallback);setStage("arrival");setInTown(false)}}/>;
  return <main ref={page} className={"experience "+(paused?" reduce-motion ":"")+"stage-"+stage+(fallback?" fallback":"")} aria-label={t.chapter}>
    <div className="scene" aria-hidden="true">
      <div className="fallback-world"><div className="fallback-stars"/><div className="fallback-meeting-star">✦</div><div className="fallback-terrace far"/><div className="fallback-bridge"><i/><i/></div><div className="fallback-terrace near"/></div>
      {!fallback && <SceneBoundary onError={onError}><BridgeScene stage={stage} paused={paused} light={light} onReady={onReady}/></SceneBoundary>}
    </div>
    <div className="film-grain" aria-hidden="true"/>
    <div className="veil" aria-hidden="true"/>
    <header className="topbar">
      <button className="wordmark" onClick={replay} title={t.replay} aria-label={t.replay}><span className="brand-mark"><Spark/></span><span>BAYRTSETSEG <small>THE BRIDGE</small></span></button>
      <div className="controls" aria-label={t.controls}>
        <div className="language" aria-label="Language"><button aria-pressed={lang==="mn"} onClick={()=>setLang("mn")}>MN</button><button aria-pressed={lang==="en"} onClick={()=>setLang("en")}>EN</button></div>
        <button className="control" onClick={()=>setPaused(v=>!v)} aria-pressed={paused} aria-label={paused?t.play:t.pause} title={paused?t.play:t.pause}>{paused?<span className="play-icon">▶</span>:<span className="pause-icon" aria-hidden="true"><i/><i/></span>}</button>
        <button className="control graphics" onClick={()=>setLight(v=>!v)} aria-label={t.mode+": "+(light?t.low:t.high)} title={t.mode+": "+(light?t.low:t.high)}><span aria-hidden="true">{light?"◐":"◈"}</span><small>{light?"LOW":"HIGH"}</small></button>
      </div>
    </header>
    <div className="intro" ref={intro} aria-hidden={stage!=="arrival"}>
      <div className="intro-emblem"><span/><Spark/><span/></div>
      <p className="intro-title">Bayrtsetseg</p>
      <p className="intro-sub">The Bridge Between Us</p>
      <div className="intro-load"><span/></div><p className="intro-caption">{t.loading}</p>
      <button className="skip" onClick={()=>{timeline.current?.kill();gsap.set(intro.current,{autoAlpha:0});gsap.set(main.current,{autoAlpha:1});setStage("idle")}}>{t.skip}</button>
    </div>
    <div className="hero" ref={main} aria-hidden={stage==="arrival"||stage==="entering"||stage==="complete"} inert={stage!=="idle"}>
      <div className="hero-copy">
        <div className="chapter-line"><span/><Spark/><span className="chapter-text">{t.chapter}</span></div>
        <h1><span>{t.title}</span><em>{t.title2}</em></h1>
        <p className="recipient">Bayrtsetseg</p>
        <p className="description">{t.subtitle}</p>
        <button ref={enterButton} className="enter-button" onClick={enter}><span className="button-spark">✦</span>{t.enter}<span className="button-orbit" aria-hidden="true">♡</span></button>
        {fallback&&<p className="fallback-note" role="status">{t.fallback}</p>}
      </div>
    </div>
    <div className="enter-status" role="status" aria-live="polite">{stage==="entering"?t.open:""}</div>
    <div className="curtain" ref={curtain} aria-hidden="true"/>
    {stage==="complete"&&<div className="complete" ref={complete}>
      <div className="end-emblem"><Spark/></div>
      <p className="eyebrow">{t.ready}</p>
      <h2>{t.endTitle}</h2>
      <p>{t.endText}</p>
      <button className="enter-button" ref={backButton} onClick={()=>setInTown(true)}><span className="button-spark">✦</span>{townCopy[lang].enter}<span aria-hidden="true" className="button-orbit">♡</span></button><button className="town-threshold-back" onClick={reset}>{t.back}</button>
    </div>}
    <footer className="bottom"><span className="footer-note"><Spark/>{t.note}</span>{stage==="idle"&&<span className="screen-tip">{t.tip}</span>}<button className="replay" onClick={replay} aria-label={t.replay} title={t.replay}>↺</button></footer>
  </main>
}
