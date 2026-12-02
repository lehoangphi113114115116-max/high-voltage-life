import {useMemo} from 'react';
import {DoubleSide,Vector3,CatmullRomCurve3} from 'three';
import {Bar,head,LineLandscape,Pole,type Point} from '../breaker-500kv/model';
import {createTransformerHousing} from '../../illustration/transformer-housing';

const metal='#aebfc2',dark='#5d767d',ground='#7a9a78',glass='#78c6af',cream='#e7d4ab';
const fieldColors=['#5ba7e4','#84c4e3','#ffdc6f','#ff785a'];
const around=[0,1,2,3];
export const live=2.9;
export const terminal:Point=[.1,live,0];

function Pipe({points,r=.025,color=metal}:{points:Point[];r?:number;color?:string}){
  const path=useMemo(()=>new CatmullRomCurve3(points.map(p=>new Vector3(...p))),[points]);
  return <mesh><tubeGeometry args={[path,30,r,8,false]}/><meshStandardMaterial color={color} metalness={.33} roughness={.44}/></mesh>;
}
function Box({p,size,color}:{p:Point;size:Point;color:string}){
  return <mesh position={p}><boxGeometry args={size}/><meshStandardMaterial color={color} roughness={.69}/></mesh>;
}
function Disc({p,top,bottom,height,color}:{p:Point;top:number;bottom:number;height:number;color:string}){
  return <mesh position={p}>
    <cylinderGeometry args={[top,bottom,height,24]}/><meshStandardMaterial color={color} roughness={.35} metalness={color===metal?.28:.03}/>
  </mesh>;
}
function Sphere({p,r,color}:{p:Point;r:number;color:string}){
  return <mesh position={p}><sphereGeometry args={[r,26,16]}/><meshStandardMaterial color={color} metalness={.38} roughness={.32}/></mesh>;
}
export function ShedStack({top,length,count,composite=false}:{top:number;length:number;count:number;composite?:boolean}){
  const pitch=length/count;
  return <group>
    {composite&&<Bar a={[0,top,0]} b={[0,top-length,0]} r={.085} color="#7a7775"/>}
    {Array.from({length:count},(_,i)=>{
      const y=top-(i+.5)*pitch;
      const size=composite?(i%2?.175:.229):.30;
      return <group key={i}>
        <Disc p={[0,y,0]} top={size*.58} bottom={size} height={pitch*.29} color={composite?'#75888b':glass}/>
        {!composite&&<>
          <Disc p={[0,y+pitch*.25,0]} top={.09} bottom={.105} height={pitch*.65} color={metal}/>
          <Disc p={[0,y-pitch*.23,0]} top={.089} bottom={.09} height={pitch*.34} color={metal}/>
        </>}
      </group>;
    })}
  </group>;
}
export function Ring({p,r=.53,tube=.064,oval=1,mountY,active=false}:{
  p:Point;r?:number;tube?:number;oval?:number;mountY:number;active?:boolean;
}){
  const color=active?'#ffde99':metal;
  return <group>
    <mesh position={p} rotation={[Math.PI/2,0,0]} scale={[oval,1,1]}>
      <torusGeometry args={[r,tube,14,73]}/><meshStandardMaterial color={color} metalness={.54} roughness={.29} emissive={active?'#956224':'#000000'} emissiveIntensity={active?.21:0}/>
    </mesh>
    {[-1,1].map(s=><Bar key={s} a={[p[0]+s*r*oval,p[1],p[2]]}
      b={[p[0]+s*.09,mountY,p[2]]} r={.035} color={color}/>)}
  </group>;
}
function Bundle({x,y,length=22}:{x:number;y:number;length?:number}){
  return <group>
    {around.map(n=>{
      const a=Math.PI/4+n*Math.PI/2, xx=x+.24*Math.cos(a),yy=y+.24*Math.sin(a);
      return <Pipe key={n} points={[[xx,yy-.62,-length/2],[xx,yy-.20,-length/4],[xx,yy,0],[xx,yy-.21,length/4],[xx,yy-.66,length/2]]} r={.031}/>;
    })}
    {[-.53,.53,2.75,-2.75,5.65,-5.65].map(z=><group key={z}>
      <Box p={[x,y-.025,z]} size={[.39,.036,.047]} color={metal}/>
      <Box p={[x,y-.025,z]} size={[.036,.39,.047]} color={metal}/>
    </group>)}
  </group>;
}
function Tower(){
  return <group position={[-2.9,0,0]}>
    {[-1,1].flatMap(x=>[-1,1].map(z=><Bar key={`${x}${z}`}
      a={[x*1.45,0,z*.98]} b={[x*.25,8.18,z*.27]} r={.072} color={dark}/>))}
    {[.21,.43,.64,.82].map((v,i)=><group key={v}>
      {[-1,1].map(z=><group key={z}>
        <Bar a={[-1.2+v,v*7.8,z*.65]} b={[1.2-v,v*7.8,z*.65]} r={.039} color={dark}/>
        <Bar a={[(i%2?1:-1)*(1.47-v),v*7.8-1.55,z*.73]}
          b={[(i%2?-1:1)*(1.33-v),v*7.8,z*.65]} r={.036} color={dark}/>
      </group>)}
    </group>)}
    {[5.78,6.86,7.88].map((yy,i)=><group key={yy}>
      {[-1,1].map(z=><group key={z}>
        <Bar a={[-.44,yy+.25,z*.31]} b={[3-i*.42,yy,z*.08]} r={.042} color={dark}/>
        <Bar a={[.43,yy-.49,z*.42]} b={[3-i*.42,yy,z*.08]} r={.041} color={dark}/>
      </group>)}
    </group>)}
  </group>;
}
export function StringAssembly({ring=0,radius=.53,tube=.064,offset=0,hero=false,tower=false,groundArm=false}:{
  ring:number;radius?:number;tube?:number;offset?:number;hero?:boolean;tower?:boolean;groundArm?:boolean;
}){
  return <>
    {tower?<Tower/>:<Bar a={[-2.37,5.78,0]} b={[.1,5.78,0]} r={.056} color={dark}/>}
    <group position={[.1,0,0]}>
      <ShedStack top={5.72} length={2.48} count={16}/>
      <Bar a={[0,3.26,0]} b={[0,live,0]} r={.075}/>
      <Box p={[0,live,0]} size={[.29,.19,.33]} color={metal}/>
      {ring>.02&&<Ring p={[0,live+.31+offset+(1-ring)*-.85,0]}
        r={radius} tube={tube} mountY={live+.13} active={hero}/>}
      <Bundle x={0} y={live-.17} length={tower?30:17}/>
    </group>
    {tower&&<>
      {[-1,1].map((side,i)=><group key={side} position={[-.32-i*.42,1.08+i*1.02,side*.65]}>
        <ShedStack top={5.72} length={2.48} count={14}/>
        <Bundle x={0} y={live-.17} length={25}/>
      </group>)}
    </>}
    {groundArm&&<Bar a={[-2.37,3.18,0]} b={[-.91,3.18,0]} r={.048} color="#59777d"/>}
  </>;
}
export function BaseLandscape(){
  return <>
    <Box p={[0,-.09,0]} size={[110,.13,102]} color={ground}/>
    {[-1,1].flatMap(s=>[0,1,2].map(i=><mesh key={`${s}${i}`} position={[s*(13+i*8),-.15,-12+i*13]} scale={[8+i,1.35+i*.48,4.8]}>
      <sphereGeometry args={[1,16,12]}/><meshStandardMaterial color={s>0?'#7ba591':'#60917e'}/>
    </mesh>))}
  </>;
}
export function Electrode({tip,rounded}:{tip:number;rounded:number}){
  return <group>
    <Bar a={[-2.65,3.04,0]} b={[2.65,3.04,0]} r={.255} color={metal}/>
    <Sphere p={[-2.6,3.04,0]} r={.255} color={metal}/>
    <Sphere p={[2.6,3.04,0]} r={.255} color={metal}/>
    {tip>.02&&rounded<.99&&<Disc p={[0,3.23+tip*.38,0]} top={.009} bottom={.21}
      height={tip*.78*(1-rounded*.65)} color={cream}/>}
    {rounded>.02&&<Sphere p={[0,3.29,0]} r={rounded*.43} color={metal}/>}
    <Bar a={[-2.04,.77,0]} b={[-2.04,2.82,0]} r={.06} color={dark}/>
    <Bar a={[2.04,.77,0]} b={[2.04,2.82,0]} r={.06} color={dark}/>
  </group>;
}
export function CoronaGlow({center,strength,t}:{center:Point;strength:number;t:number}){
  if(strength<.01)return null;
  return <group position={center}>
    {[0,1,2,3].map(i=><mesh key={i} scale={[1,.84,1]}>
      <sphereGeometry args={[.085+i*.046,19,11]}/>
      <meshBasicMaterial color={i<2?'#e9b4ff':'#9f8bff'} transparent opacity={strength*(.49-i*.079)*(.88+.12*Math.sin(t*10+i))}
        depthWrite={false}/>
    </mesh>)}
  </group>;
}
export function FieldSlice({center,intensity,opacity=1,partial=false,upper=false}:{
  center:Point;intensity:number;opacity?:number;partial?:boolean;upper?:boolean;
}){
  if(opacity<.01)return null;
  const step=.20+(1-intensity)*.08;
  const start=partial?-.95:0, sweep=partial?2.35:upper?Math.PI:2*Math.PI;
  return <group position={center}>
    {[0,1,2,3,4].map(i=><mesh key={i} scale={[1.42,.85,1]} position={[0,0,.08]}>
      <ringGeometry args={[.14+i*step,.152+i*step,72,1,start,sweep]}/>
      <meshBasicMaterial color={fieldColors[Math.max(0,Math.min(3,Math.round(intensity*3.6-i*.78)))]}
        transparent opacity={opacity*(.58-i*.055)} side={DoubleSide} depthWrite={false}/>
    </mesh>)}
    {[0,1,2,3].map(i=><mesh key={i} scale={[1.42,.85,1]} position={[0,0,.069]}>
      <ringGeometry args={[.15+i*step,.15+(i+1)*step,56,1,start,sweep]}/>
      <meshBasicMaterial color={fieldColors[Math.max(0,Math.min(3,Math.round(intensity*3.6-i*.78)))]}
        transparent opacity={opacity*(.28-i*.043)} side={DoubleSide} depthWrite={false}/>
    </mesh>)}
    {upper&&[1,3].map(i=><mesh key={i} scale={[1.42,.85,1]}>
      <sphereGeometry args={[.15+i*step,28,13,0,2*Math.PI,0,Math.PI/2]}/>
      <meshBasicMaterial color="#8cc6e6" transparent opacity={opacity*.085} side={DoubleSide} depthWrite={false}/>
    </mesh>)}
    {Array.from({length:partial?5:upper?7:12},(_,i)=>{
      const a=partial?-.82+i*.48:upper?(i+.5)*Math.PI/7:i*Math.PI/6;
      const x=Math.cos(a),yy=Math.sin(a),d=.88+step;
      return <Bar key={i} a={[x*.2,yy*.12,.09]} b={[x*d*1.42,yy*d*.85,.09]} r={.006} color="#c4e6ff"/>;
    })}
  </group>;
}
export function DeadEnd(){
  return <group position={[0,3.1,0]} rotation={[0,0,Math.PI/2]}>
    <ShedStack top={1.65} length={2.88} count={25} composite/>
    <Ring p={[0,-1.01,0]} r={.53} tube={.064} mountY={-1.25} active/>
    <Bar a={[0,1.65,0]} b={[0,2.55,0]} r={.09} color={dark}/>
    <Bar a={[0,-1.23,0]} b={[0,-2.64,0]} r={.075}/>
    <Box p={[0,-1.4,0]} size={[.32,.27,.31]} color={metal}/>
  </group>;
}
function Transformer(){
  const m=useMemo(createTransformerHousing,[]);
  return <group position={[0,1.59,0]}>
    <primitive object={m.body}/>
    <Ring p={[-1.05,3.27,-.24]} r={.45} tube={.062} mountY={3.36} active/>
  </group>;
}
export function Apparatus({kind}:{kind:'bushing'|'arrester'|'breaker'}){
  return <>
    <Box p={[0,.005,0]} size={[11.8,.055,10]} color="#acb39b"/>
    <group position={[-4.8,0,-5.2]} scale={.63}><Pole opening={0} grading={0}/></group>
    <group position={[5.3,0,-4.7]} scale={.65}><Pole opening={0} grading={0}/></group>
    {kind==='bushing'?<Transformer/>:kind==='arrester'?<>
      <Box p={[0,.12,0]} size={[1.6,.24,1.7]} color="#a6b3a6"/>
      <Disc p={[0,.77,0]} top={.22} bottom={.22} height={1.28} color={dark}/>
      <ShedStack top={4.66} length={3.3} count={29} composite/>
      <Disc p={[0,4.78,0]} top={.19} bottom={.18} height={.23} color={metal}/>
      <Ring p={[0,4.43,0]} r={.59} tube={.08} mountY={4.79} active/>
      <Bar a={[0,4.89,0]} b={[2.9,5.05,-1]} r={.033}/>
    </>:<>
      <Pole opening={0} grading={0}/>
      <Ring p={[0,head+.105,0]} r={.45} oval={1.99} tube={.064} mountY={head+.10} active/>
    </>}
  </>;
}
export function FarLine(){
  return <group position={[-13,-.17,-15]} scale={.69}><LineLandscape time={0} outgoing={0} incoming={0}/></group>;
}
