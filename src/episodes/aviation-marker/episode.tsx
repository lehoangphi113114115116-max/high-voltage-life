import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {useLayoutEffect} from 'react';
import {PerspectiveCamera,Vector3} from 'three';
import {AbsoluteFill,Audio,Composition,registerRoot,staticFile,useCurrentFrame,useVideoConfig} from 'remotion';
import master from '../../../agent/video/production-master-v4.1.json';
import {ClosingCta} from '../../compositions/ClosingCta';
import {smoothStep} from '../../illustration/motion';
import {LineWorld,geometry} from '../lightning-shield-500kv/world-visual-review';
import {Bar,type Point} from '../breaker-500kv/model';
import {Ball,Beacon,Block,Cockpit,Helicopter} from './objects';
import timing from './timing.json';

const {width,height}=master.visual.viewport;
const {scenes,cues:c}=timing;
const aqua='#8fe7ef', ivory='#fff6e8', orange='#ffab6b';
const shieldX=2.08, phaseTop=geometry.shieldY, span=[0,16.5];
const at=(z:number):Point=>[shieldX,phaseTop-.5*Math.sin(Math.PI*z/16.5),z];
const focus=at(8.25);
const ease=(t:number,start:number,length:number)=>smoothStep((t-start)/length);
type Pose={eye:Point;aim:Point;fov:number};
const field:Pose={eye:[18,4.5,26],aim:[.1,5.3,6.5],fov:45};
const air:Pose={eye:[28,13.6,45],aim:[.4,5.3,9.0],fov:37};
const near:Pose={eye:[5.1,11.1,13.2],aim:focus,fov:39};
const landscape:Pose={eye:[17.5,11.3,31],aim:[0,5.9,8.25],fov:43};
const mix=(a:Point,b:Point,p:number):Point=>a.map((v,i)=>v+(b[i]-v)*p) as Point;
const move=(a:Pose,b:Pose,p:number):Pose=>({eye:mix(a.eye,b.eye,p),aim:mix(a.aim,b.aim,p),fov:a.fov+(b.fov-a.fov)*p});
const close=(distance:number,angle:number):Pose=>({
  eye:[focus[0]+distance*Math.cos(angle),focus[1]+.69,focus[2]+distance*Math.sin(angle)],
  aim:[focus[0]-.15,focus[1],focus[2]],fov:38,
});

export function episodeState(t:number){
  const scene=Math.max(0,scenes.findLastIndex(start=>start<=t)),start=scenes[scene],local=t-start;
  const reveal=ease(t,c.install,1.25);
  const cockpit=scene===3||scene===2&&local>=2.1||scene===4&&t>=c.install+2.7;
  const tower=scene!==1||t>=c.tower;
  const strings=scene!==1||t>=c.tower+.65;
  const phases=scene!==1||t>=c.tower+1.24;
  const shield=scene!==1||t>=c.tower+1.98;
  const night=scene===9?ease(t,start,3.1):scene===10?1:0;
  const ballOpen=scene===4?1-reveal:scene===8?ease(t,c.split,1.22)*(1-ease(t,scenes[9]-1.25,.70)):0;
  const main=scene===0||scene===4&&t>=c.install||scene>4;
  const count=scene>7?4:scene===7?Math.min(4,Math.floor(Math.max(0,t-c.multiple)*2.6)):0;
  const plate=scene===5&&t>=c.plate;
  const light=scene===10||scene===9&&t>=c.light+.66;
  const pose=scene===0?move(close(3.1,.62),close(2.62,1.02),ease(t,start,5.7)):
    scene===1?move(field,landscape,ease(t,start,5.7)*.58):
    scene===2&&!cockpit?move(field,landscape,ease(t,start,2.25)):
    cockpit?air:scene===4?move(near,close(3.9,1.03),ease(t,c.install,1.35)):
    scene===5?move(close(4.65,.78),close(4.65,-.08),ease(t,c.plate,4.3)):
    scene===6?move({eye:[13.8,11.4,9.25],aim:focus,fov:45},{eye:[16.1,11.0,8.7],aim:focus,fov:44},ease(t,start,5.8)):
    scene===8?move(close(3.8,.8),close(3.12,1.19),ease(t,start,5.6)):
    scene>=7?move(landscape,field,ease(t,start,6.1)*.52):landscape;
  return {scene,local,cockpit,tower,strings,phases,shield,night,main,count,ballOpen,plate,light,pose};
}
function Camera({pose}:{pose:Pose}){
  const camera=useThree(s=>s.camera) as PerspectiveCamera;
  useLayoutEffect(()=>{
    camera.position.set(...pose.eye);
    camera.lookAt(new Vector3(...pose.aim));
    camera.fov=pose.fov;
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld(true);
  },[camera,pose]);
  return null;
}
function River({t}:{t:number}){
  return <>
    <mesh position={[0,.006,8.25]} rotation={[-Math.PI/2,0,0]}>
      <planeGeometry args={[99,10.4]}/><meshStandardMaterial color="#3d879a" roughness={.39} metalness={.14}/>
    </mesh>
    {[-1,1].map(n=><Block key={n} at={[0,.012,8.25+n*5.18]} size={[99,.032,.26]} color="#c8b58e"/>)}
    {Array.from({length:19},(_,i)=><mesh key={i} position={[-21+(i*9%43)+1.3*Math.sin(t*.46+i),.014,3.36+i*.51]}
      scale={[1+(i%4)*.44,1,1]} rotation={[-Math.PI/2,0,0]}>
      <planeGeometry args={[2.1,.042]}/><meshBasicMaterial color="#aee5e7" transparent opacity={.18+.09*Math.sin(t*.38+i)}/>
    </mesh>)}
    {[[-14,1.7],[-11,15.4],[10,1.1],[13,15.2]].map(([x,z],i)=><group key={x}>
      {[0,1,2,3].map(n=><group key={n} position={[x+n*.86,0,z+(n%2)*.9]}>
        <Bar a={[0,0,0]} b={[0,.92,0]} r={.09} color="#6d6650"/>
        <mesh position={[0,1.12,0]} scale={[.48,.9,.52]}>
          <sphereGeometry args={[1,12,10]}/><meshStandardMaterial color={i%2?'#466f51':'#54845a'} roughness={.88}/>
        </mesh>
      </group>)}
    </group>)}
  </>;
}
function Caption({t}:{t:number}){
  const line=timing.captions.find(x=>t>=x.start&&t<x.end);
  if(!line)return null;
  return <div style={{position:'absolute',top:1516,left:94,right:159,textAlign:'center',fontSize:42,fontWeight:790,
    lineHeight:1.22,textShadow:'0 2px 8px #162940'}}>
    <span style={{boxDecorationBreak:'clone',WebkitBoxDecorationBreak:'clone',background:'#10253ce9',padding:'4px 11px',borderRadius:8}}>
      {line.words.map(({text,start,end},i)=><span key={i} style={{color:t>=start&&t<end?orange:ivory}}>{i?' ':''}{text}</span>)}
    </span>
  </div>;
}
const titles=['Một quả cầu trên dây','Đường dây vượt sông','Góc nhìn từ trực thăng','Thử đổi màu dây',
  'Thêm điểm đánh dấu','Hình cầu và tấm phẳng','Độ tương phản thay đổi','Đánh dấu cả khoảng vượt',
  'Vỏ rỗng · Hai kẹp giữ','Cảnh báo khi thiếu sáng','Aviation Marker Ball'];
function Episode(){
  const t=useCurrentFrame()/useVideoConfig().fps,s=episodeState(t),{scene}=s;
  const heli=scene===2&&!s.cockpit||scene===10;
  return <AbsoluteFill style={{fontFamily:'DejaVu Sans, sans-serif',color:ivory,background:'#577895'}}>
    <AbsoluteFill style={{background:'linear-gradient(#527eaa,#cee2e6 55%,#8fac9e)'}}/>
    <AbsoluteFill style={{background:'linear-gradient(#121d39,#37465e 50%,#606b79)',opacity:s.night}}/>
    <ThreeCanvas width={width} height={height} dpr={1} camera={{fov:40,near:.055,far:150}}>
      <Camera pose={s.pose}/>
      <ambientLight color={s.night>.5?'#8caee0':'#dceaff'} intensity={1.25-.87*s.night}/>
      <directionalLight position={[7,12,4]} color="#fff1ce" intensity={2.2-1.85*s.night}/>
      <directionalLight position={[-3,7,-8]} color="#b6d2f0" intensity={.81}/>
      <LineWorld t={t} shield={s.shield?1:0} shieldX={shieldX} heat={0} bolt={0} bypass={false} flash={0} ac={0}
        pulse={0} footing={false} improved={false} angle={false} arrester={false} clamp={false} emphasis="neutral"
        assembly={{supports:s.tower?span:[],strings:s.strings,phases:s.phases,paint:scene===3&&t>=c.paint?geometry.phaseX[0]:null,clouds:false}}/>
      <River t={t}/>
      {heli&&<Helicopter t={t} at={[-4.6+1.3*Math.sin(t*.43),9.0,-2.1+(s.local%9)*.40]}/>}
      {s.main&&<Ball at={focus} open={s.ballOpen}/>}
      {scene===6&&t>=c.contrast&&<><Ball at={at(5.5)} color="#f2f1e9"/><Ball at={at(11)} color="#cf4842"/></>}
      {s.count>0&&[2.75,13.75,5.5,11].slice(0,s.count).map((z,i)=><Ball key={z} at={at(z)} color={i%2?'#eeeae3':'#ff6b18'}/>)}
      {s.plate&&<group position={[focus[0]-.97,focus[1]+.04,focus[2]]}>
        <Block at={[0,0,0]} size={[.73,.72,.033]} color="#ed9d4d"/>
      </group>}
      {s.light&&span.map(z=><Beacon key={z} at={[shieldX,phaseTop+.2,z]} t={t}/>)}
      {s.cockpit&&<Cockpit/>}
    </ThreeCanvas>
    {scene===6&&<div style={{position:'absolute',top:1254,left:92,right:160,fontSize:24,color:ivory,background:'#183a50b8',padding:'9px 14px',borderRadius:10}}>Cam · Trắng · Đỏ theo nền quan sát</div>}
    <div style={{position:'absolute',top:203,left:88,right:145,fontSize:24,letterSpacing:2.25,fontWeight:840,textShadow:'0 2px 8px #122b42'}}>
      <span style={{color:orange}}>ϟ</span> HIGH VOLTAGE LIFE
    </div>
    <div style={{position:'absolute',top:264,left:88,right:151,maxWidth:778,padding:'10px 16px',fontSize:32,fontWeight:780,
      color:aqua,background:'#122c45dd',borderRadius:11}}>
      {scene===4&&t<c.install?'Dây mảnh giữa nền cảnh':titles[scene]}
    </div>
    {s.cockpit&&<div style={{position:'absolute',top:330,left:92,fontSize:20,color:ivory,textShadow:'0 2px 6px #132c44'}}>Góc nhìn minh họa · Không theo tỷ lệ bay</div>}
    {scene===9&&s.light&&<div style={{position:'absolute',top:1262,left:92,fontSize:24,background:'#122940e3',padding:'9px 14px',borderRadius:10}}>Đèn cảnh báo riêng trên cột</div>}
    <ClosingCta timing={timing.cta}/>
    <Caption t={t}/>
    <Audio src={staticFile(timing.audioAsset)}/>
  </AbsoluteFill>;
}
registerRoot(()=> <Composition id="HVL-AVIATION-MARKER" component={Episode} fps={30}
  width={width} height={height} durationInFrames={timing.durationInFrames}/>);
