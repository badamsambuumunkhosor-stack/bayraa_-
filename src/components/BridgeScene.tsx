"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import gsap from "gsap";
import { planeVertex, skyFragment, starGlowFragment } from "@/lib/shaders";

export type Stage = "arrival" | "idle" | "entering" | "complete";
type Props = { stage:Stage; paused:boolean; light:boolean; onReady:()=>void };
const GOLD = "#d8ad78";
const seed=(n:number)=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)};
const range=(n:number,a:number,b:number)=>a+(b-a)*seed(n);
function AnimatedSky({paused}:{paused:boolean}) {
  const mat=useRef<THREE.ShaderMaterial>(null);
  const uniforms=useMemo(()=>({uTime:{value:0}}),[]);
  useFrame((_,dt)=>{if(!paused&&mat.current)mat.current.uniforms.uTime.value+=Math.min(dt,.05)});
  return <mesh position={[0,8,-31]}><planeGeometry args={[95,53]}/><shaderMaterial ref={mat} vertexShader={planeVertex} fragmentShader={skyFragment} uniforms={uniforms} depthWrite={false}/></mesh>;
}
function DistantMountains() {
  const geo=useMemo(()=>{
    const g=new THREE.PlaneGeometry(110,25,96,14);
    const a=g.attributes.position;
    // depth-staggered snowy ridges with irregular silhouette
    for(let i=0;i<a.count;i++){
      const x=a.getX(i),y=a.getY(i);
      const ridge=3.7+Math.abs(Math.sin(x*.16))*3.4+Math.abs(Math.sin(x*.42))*1.5+Math.sin(x*.83)*.46;
      const ratio=(y+12.5)/25;
      a.setY(i,-10+ratio*(ridge+6));
      a.setZ(i,Math.sin(x*.16)*1.2+Math.sin(x*.6)*.5+ratio*3);
    }
    a.needsUpdate=true;g.computeVertexNormals();return g;
  },[]);
  return <><mesh geometry={geo} position={[0,.8,-23]}><meshStandardMaterial color="#302047" roughness={.94} metalness={.1} side={THREE.DoubleSide}/></mesh><mesh geometry={geo} position={[12,-.7,-15]} scale={[1.1,.8,1]}><meshStandardMaterial color="#3b2c55" roughness={1} side={THREE.DoubleSide}/></mesh></>;
}
// A curved, traversable bridge joining two winter terraces. Every rail and
// floor module shares the same path, so camera, geometry, and lights agree.
const path = new THREE.CatmullRomCurve3([
  new THREE.Vector3(-1.35,.16,4.5),
  new THREE.Vector3(-.92,.55,2.4),
  new THREE.Vector3(.15,.88,.1),
  new THREE.Vector3(1.04,.70,-2.6),
  new THREE.Vector3(1.36,.27,-5.0),
  new THREE.Vector3(1.10,.16,-7.25),
]);
function pointAt(t:number,offset=0,height=0) {
  const p=path.getPointAt(t), d=path.getTangentAt(t);
  const side=new THREE.Vector3(-d.z,0,d.x).normalize();
  return p.addScaledVector(side,offset).add(new THREE.Vector3(0,height,0));
}
function Rail({offset,height,radius,color,glow=false}:{offset:number;height:number;radius:number;color:string;glow?:boolean}){
  const curve=useMemo(()=>new THREE.CatmullRomCurve3(Array.from({length:65},(_,i)=>pointAt(i/64,offset,height))),[offset,height]);
  return <mesh><tubeGeometry args={[curve,96,radius,7,false]}/>
    {glow?<meshBasicMaterial color={color}/>:<meshStandardMaterial color={color} metalness={.72} roughness={.28}/>}
  </mesh>;
}
function Lamp({position,small=false}:{position:[number,number,number];small?:boolean}){
  const h=small?.49:.90;
  return <group position={position}>
    <mesh position={[0,h*.39,0]}><cylinderGeometry args={[.035,.065,h*.78,8]}/><meshStandardMaterial color="#81658b" metalness={.66} roughness={.36}/></mesh>
    <mesh position={[0,h*.85,0]}><cylinderGeometry args={[.11,.12,.17,6]}/><meshBasicMaterial color="#ffe0ad"/></mesh>
    <mesh position={[0,h*.985,0]}><coneGeometry args={[.15,.12,6]}/><meshStandardMaterial color={GOLD} metalness={.65} roughness={.26}/></mesh>
    <mesh position={[0,h*.85,0]}><sphereGeometry args={[.25,12,8]}/><meshBasicMaterial color="#ffd1a1" transparent opacity={.065} depthWrite={false} blending={THREE.AdditiveBlending}/></mesh>
  </group>
}
function Pine({position,scale=1}:{position:[number,number,number];scale?:number}){
  return <group position={position} scale={scale}>
    <mesh position={[0,.16,0]}><cylinderGeometry args={[.045,.065,.32,6]}/><meshStandardMaterial color="#46334e"/></mesh>
    {[0,1,2].map(i=><group key={i} position={[0,.43+i*.29,0]}>
      <mesh><coneGeometry args={[.37-i*.083,.61-i*.075,7]}/><meshStandardMaterial color="#443d77" roughness={.91}/></mesh>
      <mesh position={[0,.076,0]}><coneGeometry args={[.30-i*.073,.48-i*.065,7]}/><meshStandardMaterial color="#c6b9df" roughness={.72}/></mesh>
    </group>)}
  </group>
}
function Island({origin,far=false}:{origin:[number,number,number];far?:boolean}){
  const shape=useMemo(()=>{
    const g=new THREE.CylinderGeometry(2.18,1.23,1.9,10,3);
    const a=g.attributes.position;
    for(let i=0;i<a.count;i++){
      const x=a.getX(i),y=a.getY(i),z=a.getZ(i),theta=Math.atan2(z,x);
      const r=1+.12*Math.sin(theta*3.0)+.05*Math.cos(theta*7.0);
      a.setXYZ(i,x*r,y,z*r*.84);
    }
    a.needsUpdate=true;g.computeVertexNormals();return g;
  },[]);
  return <group position={origin} scale={far?.90:1}>
    <mesh geometry={shape} position={[0,-1.25,0]}><meshStandardMaterial color="#39304f" roughness={.91} flatShading/></mesh>
    <mesh position={[0,-.38,0]} scale={[1,1,.84]}><cylinderGeometry args={[2.15,2.27,.32,12]}/><meshStandardMaterial color="#66587b" roughness={.8}/></mesh>
    <mesh position={[0,-.18,0]} scale={[1,1,.84]}><cylinderGeometry args={[2.08,2.16,.15,40]}/><meshStandardMaterial color="#cac1db" roughness={.78}/></mesh>
    <mesh position={[0,-.08,0]} scale={[1,1,.84]}><cylinderGeometry args={[1.48,1.54,.10,64]}/><meshStandardMaterial color="#645474" metalness={.45} roughness={.4}/></mesh>
    <mesh rotation={[-Math.PI/2,0,0]} position={[0,-.02,0]} scale={[1,.84,1]}><torusGeometry args={[1.4,.022,6,64]}/><meshBasicMaterial color="#f1c58a"/></mesh>
    {[-1,1].map((side,i)=><group key={side}><Pine position={[side*1.55,-.10,.77]} scale={.78+i*.18}/><Pine position={[side*1.70,-.10,-.36]} scale={.62}/><Lamp position={[side*1.08,-.04,far?.62:-.55]}/></group>)}
    <pointLight position={[0,1,0]} intensity={far?9:5} color={far?"#e8aeff":"#f4c99d"} distance={6} decay={2}/>
  </group>
}
function Bridge({light}:{light:boolean}){
  const count=light?42:62;
  return <group>
    <Island origin={[-1.35,.04,5.72]}/><Island origin={[1.10,.04,-8.48]} far/>
    {Array.from({length:count},(_,i)=>{
      const t=i/(count-1), p=pointAt(t), d=path.getTangentAt(t);
      return <group key={i} position={p} rotation={[0,Math.atan2(-d.x,-d.z),0]}>
        <mesh position={[0,-.10,0]}><boxGeometry args={[1.48,.24,.32]}/><meshStandardMaterial color={i%4===0?"#94849d":"#574464"} roughness={.51} metalness={.36}/></mesh>
        <mesh position={[0,.027,0]}><boxGeometry args={[1.34,.024,.285]}/><meshStandardMaterial color={i%5===0?"#d7b580":"#9d8cae"} roughness={.53} metalness={.38}/></mesh>
        {i%5===0&&<mesh position={[0,.046,0]} rotation={[0,Math.PI/4,0]}><boxGeometry args={[.088,.016,.088]}/><meshBasicMaterial color="#ffe1af"/></mesh>}
      </group>
    })}
    {[-1,1].map(side=><group key={side}>
      <Rail offset={side*.70} height={-.11} radius={.065} color="#94789c"/>
      <Rail offset={side*.69} height={.10} radius={.019} color="#fde0ae" glow/>
      <Rail offset={side*.74} height={.68} radius={.045} color="#cbb093"/>
      <Rail offset={side*.74} height={.728} radius={.015} color="#ffe3b4" glow/>
      <Rail offset={side*.74} height={.36} radius={.018} color="#8c739b"/>
      {Array.from({length:19},(_,i)=>{
        const p=pointAt(i/18,side*.74,.30);
        return <group key={i} position={p}><mesh><cylinderGeometry args={[.025,.039,.68,6]}/><meshStandardMaterial color="#b6a0bd" metalness={.6} roughness={.27}/></mesh>{i%4===0&&<Lamp position={[0,.08,0]} small/>}</group>
      })}
    </group>)}
  </group>
}
function MeetingStar({paused,stage}:{paused:boolean;stage:Stage}){
  const star=useRef<THREE.Group>(null),glow=useRef<THREE.Mesh>(null);const clock=useRef(0);
  useFrame(({camera},dt)=>{
    if(!paused)clock.current+=Math.min(dt,.05);
    if(star.current) {star.current.rotation.y=clock.current*.35;star.current.position.y=2.00+Math.sin(clock.current*.8)*.09;}
    if(glow.current) glow.current.quaternion.copy(camera.quaternion);
  });
  return <group position={[1.10,.04,-8.48]}>
    <pointLight position={[0,2,0]} intensity={stage==="entering"?22:11} color="#fdd4fb" distance={12} decay={2}/>
    <mesh ref={glow} position={[0,2,0]}><planeGeometry args={[5,5]}/><shaderMaterial vertexShader={planeVertex} fragmentShader={starGlowFragment} transparent depthWrite={false} blending={THREE.AdditiveBlending}/></mesh>
    <group ref={star} position={[0,2,0]}>
      <mesh><octahedronGeometry args={[.39,0]}/><meshStandardMaterial color="#fff0d4" emissive="#ffc9a7" emissiveIntensity={1.6} metalness={.35} roughness={.24}/></mesh>
      {[0,Math.PI/2].map(a=><mesh key={a} rotation={[0,a,Math.PI/4]}><torusGeometry args={[.76,.016,5,60]}/><meshBasicMaterial color="#e9c1ff" transparent opacity={.83}/></mesh>)}
      {[0,1,2,3].map(i=><mesh key={i} position={[Math.sin(i*Math.PI/2)*.82,Math.cos(i*Math.PI/2)*.82,0]}><octahedronGeometry args={[.076,0]}/><meshBasicMaterial color="#ffe2a8"/></mesh>)}
    </group>
    <mesh position={[0,.13,0]}><cylinderGeometry args={[.62,.82,.22,8]}/><meshStandardMaterial color="#8e759d" metalness={.55} roughness={.32}/></mesh>
    <mesh position={[0,.255,0]} rotation={[-Math.PI/2,0,0]}><torusGeometry args={[.54,.028,8,56]}/><meshBasicMaterial color="#ffdcac"/></mesh>
  </group>;
}
function Particles({paused,light}:{paused:boolean;light:boolean}) {
  const points=useRef<THREE.Points>(null);
  const pos=useMemo(()=>{const a=new Float32Array((light?270:800)*3);for(let i=0;i<a.length/3;i++){a[i*3]=range(i*3+1,-23,23);a[i*3+1]=range(i*3+2,-.4,15);a[i*3+2]=range(i*3+3,-16,10)}return a},[light]);
  const speeds=useMemo(()=>Array.from({length:pos.length/3},(_,i)=>range(i+8,.12,.58)),[pos]);
  useFrame((_,dt)=>{if(paused||!points.current)return;const a=points.current.geometry.attributes.position as THREE.BufferAttribute;for(let i=0;i<a.count;i++){let y=a.getY(i)-speeds[i]*dt;if(y<-.5)y=15;
  a.setY(i,y);a.setX(i,a.getX(i)+Math.sin(i*.6+y)*.04*dt)}a.needsUpdate=true});
  const texture=useMemo(()=>{const data=new Uint8Array(32*32*4);for(let y=0;y<32;y++)for(let x=0;x<32;x++){const j=(y*32+x)*4,r=Math.hypot(x-15.5,y-15.5)/16;data[j]=255;data[j+1]=231;data[j+2]=255;data[j+3]=Math.max(0,Math.round(255*Math.pow(Math.max(0,1-r),2)))}const tex=new THREE.DataTexture(data,32,32);tex.needsUpdate=true;return tex},[]);
  return <points ref={points}><bufferGeometry><bufferAttribute attach="attributes-position" args={[pos,3]}/></bufferGeometry><pointsMaterial size={light?.055:.075} color="#f8dfff" opacity={.74} transparent map={texture} depthWrite={false} blending={THREE.AdditiveBlending}/></points>;
}
function Constellation({paused}:{paused:boolean}){
  const orbs=useRef<THREE.Group>(null);
  useFrame((_,dt)=>{if(!paused&&orbs.current)orbs.current.rotation.y+=dt*.05});
  const coords=useMemo(()=>Array.from({length:17},(_,i)=>[range(i*9, -9,9),range(i*9+1,.8,8),range(i*9+2,-10,-1)] as [number,number,number]),[]);
  return <group ref={orbs}>{coords.map((p,i)=><mesh key={i} position={p} rotation={[i,0,i*.7]}><octahedronGeometry args={[i%5===0?.08:.028,0]}/><meshBasicMaterial color={i%5===0?"#f4d29c":"#ddbfff"} /></mesh>)}</group>
}
function World({stage,paused,light,onReady}:Props){
  const {camera,size}=useThree();
  const stageGroup=useRef<THREE.Group>(null);
  const state=useRef({progress:0});
  const pointer=useRef({x:0,y:0});
  const mobile=size.width/size.height<.85;
  const ratio=size.width/size.height;
  const offset=mobile?0:Math.min(4.2,Math.max(1.7,ratio*2.05));
  const base=mobile?new THREE.Vector3(0,6.9,21):new THREE.Vector3(-.2,6.2,15.7);
  const target=mobile?new THREE.Vector3(0,-1.15,-1.8):new THREE.Vector3(0,.45,-1.8);
  const finalEye=pointAt(.71,0,1.25).add(new THREE.Vector3(offset,0,0));
  const finalLook=new THREE.Vector3(offset+1.10,1.55,-8.48);
  const eye=useMemo(()=>new THREE.Vector3(),[]),look=useMemo(()=>new THREE.Vector3(),[]);
  useEffect(()=>{onReady()},[onReady]);
  useEffect(()=>{
    const progress=stage==="entering"||stage==="complete"?1:0;
    const tween=gsap.to(state.current,{progress,duration:paused?0:stage==="entering"?2.65:1.15,ease:"power2.inOut"});
    return ()=>{tween.kill()};
  },[stage,paused]);
  useFrame(({pointer:p},dt)=>{
    const s=state.current.progress;
    if(stageGroup.current)stageGroup.current.position.x=offset;
    pointer.current.x=THREE.MathUtils.lerp(pointer.current.x,paused?0:p.x,Math.min(1,dt*2));
    pointer.current.y=THREE.MathUtils.lerp(pointer.current.y,paused?0:p.y,Math.min(1,dt*2));
    // Arc above the foreground terrace, then approach the shared meeting point.
    eye.copy(base).lerp(finalEye,s);
    eye.y+=Math.sin(Math.PI*s)*.8;
    eye.x+=pointer.current.x*.32*(1-s);
    eye.y+=pointer.current.y*.15*(1-s);
    look.copy(target).lerp(finalLook,s);
    camera.position.copy(eye);camera.lookAt(look);
  });
  return <>
    <color attach="background" args={["#160e26"]}/>
    <fogExp2 attach="fog" args={["#2c1d43",.018]}/>
    <ambientLight intensity={1.2} color="#c6b0e7"/>
    <hemisphereLight args={["#d9c1ff","#37223c",1.35]}/>
    <directionalLight position={[-4,7,8]} color="#f5d3be" intensity={3.1}/>
    <directionalLight position={[5,4,-4]} color="#9e75fc" intensity={2.4}/>
    <AnimatedSky paused={paused}/><DistantMountains/><Constellation paused={paused}/>
    <group ref={stageGroup}><Bridge light={light}/><MeetingStar stage={stage} paused={paused}/></group>
    <Particles paused={paused} light={light}/>
  </>;
}
export default function BridgeScene(props:Props) {
  return <Canvas dpr={props.light?[1,1]:[1,1.65]} gl={{antialias:!props.light,alpha:false,powerPreference:"high-performance"}} camera={{position:[0,6.2,15.7],fov:42,near:.1,far:180}} performance={{min:.5}} onCreated={({gl})=>{gl.toneMapping=THREE.ACESFilmicToneMapping;gl.toneMappingExposure=1.15}}>
    <World {...props}/>
  </Canvas>
}
