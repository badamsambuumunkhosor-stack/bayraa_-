"use client";
import {Canvas,useFrame,useThree} from "@react-three/fiber";
import {useEffect,useMemo,useRef} from "react";
import * as THREE from "three";
import Couple from "./Couple";
import {planeVertex,skyFragment,starGlowFragment} from "@/lib/shaders";
import {landmarks,type CameraPose,type LandmarkId} from "@/lib/town";

type Props={pose:CameraPose;paused:boolean;light:boolean;selected:LandmarkId|null;onVisit:(id:LandmarkId)=>void;onReady:()=>void};
const brass="#d7b078",snow="#d6c6e2",dark="#312943",warm="#ffe0a8";
const seed=(n:number)=>{const x=Math.sin(n*129.22+31.71)*43758.5453;return x-Math.floor(x)};
function Night({paused}:{paused:boolean}){
 const mat=useRef<THREE.ShaderMaterial>(null);
 const time=useMemo(()=>({uTime:{value:0}}),[]);
 useFrame((_,dt)=>{if(!paused&&mat.current)mat.current.uniforms.uTime.value+=Math.min(dt,.05)});
 return <><mesh position={[0,15,-52]}><planeGeometry args={[150,85]}/><shaderMaterial vertexShader={planeVertex} ref={mat} fragmentShader={skyFragment} uniforms={time} depthWrite={false}/></mesh>
 <mesh position={[-19,15,-37]}><sphereGeometry args={[2.4,40,28]}/><meshBasicMaterial color="#ebd6fc"/></mesh>
 <mesh position={[-19,15,-37.2]}><planeGeometry args={[14,14]}/><shaderMaterial vertexShader={planeVertex} fragmentShader={starGlowFragment} transparent blending={THREE.AdditiveBlending} depthWrite={false}/></mesh>
 {Array.from({length:19},(_,i)=><mesh key={i} position={[i*5-47,-1,-27-seed(i+40)*7]} rotation={[0,i*1.8,0]}><coneGeometry args={[5+seed(i)*5,8+seed(i+2)*8,5]}/><meshStandardMaterial color={i%2?"#322442":"#493960"} roughness={1} flatShading/></mesh>)}</>;
}
function Pine({x,z,s=1}:{x:number;z:number;s?:number}){
 return <group position={[x,.08,z]} scale={s}>
  <mesh position={[0,.32,0]}><cylinderGeometry args={[.10,.16,.64,7]}/><meshStandardMaterial color="#6c5360"/></mesh>
  {[0,1,2].map(i=><group key={i} position={[0,.74+i*.48,0]}>
   <mesh><coneGeometry args={[.69-i*.14,1.10-i*.14,9]}/><meshStandardMaterial color="#343d59" roughness={.95}/></mesh>
   <mesh position={[0,.095,0]}><coneGeometry args={[.58-i*.122,.91-i*.12,9]}/><meshStandardMaterial color={snow} roughness={.85}/></mesh>
  </group>)}
 </group>
}
function Lantern({x,z,scale=1}:{x:number;z:number;scale?:number}){
 return <group position={[x,0,z]} scale={scale}>
  <mesh position={[0,.08,0]}><cylinderGeometry args={[.19,.27,.16,8]}/><meshStandardMaterial color={dark}/></mesh>
  <mesh position={[0,.65,0]}><cylinderGeometry args={[.052,.08,1.2,8]}/><meshStandardMaterial color={brass} metalness={.65} roughness={.32}/></mesh>
  <mesh position={[0,1.36,0]}><boxGeometry args={[.25,.34,.25]}/><meshBasicMaterial color={warm}/></mesh>
  <mesh position={[0,1.57,0]} rotation={[0,Math.PI/4,0]}><coneGeometry args={[.25,.2,4]}/><meshStandardMaterial color={brass} metalness={.5}/></mesh>
  <mesh position={[0,1.36,0]}><sphereGeometry args={[.39,12,8]}/><meshBasicMaterial color="#ffc1a0" transparent opacity={.075} depthWrite={false} blending={THREE.AdditiveBlending}/></mesh>
 </group>
}
function Road({x,z,w,d,rotate=0}:{x:number;z:number;w:number;d:number;rotate?:number}){
 return <group position={[x,.01,z]} rotation={[0,rotate,0]}>
   <mesh><boxGeometry args={[w,.09,d]}/><meshStandardMaterial color="#88789c" roughness={.80}/></mesh>
   {[-1,1].map(side=><mesh key={side} position={[side*(w/2-.045),.052,0]}><boxGeometry args={[.055,.028,d]}/><meshBasicMaterial color="#d5ad79"/></mesh>)}
   {Array.from({length:Math.ceil(d*1.7)},(_,i)=><mesh key={i} position={[0,.06,-d/2+i*d/Math.ceil(d*1.7)]}><boxGeometry args={[w-.13,.009,.021]}/><meshStandardMaterial color="#655b79" roughness={.95}/></mesh>)}
 </group>
}
function Island(){
 const geo=useMemo(()=>{const g=new THREE.CylinderGeometry(12.4,8.5,3.4,22,2);const a=g.attributes.position;for(let i=0;i<a.count;i++){const x=a.getX(i),z=a.getZ(i),theta=Math.atan2(z,x),r=1+.055*Math.sin(theta*5)+.045*Math.cos(theta*9);a.setXYZ(i,x*r,a.getY(i),z*r);}a.needsUpdate=true;g.computeVertexNormals();return g},[]);
 return <group>
  <mesh position={[0,-1.87,-.8]} geometry={geo}><meshStandardMaterial color="#3d335f" roughness={.93} flatShading/></mesh>
  <mesh position={[0,-.22,-.8]}><cylinderGeometry args={[12.3,12.6,.42,48]}/><meshStandardMaterial color="#b8acca" roughness={.92}/></mesh>
  <mesh position={[0,-.025,-.8]}><cylinderGeometry args={[12.05,12.25,.12,64]}/><meshStandardMaterial color={snow} roughness={.87}/></mesh>
  <Road x={0} z={5.9} w={2.45} d={9}/>
  <Road x={0} z={-3.4} w={2.25} d={9.6}/>
  <Road x={3.4} z={-1.65} w={1.82} d={6.8} rotate={Math.PI/2}/>
  <Road x={-3.6} z={-1.65} w={1.82} d={7.2} rotate={Math.PI/2}/>
  <mesh rotation={[-Math.PI/2,0,0]} position={[0,.06,2.6]}><ringGeometry args={[3.02,3.08,64]}/><meshBasicMaterial color={brass} side={THREE.DoubleSide}/></mesh>
 </group>
}
function Window({x,y,z,w=.48,h=.65}:{x:number;y:number;z:number;w?:number;h?:number}){
 return <group position={[x,y,z]}>
   <mesh><boxGeometry args={[w+.14,h+.14,.07]}/><meshStandardMaterial color="#382a46" roughness={.5}/></mesh>
   <mesh position={[0,0,.045]}><boxGeometry args={[w,h,.025]}/><meshBasicMaterial color={warm}/></mesh>
   <mesh position={[0,0,.065]}><boxGeometry args={[.045,h,.026]}/><meshStandardMaterial color={brass}/></mesh>
   <mesh position={[0,0,.065]}><boxGeometry args={[w,.045,.026]}/><meshStandardMaterial color={brass}/></mesh>
 </group>
}
function House({x,z,w,d,h,color,rotate=0,cafe=false}:{x:number;z:number;w:number;d:number;h:number;color:string;rotate?:number;cafe?:boolean}){
 const roof=useMemo(()=>{const sh=new THREE.Shape();sh.moveTo(-w*.59,0);sh.lineTo(0,h*.48);sh.lineTo(w*.59,0);sh.closePath();const g=new THREE.ExtrudeGeometry(sh,{depth:d+.42,bevelEnabled:false});g.translate(0,0,-(d+.42)/2);return g},[w,d,h]);
 return <group position={[x,.04,z]} rotation={[0,rotate,0]}>
  <mesh position={[0,h/2,0]}><boxGeometry args={[w,h,d]}/><meshStandardMaterial color={color} roughness={.73}/></mesh>
  <mesh position={[0,h+.03,0]} geometry={roof}><meshStandardMaterial color="#c4bad5" roughness={.72}/></mesh>
  <mesh position={[0,h*.11,d/2+.035]}><boxGeometry args={[w+.08,.20,.12]}/><meshStandardMaterial color={dark}/></mesh>
  <mesh position={[0,.48,d/2+.04]}><boxGeometry args={[.64,.96,.10]}/><meshStandardMaterial color="#4f334a" roughness={.53}/></mesh>
  <mesh position={[.20,.48,d/2+.11]}><sphereGeometry args={[.045,8,8]}/><meshBasicMaterial color={brass}/></mesh>
  {[-1,1].map(s=><Window key={s} x={s*w*.31} y={h*.52} z={d/2+.04} w={cafe?.67:.43} h={cafe?.8:.61}/>)}
  {h>2.0&&<Window x={0} y={h*.87} z={d/2+.04} w={.42} h={.40}/>}
  <mesh position={[w*.27,h+h*.31,-d*.24]}><boxGeometry args={[.32,.85,.35]}/><meshStandardMaterial color="#604858"/></mesh>
  {cafe&&<>
    <mesh position={[0,1.46,d/2+.32]} rotation={[.18,0,0]}><boxGeometry args={[w*.94,.1,.70]}/><meshStandardMaterial color="#98657d" roughness={.6}/></mesh>
    {Array.from({length:7},(_,i)=><mesh key={i} position={[-w*.40+i*w*.133,1.49,d/2+.33]} rotation={[.18,0,0]}><boxGeometry args={[w*.065,.12,.71]}/><meshStandardMaterial color="#e4c6a3"/></mesh>)}
    <mesh position={[0,h+.12,d/2+.235]}><boxGeometry args={[1.15,.38,.09]}/><meshStandardMaterial color="#493146" metalness={.3}/></mesh>
    <mesh position={[0,h+.12,d/2+.30]}><torusGeometry args={[.12,.026,6,24]}/><meshBasicMaterial color={warm}/></mesh>
    <pointLight position={[0,1.5,d/2+.75]} color="#ffc99a" intensity={5} distance={5} decay={2}/>
  </>}
 </group>
}
function RoundBase({r,x,z}:{r:number;x:number;z:number}){
 return <group position={[x,.05,z]}>
  <mesh position={[0,.10,0]}><cylinderGeometry args={[r,r+.16,.20,48]}/><meshStandardMaterial color="#817092" roughness={.58} metalness={.25}/></mesh>
  <mesh position={[0,.23,0]}><cylinderGeometry args={[r-.13,r,.09,48]}/><meshStandardMaterial color="#c0aecb" roughness={.65}/></mesh>
  <mesh position={[0,.291,0]} rotation={[-Math.PI/2,0,0]}><torusGeometry args={[r-.24,.018,6,64]}/><meshBasicMaterial color={brass}/></mesh>
 </group>
}
function Square({paused}:{paused:boolean}){
 const crystal=useRef<THREE.Group>(null),time=useRef(0);
 useFrame((_,dt)=>{if(!paused)time.current+=Math.min(dt,.05);if(crystal.current){crystal.current.rotation.y=time.current*.35;crystal.current.position.y=1.70+.10*Math.sin(time.current*.8)}});
 return <group position={[0,0,2.6]}>
  <RoundBase r={2.65} x={0} z={0}/>
  <mesh position={[0,.36,0]}><cylinderGeometry args={[.78,1.1,.28,8]}/><meshStandardMaterial color="#6b517f" metalness={.55} roughness={.4}/></mesh>
  <mesh position={[0,.55,0]}><cylinderGeometry args={[.7,.78,.15,36]}/><meshBasicMaterial color="#d8bcfa"/></mesh>
  <group ref={crystal} position={[0,1.7,0]}>
   <mesh scale={[.65,1.23,.65]}><octahedronGeometry args={[.67,0]}/><meshStandardMaterial color="#f4defe" emissive="#aa64ef" emissiveIntensity={1.7} metalness={.22} roughness={.18}/></mesh>
   {[0,Math.PI/2].map(a=><mesh key={a} rotation={[.38,a,.53]}><torusGeometry args={[1.05,.026,8,64]}/><meshBasicMaterial color="#ffe6b4"/></mesh>)}
  </group>
  <pointLight position={[0,1.6,0]} color="#e0a9ff" intensity={11} distance={8}/>
  {[-1,1].map(s=><group key={s} position={[s*2.14,.29,0]} rotation={[0,s*.22,0]}><mesh position={[0,.32,0]}><boxGeometry args={[.82,.13,1.3]}/><meshStandardMaterial color="#947080" roughness={.74}/></mesh><mesh position={[s*.34,.55,0]}><boxGeometry args={[.12,.5,1.3]}/><meshStandardMaterial color="#a17a88"/></mesh>{[-.43,.43].map(z=><mesh key={z} position={[0,.13,z]}><boxGeometry args={[.63,.35,.10]}/><meshStandardMaterial color={dark}/></mesh>)}</group>)}
 </group>
}
function Pavilion(){
 return <group position={[-5.4,.0,-2.0]}>
  <RoundBase x={0} z={0} r={1.87}/>
  {Array.from({length:6},(_,i)=>{const a=i*Math.PI/3;return <group key={i} position={[1.46*Math.cos(a),.25,1.46*Math.sin(a)]}><mesh position={[0,1.0,0]}><cylinderGeometry args={[.075,.12,2,10]}/><meshStandardMaterial color={brass} metalness={.6} roughness={.3}/></mesh><mesh position={[0,1.92,0]}><sphereGeometry args={[.13,10,8]}/><meshBasicMaterial color={warm}/></mesh></group>})}
  <mesh position={[0,2.51,0]} rotation={[0,Math.PI/6,0]}><coneGeometry args={[1.85,.75,6]}/><meshStandardMaterial color="#ad9cc4" metalness={.29} roughness={.52}/></mesh>
  <mesh position={[0,2.20,0]} rotation={[-Math.PI/2,0,0]}><torusGeometry args={[1.60,.055,8,36]}/><meshBasicMaterial color="#ffdfaf"/></mesh>
  <mesh position={[0,1.15,0]} rotation={[.15,-.18,0]}><boxGeometry args={[.97,.62,.08]}/><meshStandardMaterial color="#f5d6de" emissive="#b76a91" emissiveIntensity={.38} roughness={.5}/></mesh>
  <mesh position={[0,1.15,.055]} rotation={[0,0,Math.PI/4]}><octahedronGeometry args={[.14,0]}/><meshBasicMaterial color="#bc7797"/></mesh>
  <pointLight position={[0,1.4,0]} color="#ffd0dc" intensity={6} distance={5}/>
 </group>
}
function Observatory(){
 return <group position={[0,0,-8.1]}>
  <RoundBase x={0} z={0} r={2.1}/>
  <mesh position={[0,.92,0]}><cylinderGeometry args={[1.53,1.63,1.55,32]}/><meshStandardMaterial color="#88759b" roughness={.52} metalness={.36}/></mesh>
  <mesh position={[0,1.70,0]}><sphereGeometry args={[1.56,32,20,0,Math.PI*2,0,Math.PI/2]}/><meshStandardMaterial color="#5d487f" metalness={.5} roughness={.30}/></mesh>
  <mesh position={[0,1.72,0]} rotation={[-Math.PI/2,0,0]}><torusGeometry args={[1.56,.045,8,64]}/><meshBasicMaterial color={brass}/></mesh>
  <mesh position={[0,.8,1.55]}><boxGeometry args={[.67,1.1,.13]}/><meshStandardMaterial color="#423047"/></mesh>
  <Window x={-.83} y={1.04} z={1.35} w={.32} h={.51}/><Window x={.83} y={1.04} z={1.35} w={.32} h={.51}/>
  <group position={[.1,2.85,.02]} rotation={[.68,0,-.48]}><mesh><cylinderGeometry args={[.15,.23,1.65,12]}/><meshStandardMaterial color={brass} metalness={.7} roughness={.26}/></mesh><mesh position={[0,.84,0]}><cylinderGeometry args={[.24,.24,.08,16]}/><meshBasicMaterial color="#edd7ff"/></mesh></group>
  <pointLight position={[0,2.4,0]} color="#d8abff" intensity={7} distance={6}/>
 </group>
}
function Snow({paused,light}:{paused:boolean;light:boolean}){
 const ref=useRef<THREE.Points>(null);
 const pos=useMemo(()=>{const a=new Float32Array((light?350:850)*3);for(let i=0;i<a.length/3;i++){a[i*3]=(seed(i*3)*2-1)*24;a[i*3+1]=seed(i*3+1)*19;a[i*3+2]=(seed(i*3+2)*2-1)*24}return a},[light]);
 useFrame((_,dt)=>{if(paused||!ref.current)return;const a=ref.current.geometry.attributes.position;for(let i=0;i<a.count;i++){let y=a.getY(i)-dt*(.16+seed(i)*.47);if(y<-.5)y=19;a.setY(i,y);a.setX(i,a.getX(i)+Math.sin(i+y)*dt*.06)}a.needsUpdate=true});
 const texture=useMemo(()=>{const a=new Uint8Array(32*32*4);for(let y=0;y<32;y++)for(let x=0;x<32;x++){const k=(y*32+x)*4,r=Math.hypot(x-15.5,y-15.5)/16;a[k]=255;a[k+1]=239;a[k+2]=255;a[k+3]=Math.round(255*Math.pow(Math.max(0,1-r),2));}const t=new THREE.DataTexture(a,32,32);t.needsUpdate=true;return t},[]);
 useEffect(()=>()=>texture.dispose(),[texture]);
 return <points ref={ref}><bufferGeometry><bufferAttribute attach="attributes-position" args={[pos,3]}/></bufferGeometry><pointsMaterial color="#fff0ff" size={light?.085:.105} map={texture} transparent opacity={.85} depthWrite={false} blending={THREE.AdditiveBlending}/></points>
}
function Camera({pose,paused}:{pose:CameraPose;paused:boolean}){
 const {camera,size}=useThree();const current=useRef({...pose});const eye=useMemo(()=>new THREE.Vector3(),[]),target=useMemo(()=>new THREE.Vector3(),[]);
 useFrame((_,dt)=>{
  const c=current.current;const a=paused?1:1-Math.exp(-dt*3.4);
  const dyaw=Math.atan2(Math.sin(pose.yaw-c.yaw),Math.cos(pose.yaw-c.yaw));c.yaw+=dyaw*a;
  (["pitch","distance","x","z"] as const).forEach(k=>{c[k]=THREE.MathUtils.lerp(c[k],pose[k],a)});
  const portrait=size.width/size.height<.85;
  const dist=c.distance*(portrait?Math.max(1.25,.84/(size.width/size.height)):1);
  const horizontal=dist*Math.cos(c.pitch);
  target.set(c.x,portrait?.55:1.05,c.z);
  eye.set(c.x+Math.sin(c.yaw)*horizontal,1.05+Math.sin(c.pitch)*dist,c.z+Math.cos(c.yaw)*horizontal);
  camera.position.copy(eye);camera.lookAt(target);
 });
 return null;
}
function World(p:Props){
 useEffect(()=>{p.onReady()},[p.onReady]);
 return <>
  <color attach="background" args={["#27153c"]}/><fogExp2 attach="fog" args={["#35234c",.013]}/>
  <hemisphereLight args={["#e3ceff","#514060",2.1]}/><directionalLight position={[-8,18,8]} intensity={2.7} color="#fff0d4"/><directionalLight position={[10,9,-14]} intensity={2.6} color="#a38dfc"/>
  <Camera pose={p.pose} paused={p.paused}/><Night paused={p.paused}/><Island/>
  <Couple paused={p.paused}/><Square paused={p.paused}/><House x={5.3} z={-2.6} w={3.2} d={2.25} h={2.30} color="#77526f" cafe/><Pavilion/><Observatory/>
  <House x={-7.0} z={-6.7} w={2.0} d={1.8} h={1.7} color="#66547e" rotate={.25}/>
  <House x={6.7} z={-7.0} w={2.15} d={1.8} h={1.9} color="#625681" rotate={-.25}/>
  <House x={-7.4} z={3.7} w={2.05} d={1.8} h={1.7} color="#836e8f" rotate={.22}/>
  <House x={7.5} z={3.65} w={2.15} d={1.8} h={1.75} color="#837183" rotate={-.22}/>
  {Array.from({length:p.light?22:38},(_,i)=>{const a=i*Math.PI*2/(p.light?22:38),r=9.3+seed(i+70)*1.6;return <Pine key={i} x={Math.cos(a)*r} z={-.8+Math.sin(a)*r} s={.72+seed(i+100)*.65}/>})}
  {[-1,1].flatMap(s=>[[-1.8,8.0],[-1.9,5.2],[-3.25,2.8],[-2.0,-.3],[-2.5,-5.8]].map(([x,z],i)=><Lantern key={s+":"+i} x={x*s} z={z}/>))}
  <Lantern x={4.1} z={-.7}/><Lantern x={-7.1} z={-.25}/>
  {landmarks.map(l=><group key={l.id} position={[l.point[0],l.id==="square"?3.6:l.id==="stars"?3.8:l.id==="cafe"?4.0:3.4,l.point[2]]} onClick={e=>{e.stopPropagation();p.onVisit(l.id)}} onPointerOver={()=>{document.body.style.cursor="pointer"}} onPointerOut={()=>{document.body.style.cursor=""}}>
    <mesh><sphereGeometry args={[.34,18,14]}/><meshBasicMaterial color={p.selected===l.id?"#ffdc9f":"#e9d0ff"}/></mesh>
    <mesh rotation={[Math.PI/2,0,0]}><torusGeometry args={[.46,.024,6,32]}/><meshBasicMaterial color={p.selected===l.id?"#ffe5b2":"#c39be9"}/></mesh>
    <mesh><sphereGeometry args={[.56,10,10]}/><meshBasicMaterial color="#ddb4ff" transparent opacity={.12} depthWrite={false}/></mesh>
  </group>)}
  <Snow paused={p.paused} light={p.light}/>
 </>;
}
export default function TownScene(props:Props){
 return <Canvas dpr={props.light?[1,1]:[1,1.55]} camera={{position:[12,17,24],fov:44,near:.1,far:180}} gl={{antialias:!props.light,alpha:false,powerPreference:"high-performance"}} onCreated={({gl})=>{gl.toneMapping=THREE.ACESFilmicToneMapping;gl.toneMappingExposure=1.06}}><World {...props}/></Canvas>
}
