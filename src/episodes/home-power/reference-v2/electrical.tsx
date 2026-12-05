import {useEffect,useMemo} from 'react';
import {BufferAttribute,CanvasTexture,CatmullRomCurve3,Color,ExtrudeGeometry,LineCurve3,MeshStandardMaterial,QuadraticBezierCurve3,CurvePath,Shape,SRGBColorSpace,TubeGeometry,Vector3} from 'three';
import {smoothStep} from '../../../illustration/motion';
import {Contact,Cylinder,Round,Slab} from './architecture';
import type {Vector3Tuple as Point} from 'three';

export const copper='#ad6940', jacket={L:'#c31925',N:'#164dbd',PE:'#227f3c'}, cueColor={L:'#ff7071',N:'#66a5ff',PE:'#f5d643'};
export function ease(t:number,start:number,d=.60){return smoothStep((t-start)/d);}
export function face(text:string,foreground='#223034',background='#eef0e4'){
  const c=document.createElement('canvas');c.width=256;c.height=90;
  const g=c.getContext('2d')!;g.fillStyle=background;g.fillRect(0,0,256,90);
  g.fillStyle=foreground;g.font='bold 43px sans-serif';g.textAlign='center';g.textBaseline='middle';
  g.fillText(text,128,46,245);const map=new CanvasTexture(c);map.colorSpace=SRGBColorSpace;return map;
}
export function Label({text,at,w=.22,h=.072,ink,bg}:{text:string;at:Point;w?:number;h?:number;ink?:string;bg?:string}){
  const map=useMemo(()=>face(text,ink,bg),[text,ink,bg]);useEffect(()=>()=>map.dispose(),[map]);
  return <mesh position={at}><planeGeometry args={[w,h]}/><meshStandardMaterial map={map} roughness={.72}/></mesh>;
}
function Screw({at,r=.047}:{at:Point;r?:number}){
  return <group position={at}><Cylinder at={[0,0,0]} r={r} length={r*.38} axis="z" color="#b0b7b1" metal={.72}/>
    <Slab at={[0,0,r*.201]} size={[r*1.26,r*.20,r*.055]} r={.001} color="#3a4444"/></group>;
}
function PathSolid({outline,width,at,color}:{outline:[number,number][];width:number;at:Point;color:string}){
  const geo=useMemo(()=>{
    const shape=new Shape();outline.forEach(([z,y],i)=>i?shape.lineTo(-z,y):shape.moveTo(-z,y));shape.closePath();
    return new ExtrudeGeometry(shape,{depth:width,steps:1,bevelEnabled:true,bevelThickness:.014,bevelSize:.012,bevelSegments:2,curveSegments:1});
  },[outline,width]);
  useEffect(()=>()=>geo.dispose(),[geo]);
  return <mesh position={at} rotation={[0,Math.PI/2,0]} geometry={geo} castShadow>
    <meshStandardMaterial color={color} roughness={.45}/>
  </mesh>;
}
const bodyProfile:[number,number][]=[[0,-.48],[.31,-.48],[.35,-.32],[.53,-.26],[.53,.27],[.35,.32],[.31,.48],[0,.48]];
const dinProfile:[number,number][]=[[0,-.17],[.08,-.17],[.08,-.12],[.14,-.12],[.14,-.09],[.029,-.09],[.029,.09],[.14,.09],[.14,.12],[.08,.12],[.08,.17],[0,.17]];
export function Wire({path,kind,t,r=.018,muted=false,active=false,amount=1,fault=false,conduit=false,sag=false}:{
 path:Point[];kind:keyof typeof jacket;t:number;r?:number;muted?:boolean;active?:boolean;amount?:number;fault?:boolean;conduit?:boolean;sag?:boolean;
}){
  const key=JSON.stringify(path);
  const curve=useMemo(()=>{
    const points=(JSON.parse(key) as Point[]).map(p=>new Vector3(...p));
    if(sag)return new CatmullRomCurve3(points);
    const q=new CurvePath<Vector3>();let head=points[0];
    for(let i=1;i+1<points.length;i++){
      const p=points[i],prev=points[i-1],next=points[i+1];
      const radius=Math.min(.09,p.distanceTo(prev)*.24,p.distanceTo(next)*.24);
      const a=p.clone().lerp(prev,radius/Math.max(.001,p.distanceTo(prev)));
      const b=p.clone().lerp(next,radius/Math.max(.001,p.distanceTo(next)));
      if(head.distanceTo(a)>.0001)q.add(new LineCurve3(head,a));
      if(a.distanceTo(b)>.0001)q.add(new QuadraticBezierCurve3(a,p,b));
      head=b;
    }
    if(head.distanceTo(points.at(-1)!)>.0001)q.add(new LineCurve3(head,points.at(-1)!));
    return q;
  },[key,sag]);
  const segments=64;
  const mesh=useMemo(()=>{
    const geo=new TubeGeometry(curve,segments,r,12,false);
    if(kind==='PE'&&!conduit){
      const attr=geo.getAttribute('uv'),colors=new Float32Array(attr.count*3);
      const green=new Color(jacket.PE),yellow=new Color('#e9c425');
      for(let i=0;i<attr.count;i++){
        const lane=(attr.getY(i)+attr.getX(i)*7)%1;
        const color=lane<.31?yellow:green;
        colors.set([color.r,color.g,color.b],i*3);
      }
      geo.setAttribute('color',new BufferAttribute(colors,3));
    }
    return geo;
  },[curve,r,kind,conduit]);
  useEffect(()=>()=>mesh.dispose(),[mesh]);
  const material=useMemo(()=>new MeshStandardMaterial({
    color:conduit?'#a4aaa3':kind==='PE'?'#ffffff':jacket[kind],
    vertexColors:kind==='PE'&&!conduit,roughness:.61,
  }),[kind,conduit]);
  useEffect(()=>()=>material.dispose(),[material]);
  if(amount<.01)return null;
  const count=Math.max(1,Math.round(segments*amount))*72;
  mesh.setDrawRange(0,Math.min(mesh.index!.count,count));
  return <group>
    <mesh geometry={mesh} material={material} castShadow
      material-color={conduit?'#a4aaa3':kind==='PE'?(muted?'#86908a':'#ffffff'):(muted?({L:'#834442',N:'#3e5685'})[kind]:jacket[kind])}/>
    {(active||fault)&&amount>.96&&[.22,.50,.78].map((u,i)=>{
      const phase=kind==='N'?Math.PI:0;
      const f=u+.062*Math.sin(t*7.1+phase+i*.48);
      return <mesh key={u} position={curve.getPointAt(f)}><sphereGeometry args={[r*1.25,10,8]}/>
        <meshBasicMaterial color={fault?'#ffad48':cueColor[kind]}/></mesh>;
    })}
  </group>;
}
export function Junction({depth=.12}:{depth?:number}){
  return <group>
    <Slab at={[0,0,0]} size={[.107,.108,depth]} r={.014} color="#646d6b"/>
    <Slab at={[0,0,depth*.51]} size={[.083,.085,.008]} r={.009} color="#3c4949"/>
    {[-1,1].map(i=><Screw key={i} at={[i*.044,0,depth*.57]} r={.006}/>)}
  </group>;
}
export function Meter({t,loaded}:{t:number;loaded:boolean}){
  const last=loaded?Math.floor(t*.74)%10:0;
  return <group>
    <Slab at={[0,0,0]} size={[.236,.349,.118]} color="#2f3636" r={.021}/>
    <Slab at={[0,.036,.071]} size={[.218,.248,.031]} color="#c6cdc3" r={.013}/>
    <Slab at={[0,.063,.089]} size={[.147,.074,.012]} color="#33484b" r={.007}/>
    <Label at={[0,.064,.096]} text={'00432.'+last} w={.128} h={.039} ink="#23332e" bg="#9eb2a2"/>
    <Label at={[0,.016,.089]} text="kWh" w={.061} h={.019} bg="#c6cdc3"/>
    <Label at={[0,.125,.087]} text="METER" w={.096} h={.016} bg="#c6cdc3"/>
    <Round at={[.075,.019,.091]} scale={[.008,.008,.005]} color={loaded&&Math.sin(t*6)>.7?'#ef5132':'#893a34'}/>
    <Slab at={[0,-.115,.071]} size={[.220,.095,.030]} color="#555d58" r={.010}/>
    <Screw at={[0,-.131,.09]} r={.009}/>
    {[-.07,-.024,.024,.07].map(x=><Cylinder key={x} at={[x,-.16,.052]} r={.010} length={.028} color="#9b8160" metal={.55}/>)}
  </group>;
}
export function Plate({socket=false,ground=false,on=true}:{socket?:boolean;ground?:boolean;on?:boolean}){
  return <group>
    <Slab at={[0,0,0]} size={[.142,.127,.021]} color="#d8d9d1" r={.012}/>
    <Slab at={[0,0,.014]} size={[.118,.105,.012]} color="#eeeade" r={.011}/>
    {socket?<>
      <Slab at={[0,0,.022]} size={[.078,.073,.008]} color="#c2c4ba" r={.01}/>
      {[-.022,.022].map(x=><Cylinder key={x} at={[x,.006,.027]} r={.008} length={.005} axis="z" color="#232d30"/>)}
      {ground&&<Slab at={[0,-.021,.028]} size={[.020,.010,.003]} r={.002} color="#252e2e"/>}
    </>:<group position={[0,0,.026]} rotation={[on?-.12:.17,0,0]}>
      <Slab at={[0,0,0]} size={[.077,.080,.012]} color="#e6e4d7" r={.006}/>
      <Slab at={[0,.034,.009]} size={[.036,.003,.003]} color="#748e81" r={.001}/>
    </group>}
  </group>;
}
export function Module({width=.28,kind='MCB',open=false,highlight=false}:{width?:number;kind?:'MCB'|'RCBO'|'TỔNG';open?:boolean;highlight?:boolean}){
  const faceColor=highlight?'#f5eada':'#e1e3da';
  return <group>
    <PathSolid width={width} outline={bodyProfile} at={[-width/2,0,0]} color={faceColor}/>
    {[-.38,.38].flatMap(y=>(width>.43?[-.13,.13]:[0]).map(x=><group key={x+','+y} position={[x,y,.324]}>
      <Cylinder at={[0,0,0]} r={.061} length={.013} color="#536263" axis="z"/>
      <Screw at={[0,0,.013]} r={.036}/>
    </group>))}
    <Slab at={[0,.137,.548]} size={[width*.88,.035,.017]} r={.006} color={kind==='RCBO'?'#42745b':'#56796d'}/>
    <Slab at={[0,-.016,.545]} size={[width*.63,.099,.034]} r={.017} color="#465458"/>
    <group position={[kind==='RCBO'?-.067:0,-.008,.589]} rotation={[open?.51:-.29,0,0]}>
      <Slab at={[0,0,0]} size={[width*(kind==='RCBO'?.36:.55),.079,.073]} r={.017} color="#283535"/>
      {[-.021,-.004,.014].map(y=><Slab key={y} at={[0,y,.04]} size={[width*.28,.007,.005]} r={.002} color="#475555"/>)}
    </group>
    <Label at={[0,-.153,.548]} text={kind} w={width*.74} h={.048} bg={faceColor}/>
    {kind==='RCBO'&&<>
      <Slab at={[width*.26,.048,.562]} size={[.110,.069,.027]} color="#e8bf64" r={.011}/>
      <Label at={[width*.26,.049,.577]} text="TEST" w={.079} h={.024} bg="#e8bf64"/>
    </>}
    <Slab at={[-width*.34,-.404,-.032]} size={[.086,.108,.102]} r={.009} color="#73827d"/>
  </group>;
}
const slots=[-.54,-.212,.115,.444,.884];
function TerminalStrip({at,earth}:{at:Point;earth:boolean}){
  const color=earth?'#306444':'#28558b';
  return <group position={at}>
    <Slab at={[0,0,0]} size={[1.13,.141,.154]} color={color} r={.023}/>
    <Slab at={[0,0,.083]} size={[.83,.094,.044]} color="#ab8655" r={.008} mat="aluminum"/>
    {[-.33,-.20,-.07,.06,.19,.32].map(x=><Screw key={x} at={[x,0,.116]} r={.034}/>)}
    <Label at={[.484,0,.090]} text={earth?'PE':'N'} w={.132} h={.068} ink="#fff1dc" bg={color}/>
  </group>;
}
export function Board({t,main,door,branches,pe,rcbo,trip,mainOpen,highlight}:{
 t:number;main:number;door:number;branches:number[];pe:boolean;rcbo:boolean;trip:boolean;mainOpen:boolean;highlight:boolean;
}){
  return <group>
    {door>.02&&<group scale={door}>
      <Slab at={[0,0,-.10]} size={[3.17,2.19,.22]} color="#434e4d" r={.094}/>
      <Slab at={[0,0,.026]} size={[2.99,2.02,.095]} color="#82918c" r={.056}/>
      {[-1.53,1.53].map(x=><Slab key={x} at={[x,0,.129]} size={[.10,2.07,.157]} color="#d4dad0" r={.030}/>)}
      {[-1.035,1.035].map(y=><Slab key={y} at={[0,y,.128]} size={[3.12,.10,.155]} color="#d4dad0" r={.029}/>)}
      <PathSolid outline={dinProfile} width={2.83} at={[-1.415,.19,.095]} color="#b8c4c0"/>
      <Slab at={[.08,-.393,.207]} size={[2.29,.101,.125]} color="#483e36" r={.021}/>
      {[-.96,-.54,-.212,.115,.444,.81].map(x=><Slab key={x} at={[x,-.329,.291]} size={[.052,.11,.031]} color={copper} r={.006}/>)}
      <TerminalStrip earth={false} at={[-.73,-.67,.175]}/>
      {pe&&<TerminalStrip earth at={[.74,-.67,.175]}/>}
      <group position={[1.56,0,.181]} rotation={[0,-door*1.72,0]}>
        <Slab at={[-1.49,0,0]} size={[3.01,2.07,.079]} color="#657779" r={.071}/>
        <Slab at={[-1.52,0,.051]} size={[2.53,1.63,.041]} color="#526d76" r={.060} mat="aluminum"/>
        <Slab at={[-2.76,0,.091]} size={[.162,.33,.075]} color="#27353a" r={.026}/>
      </group>
    </group>}
    {main>.015&&<group position={[-1.04,.19,.247+(1-main)*.36]} scale={main}>
      <Module width={.55} kind="TỔNG" open={mainOpen}/>
    </group>}
    {branches.map((p,i)=>p>.012&&<group key={i} position={[slots[i],.19,.247+(1-p)*.36]} scale={p}>
      <Module width={i===4?.53:.27} kind={i===4&&rcbo?'RCBO':'MCB'}
        open={i===4&&trip} highlight={i===4&&highlight}/>
    </group>)}
  </group>;
}
export function RCBOExploded({t,amount,fault,trip}:{t:number;amount:number;fault:boolean;trip:boolean}){
  return <group position={[0,.04,0]}>
    <Contact at={[0,-1.505,-.3]} scale={[3.76,2.6]}/>
    <Slab at={[0,-1.48,-.26]} size={[3.54,.16,2.43]} color="#25363b" r={.08} mat="concrete"/>
    <group position={[-amount*1.32,0,-.29]} scale={[2.25,2.54,1.53]}>
      <Module width={.72} kind="RCBO" highlight/>
    </group>
    {amount>.1&&<group position={[.36*amount,.05,0]} scale={.84+amount*.16}>
      <Slab at={[0,0,-.328]} size={[1.32,2.19,.18]} color="#566663" r={.068}/>
      <Slab at={[0,-.005,-.40]} size={[1.19,2.10,.12]} color="#a3af9d" r={.027}/>
      <group position={[0,-.14,.12]} rotation={[Math.PI*.5,0,0]}>
        <mesh><torusGeometry args={[.49,.119,24,60]}/><meshStandardMaterial color="#294f58" metalness={.54} roughness={.37}/></mesh>
        {Array.from({length:11},(_,i)=><group key={i} rotation={[0,0,Math.PI*(1.01+i*.045)]}>
          <mesh position={[.495,0,0]} rotation={[0,Math.PI*.5,0]}><torusGeometry args={[.119,.0105,10,22]}/>
            <meshStandardMaterial color="#b87b46" metalness={.71} roughness={.34}/></mesh>
        </group>)}
      </group>
      {(['L','N'] as const).map((id,i)=>{
        const x=i===0?-.30:.30;
        const color=id==='L'?'#bd8854':'#9a8d71';
        return <group key={id}>
          <Wire t={t} path={[[x,-1.40,.12],[x,-.55,.12],[x,.39,.12],[x,.534,.12]]}
            kind={id} r={.055} active={!trip} muted={id==='N'&&fault}/>
          <Wire t={t} path={[[x,.755,.12],[x,1.03,.12],[x,1.23,.12]]}
            kind={id} r={.055} active={!trip} muted={id==='N'&&fault}/>
          <Cylinder at={[x,.755,.139]} r={.072} length={.055} axis="z" color={color} metal={.73}/>
          <group position={[x,.534,.153]} rotation={[0,0,trip?(i===0?.72:-.72):0]}>
            <Slab at={[0,.105,0]} size={[.071,.242,.071]} color={color} r={.020} mat="aluminum"/>
            <Cylinder at={[0,0,0]} r={.061} length={.06} axis="z" color="#899792" metal={.49}/>
          </group>
        </group>;
      })}
    </group>}
  </group>;
}
