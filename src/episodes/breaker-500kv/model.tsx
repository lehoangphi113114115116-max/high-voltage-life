import {useMemo} from 'react';
import {CatmullRomCurve3,DoubleSide,Quaternion,Vector3} from 'three';

export type Point=[number,number,number];
const copper='#c87842', porcelain='#7d4237', steel='#a3b5b7', dark='#435c66';
const unitY=new Vector3(0,1,0);
export const head=4.43;
const breakX=1.13;
const sides=[-1,1];
const over=[-.98,0,.98];

export function Bar({a,b,r=.035,color=steel,glow=false}:{a:Point;b:Point;r?:number;color?:string;glow?:boolean}){
  const start=new Vector3(...a),end=new Vector3(...b);
  const direction=end.clone().sub(start);
  const quaternion=new Quaternion().setFromUnitVectors(unitY,direction.clone().normalize());
  return <mesh position={start.lerp(end,.5)} quaternion={quaternion}>
    <cylinderGeometry args={[r,r,direction.length(),10]}/>
    <meshStandardMaterial color={color} metalness={glow?0:.34} roughness={.4} emissive={color} emissiveIntensity={glow?.82:0}/>
  </mesh>;
}
function Tube({points,r=.035,color=steel}:{points:Point[];r?:number;color?:string}){
  const curve=useMemo(()=>new CatmullRomCurve3(points.map(point=>new Vector3(...point))),[points]);
  return <mesh><tubeGeometry args={[curve,24,r,8,false]}/><meshStandardMaterial color={color} metalness={.25} roughness={.48}/></mesh>;
}
function Box({at,size,color}:{at:Point;size:Point;color:string}){
  return <mesh position={at}><boxGeometry args={size}/><meshStandardMaterial color={color} roughness={.74}/></mesh>;
}
function Disc({at,r,length,color,axis='x',half=false}:{at:Point;r:number;length:number;color:string;axis?:'x'|'y';half?:boolean}){
  return <mesh position={at} rotation={[0,0,axis==='x'?Math.PI/2:0]}>
    <cylinderGeometry args={[r,r,length,24,1,half,half?Math.PI/2:0,half?Math.PI:Math.PI*2]}/>
    <meshStandardMaterial color={color} side={half?DoubleSide:undefined} metalness={color===porcelain?.08:.36} roughness={.44}/>
  </mesh>;
}
function Insulator({at,length,ribs,axis='x',r=.225,cut=false}:{at:Point;length:number;ribs:number;axis?:'x'|'y';r?:number;cut?:boolean}){
  const offset=(v:number):Point=>axis==='x'?[at[0]+v,at[1],at[2]]:[at[0],at[1]+v,at[2]];
  return <group>
    <Disc at={at} r={r*.69} length={length} color={porcelain} axis={axis} half={cut}/>
    {Array.from({length:ribs},(_,i)=><Disc key={i} at={offset((i/(ribs-1)-.5)*length*.97)}
      r={r*(.84+.16*Math.sin(Math.PI*i/(ribs-1)))*(i%2===0?1:.87)} length={.035}
      color={porcelain} axis={axis} half={cut}/>)}
    {sides.map(side=><Disc key={side} at={offset(side*length/2)} r={r*.75} length={.09} color={steel} axis={axis} half={cut}/>)}
  </group>;
}
function SpringCabinet(){
  return <group>
    <Box at={[0,.048,0]} size={[1.4,.096,1.2]} color="#bdbaa4"/>
    {sides.flatMap(x=>sides.map(z=><Bar key={`${x},${z}`} a={[x*.48,.1,z*.42]} b={[x*.22,1.22,z*.19]} r={.034}/>))}
    <Bar a={[-.37,.6,.32]} b={[.38,.6,.32]} r={.034}/>
    <Bar a={[-.37,.6,.32]} b={[.25,1.18,.22]} r={.028}/>
    <Box at={[.28,1.24,.36]} size={[.83,.84,.54]} color="#667f84"/>
    <Box at={[.31,1.26,.635]} size={[.74,.71,.034]} color="#89a0a1"/>
    <Box at={[.52,1.31,.661]} size={[.035,.17,.028]} color={dark}/>
    <Disc at={[0,1.61,0]} r={.26} length={.14} color={steel} axis="y"/>
  </group>;
}
function GradingCap({at,highlight}:{at:Point;highlight:boolean}){
  const color=highlight?'#80e0dd':'#a4b7a9';
  return <group position={at}>
    <Disc at={[0,0,0]} r={.112} length={1.66} color={color}/>
    {Array.from({length:15},(_,i)=><Disc key={i} at={[(i-7)*.105,0,0]} r={.15} length={.022} color={color}/>)}
    {sides.map(s=><group key={s}>
      <Disc at={[s*.85,0,0]} r={.133} length={.11} color={steel}/>
      <Bar a={[s*.89,0,0]} b={[s*.89,.38,-.34]} r={.026} color={highlight?'#81ddd7':steel} glow={highlight}/>
    </group>)}
  </group>;
}
export type Stage='open'|'resistor'|'bypass'|'closed';
function Interrupter({side,cut,opening,arc,stress,grading,gradeGlow,resistor,stage,time}:{
  side:number;cut:boolean;opening:number;arc:number;stress:number;grading:number;gradeGlow:boolean;
  resistor:boolean;stage:Stage;time:number;
}){
  const slide=.30*opening;
  const stageColor=stage==='resistor'?'#f7b65e':stage==='bypass'?'#6ed5ee':'#8de9af';
  const gap=[.02,.04,.06,.03,.035].map((off,i):Point=>[-.12+i*(.23+slide)/4,(i===0||i===4)?0:Math.sin(time*83+i*3)*off,.09]);
  return <group position={[side*breakX,head,0]} rotation={[0,side<0?Math.PI:0,0]} scale={[1,1,side<0?-1:1]}>
    <Insulator at={[0,0,0]} length={1.77} ribs={16} cut={cut} r={.39}/>
    <Disc at={[-.96,0,0]} r={.29} length={.13} color={steel}/>
    <Disc at={[.96,0,0]} r={.29} length={.13} color={steel}/>
    <Disc at={[1.07,0,0]} r={.16} length={.17} color={steel}/>
    {cut&&<>
      <Disc at={[-.53,0,0]} r={.16} length={.66} color={copper}/>
      <Disc at={[-.14,0,0]} r={.059} length={.27} color="#ffe3af"/>
      <Disc at={[.48+slide*.43,0,0]} r={.143} length={.64-slide*.8} color={copper}/>
      <Disc at={[.11+slide,0,0]} r={.08} length={.23} color="#db9760"/>
      <Disc at={[.34+slide*.74,0,0]} r={.195} length={.29} color="#d2e0cf" half/>
      {arc>.01&&gap.slice(1).map((p,i)=><Bar key={i} a={gap[i]} b={p} r={.02+arc*.02} color="#fee197" glow/>)}
      {stress>.01&&[0,1,2].map(i=><mesh key={i} position={[.06+slide/2,0,.13]}>
        <torusGeometry args={[.115+i*.046,.006+stress*.004,7,24]}/>
        <meshBasicMaterial color={stress>.68?'#fa966d':'#81e2e8'} transparent opacity={Math.min(.88,stress*.8)}/>
      </mesh>)}
      {resistor&&<group position={[0,-.175,.13]}>
        {Array.from({length:9},(_,i)=><Disc key={i} at={[-.68+i*.068,0,0]} r={.07} length={.055}
          color={stage==='resistor'?'#f0a451':'#947056'}/>)}
        <Bar a={[-.82,.105,-.10]} b={[-.71,0,0]} r={.023} color={stage==='resistor'?stageColor:copper} glow={stage==='resistor'}/>
        <Bar a={[-.13,0,0]} b={[.14,0,0]} r={.021} color={stage==='resistor'?stageColor:copper} glow={stage==='resistor'}/>
        <Disc at={[.49+slide*.55,0,0]} r={.035} length={.39} color={copper}/>
        {(stage==='bypass')&&<Bar a={[-.65,.06,0]} b={[.41,.06,0]} r={.024} color={stageColor} glow/>}
      </group>}
      {stage==='closed'&&<Bar a={[-.86,0,.12]} b={[.88,0,.12]} r={.022} color={stageColor} glow/>}
    </>}
    {grading>.005&&<GradingCap at={[0,-.38-(1-grading)*.65,.34]} highlight={gradeGlow}/>}
  </group>;
}
export function Pole({at=[0,0,0],cut=false,second=true,opening=1,arc=0,stress=[0,0],
  grading=1,gradeGlow=false,resistor=false,stage='open',time=0}:{
  at?:Point;cut?:boolean;second?:boolean;opening?:number;arc?:number;stress?:[number,number];grading?:number;
  gradeGlow?:boolean;resistor?:boolean;stage?:Stage;time?:number;
}){
  return <group position={at}>
    <SpringCabinet/>
    {[2.06,2.96,3.86].map(y=><Insulator key={y} at={[0,y,0]} length={.83} ribs={11} axis="y" r={.19}/>)}
    <Disc at={[0,head-.12,0]} r={.29} length={.25} color={steel} axis="y"/>
    <Box at={[0,head,0]} size={[.48,.39,.43]} color={steel}/>
    <Disc at={[0,head,.234]} r={.118} length={.045} color={dark} axis="y"/>
    {sides.map((side,i)=>(second||i===0)&&<Interrupter key={side} side={side} {...{
      cut,opening,arc:i===0?arc:0,stress:stress[i],grading,gradeGlow,resistor,stage,time,
    }}/>)}
  </group>;
}
function Gantry({x,z,width=2.6,height=5.95}:{x:number;z:number;width?:number;height?:number}){
  return <group position={[x,0,z]}>
    {sides.map(s=><group key={s}>
      <Box at={[s*width/2,.08,0]} size={[.56,.16,.56]} color="#abb4a1"/>
      <Bar a={[s*width/2,0,0]} b={[s*width/2,height,0]} r={.056}/>
      <Bar a={[s*(width/2-.24),0,0]} b={[s*width/2,height,0]} r={.024}/>
      {Array.from({length:5},(_,i)=><Bar key={i} a={[s*width/2,i*height/5,0]}
        b={[s*(width/2-.23),(i+1)*height/5,0]} r={.019}/>)}
    </group>)}
    <Bar a={[-width/2,height,0]} b={[width/2,height,0]} r={.055}/>
    <Bar a={[-width/2,height-.24,0]} b={[width/2,height-.24,0]} r={.039}/>
    {[-2,-1,0,1].map(i=><Bar key={i} a={[i*width/4,height,0]} b={[(i+1)*width/4,height-.24,0]} r={.02}/>)}
  </group>;
}
export function Yard({time,cut,opening,second,arc,stress,grading,gradeGlow,resistor,stage,closeView}:{
  time:number;cut:boolean;opening:number;second:boolean;arc:number;stress:[number,number];grading:number;
  gradeGlow:boolean;resistor:boolean;stage:Stage;closeView:boolean;
}){
  return <>
    <Box at={[0,-.12,0]} size={[100,.2,100]} color="#6c887e"/>
    <Box at={[0,-.04,-.5]} size={[15,.09,14]} color="#8f9c8a"/>
    <Box at={[4,.015,0]} size={[1.05,.022,17]} color="#acaa95"/>
    <Pole {...{time,cut,opening,second,arc,stress,grading,gradeGlow,resistor,stage}}/>
    {!closeView&&<>
      <Pole at={[0,0,-3.0]} opening={opening}/>
      <Pole at={[0,0,-6.0]} opening={opening}/>
      <Box at={[-4.5,.38,-2.7]} size={[.88,.76,.71]} color="#d19b52"/>
      {[-8,-3,3].map(z=><Gantry key={z} x={-6} z={z}/>)}
      {[-6,-3,0].flatMap(z=>sides.map(s=><Tube key={`${z},${s}`} points={[
        [s*2.24,head,z],[s*3.3,head+.12,z-.2],[s*4.5,head+.56,z-.5],[s*6.2,head+1.06,z-1.7],
      ]}/>))}
      {over.map((v,i)=><Box key={i} at={[-7+i*4.3,.28,-9+v]} size={[2.35,.56,1.25]} color="#9ba88f"/>)}
    </>}
  </>;
}
function Pylon({x,last=false}:{x:number;last?:boolean}){
  return <group position={[x,0,0]}>
    {sides.map(s=><group key={s}>
      <Bar a={[0,0,s*.79]} b={[0,6.8,s*.23]} r={.048}/>
      <Bar a={[-s*.54,0,s*.63]} b={[0,6.8,s*.23]} r={.032}/>
      {Array.from({length:5},(_,i)=><Bar key={i} a={[0,i*1.32,(i%2?1:-1)*s*(.79-i*.10)]}
        b={[0,(i+1)*1.32,(i%2?-1:1)*s*(.68-i*.10)]} r={.021}/>)}
      <Bar a={[0,5.9,0]} b={[0,5.9,s*1.55]} r={.037}/>
      <Bar a={[0,6.45,0]} b={[0,5.9,s*1.55]} r={.023}/>
      <Insulator at={[0,5.58,s*1.36]} r={.072} length={.48} ribs={6} axis="y"/>
    </group>)}
    <Insulator at={[0,6.44,0]} r={.071} length={.47} ribs={6} axis="y"/>
    {last&&<group>
      <Bar a={[0,6.2,0]} b={[.27,6.2,0]} r={.075} color={copper}/>
      <Bar a={[.62,6.45,0]} b={[.93,6.45,0]} r={.075} color={copper}/>
    </group>}
  </group>;
}
function linePoint(x:number,index:number):Point{
  const end=index===1?6.2:5.33;
  const fraction=(x%6+6)%6/6;
  return [x,end-2.3*fraction*(1-fraction),(index-1)*1.36];
}
export function LineLandscape({time,outgoing,incoming}:{time:number;outgoing:number;incoming:number}){
  return <>
    <Box at={[12,-.08,0]} size={[150,.15,100]} color="#699681"/>
    {[0,6,12,18,24].map(x=><Pylon key={x} x={x} last={x===24}/>)}
    {[0,6,12,18].flatMap(x=>[0,1,2].map(i=><Tube key={`${x},${i}`}
      points={Array.from({length:7},(_,n)=>linePoint(x+n,i))} r={.025} color="#3b5560"/>))}
    {[-1,1].flatMap(s=>[0,1,2,3,4,5].map(i=><mesh key={`${s},${i}`}
      position={[i*8-6,-.06,s*(9+i%2*3)]} scale={[5+i%3,1.2+i*.22,3.8]}>
      <sphereGeometry args={[1,14,8]}/><meshStandardMaterial color={s===1?'#56887b':'#74936d'}/>
    </mesh>))}
    {[[outgoing,'#ffe38c',1],[incoming,'#80e2f4',-1]].map(([p,color,direction],index)=>
      Number(p)>0&&[0,1,2,3,4].map(i=>{
        const x=Math.max(0,Math.min(24,Number(p)*24-Number(direction)*i*.21));
        return <mesh key={index*10+i} position={linePoint(x,1)} scale={1-i*.14}>
          <sphereGeometry args={[.16+Math.sin(time*12)*.024,13,10]}/>
          <meshBasicMaterial color={String(color)} transparent opacity={1-i*.16}/>
        </mesh>;
      }))}
  </>;
}
