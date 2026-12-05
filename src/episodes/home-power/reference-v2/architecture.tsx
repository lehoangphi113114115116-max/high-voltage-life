import {useMemo} from 'react';
import {CanvasTexture,RepeatWrapping,SRGBColorSpace} from 'three';
import {Bevel} from '../../../illustration/engineering-look';
import type {Vector3Tuple as Point} from 'three';

export const place={
  meter:[-4.997,1.57,2.55] as Point, board:[-3.89,1.53,.08] as Point,
  pole:[-6.63,0,4.38] as Point, entry:[-5.043,2.53,2.52] as Point,
  switch:[-3.06,1.08,.08] as Point, outlet:[-1.93,.38,.08] as Point,
  lamp:[-2.62,2.41,1.87] as Point, lamp2:[2.25,2.41,1.85] as Point, lamp3:[-2.51,2.41,-1.9] as Point,
  ac:[2.68,2.36,.09] as Point, fridge:[-4.01,.16,-2.57] as Point,
  washer:[3.87,.65,-2.83] as Point, heater:[2.57,2.03,-3.22] as Point,
};
export function Slab({at,size,color,r=.03,mat='rubber'}:{at:Point;size:Point;color:string;r?:number;mat?:'rubber'|'concrete'|'aluminum'|'porcelain'|'galvanizedSteel'}){
  return <Bevel at={at} size={size} radius={r} color={color} material={mat}/>;
}
export function Round({at,scale,color,metal=0}:{at:Point;scale:Point;color:string;metal?:number}){
  return <mesh position={at} scale={scale} castShadow><sphereGeometry args={[1,24,16]}/><meshStandardMaterial color={color} roughness={.61} metalness={metal}/></mesh>;
}
export function Cylinder({at,r,length,color,axis='y',rBottom=r,metal=0}:{at:Point;r:number;length:number;color:string;axis?:'y'|'z'|'x';rBottom?:number;metal?:number}){
  return <mesh position={at} rotation={axis==='z'?[Math.PI/2,0,0]:axis==='x'?[0,0,Math.PI/2]:[0,0,0]} castShadow>
    <cylinderGeometry args={[r,rBottom,length,24]}/><meshStandardMaterial color={color} roughness={.43} metalness={metal}/>
  </mesh>;
}

function texture(kind:'wood'|'tile'|'plaster'|'road'){
  const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d')!;
  const base={wood:'#a9754b',tile:'#aaa79b',plaster:'#c9c3b5',road:'#40494b'}[kind];
  g.fillStyle=base;g.fillRect(0,0,256,256);
  let seed=17; const random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
  if(kind==='wood'){
    for(let i=0;i<4;i++){
      const y=64*i;g.fillStyle=['#ab7953','#976240','#b5845c','#a3734f'][i];g.fillRect(0,y,256,64);
      g.strokeStyle='#59402e';g.lineWidth=1;g.beginPath();g.moveTo(0,y+.5);g.lineTo(256,y+.5);g.moveTo(i%2?78:219,y);g.lineTo(i%2?78:219,y+64);g.stroke();
    }
    for(let i=0;i<700;i++){g.fillStyle=random()<.6?'#50362718':'#ecc09622';g.fillRect(random()*256,random()*256,5+35*random(),.6+random());}
  }else{
    for(let i=0;i<5100;i++){g.fillStyle=random()<.5?'#16221c19':'#f7f8ed24';g.fillRect(random()*256,random()*256,1+random()*2,1+random()*2);}
    if(kind==='tile'){g.strokeStyle='#696c60';g.lineWidth=3;g.strokeRect(0,0,128,128);g.strokeRect(128,128,128,128);g.strokeRect(0,128,128,128);g.strokeRect(128,0,128,128);}
  }
  const map=new CanvasTexture(c);map.colorSpace=SRGBColorSpace;map.wrapS=map.wrapT=RepeatWrapping;
  map.repeat.set(kind==='wood'?1.9:3.3,kind==='wood'?1.4:3.3);map.anisotropy=4;return map;
}
export function Contact({at,scale}:{at:Point;scale:[number,number]}){
  const map=useMemo(()=>{
    const c=document.createElement('canvas');c.width=c.height=96;const g=c.getContext('2d')!;
    const grad=g.createRadialGradient(48,48,2,48,48,47);grad.addColorStop(0,'rgba(24,24,19,0.51)');grad.addColorStop(.55,'rgba(23,26,19,0.24)');grad.addColorStop(1,'rgba(24,24,19,0)');
    g.fillStyle=grad;g.fillRect(0,0,96,96);return new CanvasTexture(c);
  },[]);
  return <mesh position={at} rotation={[-Math.PI/2,0,0]}><planeGeometry args={scale}/><meshBasicMaterial transparent depthWrite={false} map={map}/></mesh>;
}
function Glass({at,w}:{at:Point;w:number}){
  return <group position={at}>
    <Slab at={[0,0,0]} size={[w,1.17,.12]} color="#2d3738"/>
    <Slab at={[0,0,.067]} size={[w-.10,1.06,.025]} color="#577985" mat="aluminum"/>
    {[-1,0,1].map(i=><Slab key={i} at={[i*(w-.07)/2,0,.086]} size={[.035,1.1,.036]} color="#273f43"/>)}
    <Slab at={[0,-.6,.13]} size={[w+.16,.075,.26]} color="#b8ab93" mat="concrete"/>
  </group>;
}
function Door({at,turn=0}:{at:Point;turn?:number}){
  return <group position={at} rotation={[0,turn,0]}>
    {[-.48,.48].map(x=><Slab key={x} at={[x,1.0,0]} size={[.076,2.05,.13]} color="#6c462d"/>)}
    <Slab at={[0,2.04,0]} size={[1,.08,.13]} color="#6c462d"/>
    <group position={[-.425,0,0]} rotation={[0,-.38,0]}>
      <Slab at={[.42,1.009,.01]} size={[.84,1.98,.064]} r={.012} color="#855633"/>
      <Slab at={[.42,1.29,.049]} size={[.70,1.20,.016]} r={.008} color="#92623a"/>
      <Cylinder at={[.73,.91,.085]} r={.017} length={.13} color="#cbad7d" axis="x" metal={.73}/>
    </group>
  </group>;
}
function Chair({at,turn=0}:{at:Point;turn?:number}){
  return <group position={at} rotation={[0,turn,0]}>
    <Contact at={[0,.001,0]} scale={[.76,.79]}/>
    <Slab at={[0,.44,0]} size={[.46,.10,.46]} color="#355c58" r={.034}/>
    <Slab at={[0,.77,-.213]} size={[.45,.36,.08]} color="#415f58" r={.04}/>
    {[-1,1].flatMap(x=>[-1,1].map(z=><Cylinder key={x+'-'+z} at={[x*.16,.20,z*.16]} r={.024} rBottom={.017} length={.40} color="#60432e"/>))}
  </group>;
}
function Cabinet({at,w=1.9}:{at:Point;w?:number}){
  return <group position={at}>
    <Slab at={[0,.43,0]} size={[w,.86,.58]} color="#694330"/>
    <Slab at={[0,.87,0]} size={[w+.07,.08,.64]} color="#383935" mat="concrete"/>
    {[-1,0,1].map(i=><group key={i} position={[i*w/3,.46,.30]}>
      <Slab at={[0,0,0]} size={[w/3-.024,.64,.031]} color={i%2?'#8b5a3a':'#805131'}/>
      <Cylinder at={[.09,.16,.023]} r={.011} length={.15} color="#2e3635" axis="x" metal={.37}/>
    </group>)}
  </group>;
}
function Tree({at,t,small=false}:{at:Point;t:number;small?:boolean}){
  return <group position={at} scale={small?.76:1} rotation={[.018*Math.sin(t*.94),0,.018*Math.cos(t*.85+at[0])]}>
    <Cylinder at={[0,.77,0]} r={.064} rBottom={.14} length={1.54} color="#735839"/>
    {[[-.38,1.64,.08],[.37,1.81,-.08],[0,2.1,0],[.04,1.63,.35]].map((p,i)=><Round key={i}
      at={p as Point} scale={[.55,.66,.48]} color={['#46633e','#5c7847','#567044','#637a4d'][i]}/>)}
  </group>;
}
export function Street({t}:{t:number}){
  const street=useMemo(()=>texture('road'),[]);
  return <>
    <Slab at={[-.2,-.25,0]} size={[30,.3,26]} color="#607054" r={.10} mat="concrete"/>
    <mesh position={[-1,-.084,6.2]} rotation={[-Math.PI/2,0,0]} receiveShadow>
      <planeGeometry args={[29,3.7]}/><meshStandardMaterial map={street} roughness={.95}/>
    </mesh>
    <Slab at={[-.8,-.005,4.13]} size={[26,.12,1.1]} color="#a2987d" r={.025} mat="concrete"/>
    {Array.from({length:15},(_,i)=><Slab key={i} at={[-10+i*1.4,.061,4.15]} size={[1.35,.018,1.02]} color={i%2?'#978e79':'#a79c85'}/>)}
    {[-10,-6,-2,2,6,10].map(x=><Slab key={x} at={[x,-.078,6.2]} size={[1.25,.006,.05]} r={.002} color="#ccc8a4"/>)}
    <Tree at={[-6.4,-.02,-1.28]} t={t}/><Tree at={[6.16,-.02,-2.45]} t={t} small/>
    <Tree at={[5.3,-.02,3.65]} t={t} small/><Tree at={[-9.4,-.02,2.17]} t={t}/>
    <group position={place.pole}>
      <Cylinder at={[0,2.07,0]} r={.071} rBottom={.134} length={4.18} color="#888e85"/>
      <Slab at={[0,3.93,0]} size={[1.22,.075,.15]} color="#545f60" mat="galvanizedSteel"/>
      {[-.46,-.16,.16,.46].map(x=><group key={x} position={[x,4.02,0]}>
        <Cylinder at={[0,0,0]} r={.052} length={.155} color="#829d92"/>
        {[-.04,0,.04].map(y=><Cylinder key={y} at={[0,y,0]} r={.074} length={.018} color="#658275"/>)}
      </group>)}
      <Slab at={[0,1.56,.081]} size={[.12,.24,.014]} color="#b39753"/>
    </group>
    {[-6,3,10].map((x,i)=><group key={x} position={[x+.6*Math.sin(t*.12+i),5.7+i*.28,-7.9-i]}>
      <Round at={[0,0,0]} scale={[1.12,.20,.33]} color="#c1cfd1"/>
      <Round at={[.47,.06,.10]} scale={[.74,.24,.35]} color="#d6dcd8"/>
    </group>)}
  </>;
}
export function Residence({cutaway,interior}:{cutaway:boolean;interior:number}){
  const wood=useMemo(()=>texture('wood'),[]),tile=useMemo(()=>texture('tile'),[]),wall=useMemo(()=>texture('plaster'),[]);
  return <>
    <Slab at={[0,.02,0]} size={[9.9,.31,7.22]} r={.046} color="#767367" mat="concrete"/>
    {[[-2.39,1.74],[2.39,1.74],[-2.39,-1.74],[2.39,-1.74]].map(([x,z],i)=><mesh key={x+','+z}
      position={[x,.177,z]} rotation={[-Math.PI/2,0,0]} receiveShadow>
      <planeGeometry args={[4.75,3.43]}/><meshStandardMaterial map={i>1?tile:wood} roughness={.77}/>
    </mesh>)}
    <mesh position={[0,1.56,-3.52]} castShadow receiveShadow><boxGeometry args={[9.82,2.78,.17]}/>
      <meshStandardMaterial color="#c5b69e" map={wall} roughness={.94}/></mesh>
    <Slab at={[-4.84,1.56,-.08]} size={[.19,2.78,6.89]} color="#bba58b" mat="concrete"/>
    <Slab at={[4.84,.84,-.08]} size={[.18,1.27,6.85]} color="#ab987e" mat="concrete"/>
    <Slab at={[0,.39,3.49]} size={[9.82,.39,.16]} color="#ac977a"/>
    <Slab at={[.03,.55,-.34]} size={[.14,.74,6.19]} color="#b29f84"/>
    <Slab at={[-2.42,.58,.008]} size={[4.70,.81,.16]} color="#bfae94"/>
    <Slab at={[2.66,.58,.008]} size={[4.26,.81,.16]} color="#ae9c83"/>
    <Slab at={[-3.93,1.58,.002]} size={[1.59,2.77,.145]} color="#c6b59b" mat="concrete"/>
    <Slab at={[-2.91,.86,.008]} size={[.43,1.40,.145]} color="#bfad90"/>
    <Slab at={[-2.45,2.75,.003]} size={[4.70,.19,.154]} color="#a8957c"/>
    <Slab at={[2.42,2.78,.004]} size={[4.76,.15,.153]} color="#a8957c"/>
    {[-2.62,2.25].map(x=><Slab key={x} at={[x,2.722,1.00]} size={[.108,.105,2.03]} color="#a28d72"/>)}
    <Slab at={[-2.51,2.72,-1.02]} size={[.113,.111,2.04]} color="#a58e72"/>
    <Slab at={[2.69,1.76,.001]} size={[1.60,2.36,.145]} color="#bead90"/>
    <Slab at={[0,2.92,-3.41]} size={[9.83,.15,.27]} color="#4e4840"/>
    <Slab at={[-4.70,2.92,-.10]} size={[.27,.15,6.60]} color="#4e4840"/>
    <Slab at={[0,2.98,-2.98]} size={[9.73,.10,.86]} color="#d3c6ac"/>
    {[-3.52,-1.24,1.05,3.33].map(x=><Slab key={x} at={[x,2.887,-3.00]} size={[.105,.10,.91]} color="#94714f"/>)}
    <Glass at={[-2.32,1.91,-3.414]} w={1.91}/><Glass at={[2.19,1.90,-3.414]} w={1.57}/>
    <Door at={[-.69,.18,3.46]}/><Door at={[1.0,.18,.045]}/>
    {cutaway&&<mesh position={[0,1.58,3.5]}>
      <boxGeometry args={[9.82,2.78,.073]}/><meshStandardMaterial color="#8da19b" transparent opacity={.11} depthWrite={false}/>
    </mesh>}
    {interior>.03&&<group scale={[1,interior,1]}>
      <Contact at={[-3.23,.183,2.64]} scale={[3.25,1.39]}/>
      <Slab at={[-3.21,.45,2.68]} size={[2.38,.46,.77]} r={.14} color="#45645b"/>
      <Slab at={[-3.21,.78,2.98]} size={[2.40,.66,.22]} r={.13} color="#3a554e"/>
      {[-1,0,1].map(x=><Slab key={x} at={[-3.21+x*.69,.63,2.67]} size={[.66,.16,.62]} r={.10} color="#577368"/>)}
      {[-1,1].map(x=><Slab key={x} at={[-3.21+x*1.15,.64,2.65]} size={[.22,.32,.82]} r={.10} color="#3a554e"/>)}
      <Slab at={[-2.70,.199,1.55]} size={[2.54,.024,1.38]} r={.012} color="#746143"/>
      <Slab at={[-2.35,.61,1.39]} size={[1.15,.07,.55]} r={.057} color="#71472d"/>
      {[-.39,.39].map(x=><Cylinder key={x} at={[-2.35+x,.38,1.39]} r={.033} length={.41} color="#543d2c"/>)}
      <Slab at={[-2.39,.662,1.39]} size={[.24,.028,.16]} color="#b98c4e"/>
      <Chair at={[-.65,.184,-2.25]} turn={.22}/><Chair at={[-2.11,.184,-1.24]} turn={Math.PI}/>
      <Slab at={[-1.46,.91,-1.80]} size={[1.10,.085,.70]} r={.06} color="#805234"/>
      {[-.42,.42].map(x=><Cylinder key={x} at={[-1.46+x,.54,-1.8]} r={.041} length={.64} color="#593d2a"/>)}
      <Cabinet at={[-2.48,.18,-3.03]} w={2.48}/>
      <Slab at={[-2.15,1.093,-3.02]} size={[.47,.009,.32]} color="#a79d86"/>
      <Cylinder at={[-2.15,1.21,-3.18]} r={.016} length={.25} color="#8c9894" metal={.74}/>
      <Contact at={[2.88,.183,2.04]} scale={[2.54,2.65]}/>
      <Slab at={[2.91,.43,2.05]} size={[1.75,.40,2.22]} r={.08} color="#6b4a33"/>
      <Slab at={[2.91,.70,2.05]} size={[1.69,.27,2.15]} r={.09} color="#cfbf9f"/>
      <Slab at={[2.91,.83,2.37]} size={[1.71,.16,1.51]} r={.08} color="#9d522f"/>
      {[-.41,.41].map(x=><Slab key={x} at={[2.91+x,.90,1.24]} size={[.69,.15,.44]} r={.11} color="#dbcfb1"/>)}
      <Slab at={[4.28,1.1,1.08]} size={[.62,1.83,.75]} color="#7c563c" r={.045}/>
      <Cabinet at={[1.24,.18,-3.02]} w={.75}/>
      <Round at={[1.25,1.1,-3.06]} scale={[.36,.11,.26]} color="#d9d0bc"/>
      <Round at={[1.51,.40,-1.87]} scale={[.29,.25,.42]} color="#ddd2bd"/>
      <Slab at={[1.51,.75,-2.18]} size={[.54,.69,.22]} color="#d1c6ab" r={.09}/>
    </group>}
  </>;
}
