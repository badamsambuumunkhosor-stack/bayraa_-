"use client";
import {useRef} from "react";
import {useFrame} from "@react-three/fiber";
import type {Group} from "three";
const clamp=(v:number)=>Math.max(0,Math.min(1,v));
const ease=(v:number)=>{const x=clamp(v);return x*x*(3-2*x)};
function Figure({coat,scarf,hair,side,paused}:{coat:string;scarf:string;hair:string;side:-1|1;paused:boolean}){
 const root=useRef<Group>(null),arms=useRef<(Group|null)[]>([]),legs=useRef<(Group|null)[]>([]),time=useRef(0);
 useFrame((_,dt)=>{
  if(!paused)time.current=(time.current+Math.min(dt,.05))%14;
  const t=time.current,approach=ease(t/4.5),leave=ease((t-11)/2.8);
  const embrace=ease((t-4.1)/1.5)*(1-ease((t-10.2)/1.2));
  const walk=(1-embrace)*(t<4.5||t>11?1:0);
  if(root.current){root.current.position.x=side*(2.5-2.16*approach+2.16*leave);root.current.position.y=.035+Math.abs(Math.sin(t*8))*.04*walk;root.current.rotation.y=-side*Math.PI/2;root.current.rotation.z=-side*.075*embrace;}
  for(let i=0;i<2;i++){
   const a=arms.current[i],l=legs.current[i],sign=i===0?-1:1;
   if(a){a.rotation.x=-1.18*embrace+Math.sin(t*8+sign*Math.PI/2)*.28*walk;a.rotation.z=sign*(.15+.52*embrace);}
   if(l)l.rotation.x=Math.sin(t*8+sign*Math.PI/2)*.35*walk;
  }
 });
 return <group ref={root} position={[side*2.5,0,0]} rotation={[0,-side*Math.PI/2,0]}>
  <mesh position={[0,.86,0]}><capsuleGeometry args={[.28,.48,8,16]}/><meshStandardMaterial color={coat} roughness={.78}/></mesh>
  <mesh position={[0,.67,0]}><cylinderGeometry args={[.27,.36,.25,14]}/><meshStandardMaterial color={coat}/></mesh>
  <mesh position={[0,1.27,0]}><torusGeometry args={[.22,.085,8,24]}/><meshStandardMaterial color={scarf}/></mesh>
  <mesh position={[.13,1.07,.25]} rotation={[0,0,.12]}><boxGeometry args={[.13,.35,.06]}/><meshStandardMaterial color={scarf}/></mesh>
  <mesh position={[0,1.59,.02]}><sphereGeometry args={[.29,24,18]}/><meshStandardMaterial color="#edbdac" roughness={.82}/></mesh>
  <mesh position={[0,1.72,-.045]} scale={[1.04,.75,1.02]}><sphereGeometry args={[.297,24,16]}/><meshStandardMaterial color={hair} roughness={.8}/></mesh>
  <mesh position={[0,1.89,-.035]}><sphereGeometry args={[.1,12,10]}/><meshStandardMaterial color={scarf}/></mesh>
  {[-1,1].map((s,i)=><group key={s}>
   <mesh position={[s*.108,1.60,.27]}><sphereGeometry args={[.028,10,8]}/><meshBasicMaterial color="#2b1c30"/></mesh>
   <mesh position={[s*.17,1.52,.237]} scale={[1,.50,.25]}><sphereGeometry args={[.065,10,8]}/><meshStandardMaterial color="#d68c99"/></mesh>
   <group ref={v=>{arms.current[i]=v}} position={[s*.275,1.07,.03]} rotation={[0,0,s*.18]}>
    <mesh position={[0,-.19,0]}><capsuleGeometry args={[.09,.29,5,10]}/><meshStandardMaterial color={coat}/></mesh>
    <mesh position={[0,-.42,.015]}><sphereGeometry args={[.105,12,10]}/><meshStandardMaterial color={scarf}/></mesh>
   </group>
   <group ref={v=>{legs.current[i]=v}} position={[s*.13,.61,0]}>
    <mesh position={[0,-.23,0]}><capsuleGeometry args={[.10,.32,5,10]}/><meshStandardMaterial color="#392b4b"/></mesh>
    <mesh position={[0,-.50,.075]} scale={[1,.65,1.6]}><sphereGeometry args={[.135,12,10]}/><meshStandardMaterial color="#271e35"/></mesh>
   </group>
  </group>)}
  {[.75,.91,1.07].map(y=><mesh key={y} position={[0,y,.285]}><sphereGeometry args={[.034,8,8]}/><meshStandardMaterial color="#d8b37d" metalness={.65}/></mesh>)}
 </group>;
}
export default function Couple({paused}:{paused:boolean}){
 const heart=useRef<Group>(null),t=useRef(0);
 useFrame((_,dt)=>{if(!paused)t.current=(t.current+Math.min(dt,.05))%14;if(heart.current){const a=ease((t.current-4.5)/1.4)*(1-ease((t.current-10.4)/1.1));heart.current.scale.setScalar(.001+a*(1+.12*Math.sin(t.current*3)));heart.current.position.y=2.25+.10*Math.sin(t.current*2)}});
 return <group position={[0,.1,5.2]}>
  <Figure side={-1} coat="#52406f" scarf="#d9b77b" hair="#302331" paused={paused}/>
  <Figure side={1} coat="#c58faf" scarf="#e4cbdb" hair="#563936" paused={paused}/>
  <group ref={heart} position={[0,2.3,0]} scale={.001}><mesh rotation={[0,0,Math.PI/4]}><octahedronGeometry args={[.17,0]}/><meshBasicMaterial color="#f4cbe9"/></mesh></group>
 </group>
}
