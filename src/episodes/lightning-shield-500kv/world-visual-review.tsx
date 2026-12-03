import {useMemo} from 'react';
import {CatmullRomCurve3,Quaternion,Vector3} from 'three';
import {Bar,Pole,head,type Point} from '../breaker-500kv/model';
import {Ring,ShedStack,BaseLandscape} from '../corona-ring-500kv/model';
import {createTransformerHousing} from '../../illustration/transformer-housing';

const steel='#96a8b0', dark='#5e737d', aqua='#66e6ff', amber='#ffbb64', violet='#cda3ff';
const spans=[-33,-16.5,0,16.5,33], span=16.5;
// Paired trussed legs leave a continuous clear window for the central V string and phase.
export const geometry={
  legCenters:[1.86,1.79,1.68,1.58,1.5,1.55,1.65],
  legWidths:[.37,.32,.29,.26,.24,.23,.22],
  levels:[0,1.45,2.9,4.35,5.8,7.05,8.4],
  phaseX:[-4.23,0,4.23],
  crossarmY:8.4,
  phaseY:6.54,
  shieldY:9.8,
};
const phases=geometry.phaseX;
export const strike:Point=[2.08,geometry.shieldY,0], arm:Point=[phases[2],geometry.crossarmY,0],
  conductor:Point=[phases[2],geometry.phaseY,0];
const phaseEnd=(x:number):Point=>[x,geometry.phaseY,0];

const box=(at:Point,size:Point,color:string)=><mesh position={at}><boxGeometry args={size}/><meshStandardMaterial color={color} roughness={.85}/></mesh>;
function Wire({points,r=.032,color=steel}:{points:Point[];r?:number;color?:string}){
  const curve=useMemo(()=>new CatmullRomCurve3(points.map(p=>new Vector3(...p))),[points]);
  return <mesh><tubeGeometry args={[curve,18,r,6,false]}/><meshStandardMaterial color={color} metalness={.33}/></mesh>;
}
function route(z0:number,x:number,y:number,dip:number):Point[]{
  return Array.from({length:7},(_,i)=>[x,y-dip*Math.sin(Math.PI*i/6),z0+span*i/6]);
}
function Suspension({x,highlight}:{x:number;highlight:boolean}){
  const {crossarmY,phaseY}=geometry;
  const at=phaseEnd(x);
  const sources:Point[]=x===0?[[-1.44,crossarmY,0],[1.44,crossarmY,0]]:[[x,crossarmY,0]];
  return <group>
    {sources.map((source,i)=>{
      const top=new Vector3(...source), bottom=new Vector3(...at);
      const direction=top.clone().sub(bottom);
      const length=direction.length();
      const axis=new Vector3(0,1,0);
      return <group key={i} position={at} quaternion={new Quaternion().setFromUnitVectors(axis,direction.normalize())}>
        <ShedStack top={length-.15} length={length-.38} count={17}/>
        <Bar a={[0,length,0]} b={[0,length-.19,0]} r={.066}/>
        <Bar a={[0,.25,0]} b={[0,.03,0]} r={.05}/>
      </group>;
    })}
    {box([x,phaseY-.016,0],[.36,.075,.25],highlight?'#7ce9f7':steel)}
    <Ring p={[x,phaseY+.25,0]} r={.32} tube={.034} mountY={phaseY+.14}/>
  </group>;
}
function Tower({z,heat,shieldX,shield,emphasis,strings=true}:{z:number;heat:number;shieldX:number;shield:number;strings?:boolean;emphasis:'neutral'|'shield'|'phase'}){
  const {levels,legCenters,legWidths,crossarmY,shieldY}=geometry;
  const heatColor=heat>.18?'#ff986b':steel;
  const legPoint=(i:number,side:number,edge:number,depth:number):Point=>
    [side*legCenters[i]+edge*legWidths[i],levels[i],depth*legWidths[i]*.88];
  const nodes=[-4.23,-3.25,-2.35,-1.65,-.82,0,.82,1.65,2.35,3.25,4.23];
  const chord=(x:number,j:number,upper:boolean):Point=>[x,crossarmY+(upper?.23+.37*(1-Math.abs(x)/4.23):0),j*.30];
  return <group position={[0,0,z]}>
    {[-1,1].map(side=><group key={side}>
      {box([side*legCenters[0],-.021,0],[1.11,.20,.96],'#89928f')}
      {levels.slice(1).map((y,j)=><group key={y}>
        {[-1,1].flatMap(edge=>[-1,1].map(d=><group key={edge+2*d}>
          <Bar a={legPoint(j,side,edge,d)} b={legPoint(j+1,side,edge,d)} r={.061} color={heatColor}/>
          {edge<0&&<Bar a={legPoint(j+1,side,edge,d)} b={legPoint(j+1,side,-edge,d)} r={.035} color={dark}/>}
          {edge*d>0&&<Bar a={legPoint(j,side,edge,d)} b={legPoint(j+1,side,-edge,d)} r={.031} color={steel}/>}
          {d<0&&<Bar a={legPoint(j,side,edge,d)} b={legPoint(j+1,side,edge,-d)} r={.029} color={dark}/>}
        </group>))}
      </group>)}
      <Bar a={[side*legCenters[6],crossarmY+.43,0]} b={[side*shieldX,shieldY,0]} r={.059} color={heatColor}/>
      <Bar a={[side*(legCenters[6]+.88),crossarmY+.43,0]} b={[side*shieldX,shieldY,0]} r={.038} color={steel}/>
      {shield>.01&&<Bar a={[side*shieldX,shieldY-.13,0]} b={[side*shieldX,shieldY,0]} r={.060} color={steel}/>}
    </group>)}
    {nodes.slice(1).map((x,i)=><group key={x}>
      {[-1,1].map(d=><group key={d}>
        <Bar a={chord(nodes[i],d,false)} b={chord(x,d,false)} r={.052} color={heatColor}/>
        <Bar a={chord(nodes[i],d,true)} b={chord(x,d,true)} r={.048} color={steel}/>
        <Bar a={chord(nodes[i],d,i%2===0)} b={chord(x,d,i%2!==0)} r={.032} color={dark}/>
        <Bar a={chord(x,d,false)} b={chord(x,d,true)} r={.028} color={steel}/>
      </group>)}
      <Bar a={chord(x,-1,false)} b={chord(x,1,false)} r={.030} color={dark}/>
    </group>)}
    {[-1.44,1.44].map(x=><Bar key={x} a={[x,crossarmY,-.30]} b={[x,crossarmY,.30]} r={.056} color={steel}/>)}
    {strings&&phases.map(x=><Suspension key={x} x={x} highlight={emphasis==='phase'}/>)}
  </group>;
}
function ShieldingGuides({x}:{x:number}){
  const {shieldY,phaseY}=geometry;
  const top:Point=[x,shieldY,.7], end:Point=[conductor[0],phaseY,.7];
  const angle=Math.atan2(end[0]-x,shieldY-phaseY);
  const rays:Point[]=[[x,phaseY+.07,.7],end];
  return <group>
    {rays.flatMap((p,j)=>Array.from({length:11},(_,i)=>{
      const point=(t:number):Point=>[x+(p[0]-x)*t,shieldY+(p[1]-shieldY)*t,top[2]];
      return <Bar key={j*11+i} a={point(i/11)} b={point((i+.58)/11)} r={.019} color={j?amber:aqua} glow/>;
    }))}
    {Array.from({length:10},(_,i)=>{
      const pt=(n:number):Point=>[x+.87*Math.sin(angle*n/10),shieldY-.87*Math.cos(angle*n/10),.7];
      return <Bar key={i} a={pt(i)} b={pt(i+1)} color={amber} r={.019} glow/>;
    })}
  </group>;
}
function Bolt({from,to,amount,color,seed,r=.07,bend=.43,branch=true}:{
  from:Point;to:Point;amount:number;color:string;seed:number;r?:number;bend?:number;branch?:boolean;
}){
  if(amount<=0)return null;
  const points:Point[]=Array.from({length:11},(_,i)=>{
    const u=i/10,offset=Math.sin(Math.PI*u)*bend;
    return [from[0]+(to[0]-from[0])*u+Math.sin(i*6.21+seed)*offset,
      from[1]+(to[1]-from[1])*u,from[2]+(to[2]-from[2])*u+Math.sin(i*2.41+seed)*offset];
  });
  const count=Math.max(1,Math.ceil(amount*10));
  return <>{points.slice(1,count+1).map((p,i)=><group key={i}>
    <Bar a={points[i]} b={p} color={color} glow r={r}/>
    <Bar a={points[i]} b={p} color="#fff9e9" glow r={r*.43}/>
    {branch&&i%4===1&&<Bar a={p} b={[p[0]+.6,p[1]-.72,p[2]+.53]} color={color} glow r={r*.3}/>}
  </group>)}</>;
}
function Traces({p,phase=false,shieldX=1.32}:{p:number;phase?:boolean;shieldX?:number}){
  if(p<=0||p>=1)return null;
  const [x,y]=phase?[conductor[0],conductor[1]]:[shieldX,geometry.shieldY];
  const reach=p*1.7, height=reach<.15?geometry.shieldY-(geometry.shieldY-geometry.crossarmY)*reach/.15:Math.max(0,geometry.crossarmY*(1-(reach-.15)/.85));
  const legX=reach<.15?shieldX+(1.84-shieldX)*reach/.15:1.84+.29*(1-height/geometry.crossarmY);
  return <>{[-1,1].map(dir=><mesh key={dir} position={[x,y-(phase?.94:.51)*Math.sin(Math.PI*(p*1.7%1)),dir*span*p*1.7]}>
    <sphereGeometry args={[.17,12,9]}/><meshBasicMaterial color={phase?violet:aqua}/>
  </mesh>)}
    {!phase&&reach<1&&[-1,1].map(side=><mesh key={'leg'+side} position={[legX,height,side*(reach<.15?.18:.18+.12*(1-height/geometry.crossarmY))]}>
      <sphereGeometry args={[.19,12,9]}/><meshBasicMaterial color={aqua}/>
    </mesh>)}
  </>;
}
function Footing({improved,p}:{improved:boolean;p:number}){
  const legs=[-geometry.legCenters[0],geometry.legCenters[0]];
  const lateral=improved?4.4:2.9;
  const grounding:Point[][]=legs.map(x=>[[x,.5,.25],[x,-.74,.25],[x,-1.22,.25]]);
  return <>
    {box([-.1,-.04,-14],[34,.085,28],'#47615d')}
    {box([.0,-.58,.95],[10,.51,.16],'#866749')}
    {box([.0,-1.22,.95],[10,.64,.16],'#594840')}
    {grounding.map((r,i)=><group key={i}>
      <Bar a={r[0]} b={r[2]} color={amber} r={.088}/>
      <Bar a={r[1]} b={[Math.sign(r[1][0])*lateral,-.74,.25]} color={amber} r={.056}/>
      {p>0&&[0,1,2].map(n=><mesh key={n} position={[r[1][0],-.82,.86]}
        rotation={[Math.PI/2,0,0]} scale={.33+(p+n/3)%1}>
        <torusGeometry args={[1.15,.026,6,30]}/><meshBasicMaterial color={aqua} transparent opacity={.58}/>
      </mesh>)}
    </group>)}
  </>;
}
function Arrester({on}:{on:boolean}){
  const x=conductor[0]-.62;
  const top=geometry.crossarmY-.12, bottom=geometry.phaseY+.16;
  return <group>
    <group position={[x,0,.20]}><ShedStack top={top} length={top-bottom} count={13} composite/></group>
    <Bar a={arm} b={[x,top,.20]} r={.047} color={steel}/>
    <Bar a={[x,bottom,.20]} b={conductor} r={.045} color={on?aqua:steel} glow={on}/>
    {on&&<Bar a={[x,top,.25]} b={[x,bottom,.25]} r={.063} color={aqua} glow/>}
  </group>;
}
export function Stations({opening,t}:{opening:number;t:number}){
  const housing=useMemo(createTransformerHousing,[]);
  const second=useMemo(createTransformerHousing,[]);
  return <>
    <BaseLandscape/>
    {[-1,1].map((side,i)=><group key={side} position={[side*4.7,0,side*2.8]} rotation={[0,-.36,0]}>
      {box([0,-.025,0],[7,.09,6],'#939996')}
      <Pole opening={opening} time={t} grading={0} cut={opening>.05}/>
      <group position={[.5,1.45,-4]} scale={.76}><primitive object={i===0?housing.body:second.body}/></group>
      <Bar a={[0,head,0]} b={[side*-3,head+.45,side*-3]} r={.04} color={opening>.85?steel:aqua}/>
    </group>)}
  </>;
}
export function LineWorld({t,shield,shieldX,heat,bolt,bypass,flash,ac,pulse,footing,improved,angle,arrester,clamp,emphasis,assembly}:{
  t:number;shield:number;shieldX:number;heat:number;bolt:number;bypass:boolean;flash:number;ac:number;
  assembly?:{supports:number[];strings:boolean;phases:boolean;paint?:number|null;clouds?:boolean;landscape?:boolean;};
  pulse:number;footing:boolean;improved:boolean;angle:boolean;arrester:boolean;clamp:boolean;emphasis:'neutral'|'shield'|'phase';
}){
  const supports=assembly?.supports??spans;
  const showPhases=assembly?.phases??true;
  const groundLightning:Point=[shieldX,strike[1],0];
  return <>
    {footing?<Footing improved={improved} p={pulse}/>:(assembly?.landscape??true)&&<BaseLandscape/>}
    {supports.map(z=><Tower key={z} z={z} heat={z===0?heat:0} shield={shield} shieldX={shieldX} emphasis={emphasis} strings={assembly?.strings}/>)}
    {supports.slice(0,-1).map(z=><group key={z}>
      {showPhases&&phases.flatMap(x=>[-1,1].flatMap(dx=>[-1,1].map(dy=><Wire key={x+':'+dx+':'+dy}
        points={route(z,x+dx*.105,geometry.phaseY+dy*.105,.94)} r={.024} color={x===assembly?.paint?'#ec8a36':emphasis==='phase'?'#75a7bf':'#536f89'}/>)))}
      {showPhases&&phases.flatMap(x=>[.22,.43,.64,.84].map(f=>{
        const at=geometry.phaseY-.94*Math.sin(Math.PI*f);
        return <group key={x+':'+f}>
          {box([x,at,z+f*span],[.29,.035,.042],steel)}
          {box([x,at,z+f*span],[.035,.29,.042],steel)}
        </group>;
      }))}
      {shield>.01&&[-1,1].map(side=><Wire key={side} points={route(z,side*shieldX,geometry.shieldY,.5)} r={.026} color={emphasis==='shield'?aqua:steel}/>)}
    </group>)}
    {angle&&<ShieldingGuides x={shieldX}/>}
    {bolt>0&&<Bolt from={[bypass?6:2.9,14.5,.09]} to={bypass?conductor:groundLightning} amount={bolt}
      color={bypass?violet:'#94ddff'} seed={8} bend={.78}/>}
    <Traces p={pulse} phase={bypass} shieldX={shieldX}/>
    {flash>0&&<Bolt from={bypass?conductor:arm} to={bypass?arm:conductor}
      amount={flash} seed={5} bend={.35} r={.048} color={amber} branch={false}/>}
    {ac>0&&<Bolt from={arm} to={conductor} amount={1} seed={Math.floor(t*14)%5} bend={.38}
      r={.032+ac*.025} color="#ff947c" branch={false}/>}
    {arrester&&<Arrester on={clamp}/>}
    {!footing&&(assembly?.clouds??true)&&[-1,1,2].map((n,i)=><mesh key={n} position={[n*8+Math.sin(t*.17+i)*2,14+i*.54,-12-i*8]} scale={[8,1.3,3.3]}>
      <sphereGeometry args={[1,20,12]}/><meshStandardMaterial color={i%2?'#344461':'#4a5770'}/>
    </mesh>)}
  </>;
}
