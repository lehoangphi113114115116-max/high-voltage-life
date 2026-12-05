import {useEffect, useMemo} from 'react';
import {CanvasTexture, SRGBColorSpace, TubeGeometry, type Vector3Tuple as Point} from 'three';
import {Cylinder, Slab} from '../home-power/reference-v2/architecture';
import {Label, Module, Wire} from '../home-power/reference-v2/electrical';
import {engineeringRoute} from '../../illustration/engineering-layout';
import {ramp} from './scenes';

export const locations = {
  panel: [-.22, 3.22, -1.9] as Point,
  dc: [-3.62, 2.32, .21] as Point,
  inverter: [-3.67, 1.92, .21] as Point,
  gridNode: [-3.91, 1.48, .22] as Point,
  ct: [-4.49, 1.78, .15] as Point,
  smart: [-4.37, 1.49, .20] as Point,
  battery: [-3.10, .64, .42] as Point,
  backup: [-3.14, 1.54, .20] as Point,
};

function cellTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 288; canvas.height = 456;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#161e27'; ctx.fillRect(0, 0, 288, 456);
  for (let row = 0; row < 10; row++) for (let col = 0; col < 6; col++) {
    const x = 6 + col * 46, y = 6 + row * 44;
    const shade = 20 + ((row * 17 + col * 11) % 11);
    ctx.fillStyle = `rgb(${shade}, ${shade+10}, ${shade+23})`;
    ctx.fillRect(x, y, 43, 41);
    ctx.strokeStyle = '#537396'; ctx.lineWidth = .48; ctx.strokeRect(x, y, 43, 41);
  }
  ctx.fillStyle = '#8397aa'; ctx.fillRect(7, 224, 274, 1.2);
  const map = new CanvasTexture(canvas); map.colorSpace = SRGBColorSpace;
  return map;
}

export function ArrayOnRoof({t}: {t: number}) {
  const cellMap = useMemo(cellTexture, []);
  useEffect(() => () => cellMap.dispose(), [cellMap]);
  return <group>
    <Slab at={[0,3.03,-2.04]} size={[9.76,.15,2.69]} color="#675953" r={.037} mat="concrete"/>
    {Array.from({length:17},(_,i)=><Slab key={i} at={[-4.57+i*.57,3.112,-2.04]} size={[.036,.027,2.70]} color="#806b60" r={.006} />)}
    {t >= 13 && [-2.76,-2.30,-1.80,-1.34].map(z => <Slab key={z} at={[-.25,3.15,z]} size={[8.10,.062,.045]} color="#adbec4" r={.009} mat="aluminum"/>)}
    {Array.from({length:10}, (_, i) => {
      const install = ramp(t, 14.2 + i * .31, .72);
      if (install <= .02) return null;
      const x = -3.39 + (i % 5) * 1.58;
      const z = i < 5 ? -2.48 : -1.47;
      return <group key={i} position={[x,3.217 + (1-install) * .40,z]} rotation={[.065*(1-install),0,0]} scale={[.84+.16*install,1,.84+.16*install]}>
        <Slab at={[0,0,0]} size={[1.51,.044,.99]} color="#617386" mat="aluminum" r={.007}/>
        <mesh position={[0,.024,0]} rotation={[-Math.PI/2,0,Math.PI/2]} receiveShadow>
          <planeGeometry args={[.961,1.478]}/><meshStandardMaterial map={cellMap} color="#bdcddb" roughness={.31} metalness={.32}/>
        </mesh>
      </group>;
    })}
  </group>;
}

export function Inverter({hybrid, working, cutaway}: {hybrid: boolean; working: boolean; cutaway: number}) {
  const h = hybrid ? .59 : .425;
  const w = hybrid ? .365 : .345;
  return <group position={locations.inverter}>
    <Slab at={[0,0,-.04]} size={[w,h,.153]} color="#6b7476" r={.026} mat="aluminum"/>
    {cutaway > .02 && <group>
      <Slab at={[0,0,.048]} size={[.27,.335,.058]} color="#33594e" r={.014}/>
      <Slab at={[-.066,.041,.090]} size={[.096,.116,.089]} color="#193138" r={.014}/>
      {[-.034,.028,.084].map(x=><Cylinder key={x} at={[x,.080,.088]} r={.019} length={.065} color="#50626d" metal={.52}/>)}
      <Slab at={[.059,-.025,.093]} size={[.113,.060,.078]} color="#9c7043" r={.008} mat="aluminum"/>
      <Slab at={[0,-.127,.099]} size={[.22,.026,.047]} color="#566a76" r={.004}/>
    </group>}
    <group position={[.35 * cutaway,0,.12 * cutaway]} rotation={[0,.18*cutaway,0]}>
    <Slab at={[0,0,.042]} size={[w*.965,h*.98,.082]} color="#eceddf" r={.038}/>
    {[-1,1].flatMap(x => [-1,1].map(y => <Cylinder key={x+','+y} at={[x*w*.385,y*h*.367,.086]} r={.009} length={.008} axis="z" color="#8f9696" metal={.72}/>))}
    <Slab at={[0,-h*.30,.087]} size={[w*(hybrid?.82:.56),hybrid?.102:.048,.019]} color="#202b32" r={.008}/>
    <Label at={[0,.063,.089]} text={hybrid?'EH':'DNS G3'} w={.14} h={.039} bg="#eeeee4"/>
    <mesh position={[.035,-h*.30,.098]}><sphereGeometry args={[.008,10,8]}/><meshBasicMaterial color={working?'#72f7a2':'#ff9a62'}/></mesh>
    </group>
    {[-.101,-.067,.026,.069,.108].map((x,i) => <Cylinder key={x} at={[x,-h*.51,.008]} length={.051} r={i<2?.018:.014} color="#263540"/>)}
  </group>;
}

export function ServiceKit({smart, hybrid}: {smart:boolean; hybrid:boolean}) {
  return <>
    <group position={locations.dc} scale={.25}>
      <Slab at={[0,0,-.11]} size={[1.05,1,.33]} color="#3b4a51" r={.07}/>
      <Module width={.48}/>
    </group>
    {smart && <>
      <group position={locations.smart}>
        <Slab at={[0,0,0]} size={[.168,.257,.106]} color="#e1e4d8" r={.012}/>
        <Slab at={[0,0,.061]} size={[.128,.119,.016]} color="#bcc6be" r={.009}/>
        <Slab at={[-.029,.005,.073]} size={[.039,.076,.012]} color="#354149" r={.004}/>
        <Label at={[.015,.077,.06]} text="GM1000" w={.121} h={.033}/>
        {[-.075,.075].flatMap(y => [-.049,0,.049].map(x => <Cylinder key={x+','+y} at={[x,y,.058]} r={.009} length={.011} axis="z" color="#464f4f"/>))}
      </group>
      <group position={locations.ct}>
        <mesh rotation={[Math.PI/2,0,0]}><torusGeometry args={[.047,.015,12,28]}/><meshStandardMaterial color="#323c40" roughness={.7}/></mesh>
        <Slab at={[.056,0,0]} size={[.047,.040,.059]} color="#c4d2cf" r={.007}/>
      </group>
    </>}
    {hybrid && <>
      <group position={locations.battery}>
        <Slab at={[0,-.44,0]} size={[.44,.073,.34]} color="#3e494a" r={.017} mat="aluminum"/>
        {[-.32,-.16,0,.16,.32].map((y,i) => <group key={y}>
          <Slab at={[0,y,0]} size={[.435,.153,.315]} color="#ebeee7" r={.018}/>
          <Slab at={[-.217,y,.015]} size={[.018,.041,.092]} color="#647273" r={.004}/>
          {i === 4 && <Label at={[.02,y,.168]} text="LYNX HOME F" w={.27} h={.055} bg="#1d353f" ink="#d5f7d9"/>}
        </group>)}
      </group>
      <group position={locations.backup}>
        <Slab at={[0,0,-.052]} size={[.36,.31,.16]} color="#637470" r={.018}/>
        <group scale={.225}><Module width={.45}/></group>
        <Label at={[.015,.110,.10]} text="BACK-UP" w={.24} h={.045} bg="#e5e9de"/>
      </group>
    </>}
  </>;
}

export const routes = {
  grid: [[-6.79,4.115,4.38],[-6.02,3.47,3.52],[-5.046,2.53,2.52]] as Point[],
  meter: [[-5.048,2.53,2.52],[-5.048,1.67,2.52]] as Point[],
  toNode: [[-5.027,1.398,2.54],[-4.954,1.24,2.54],[-4.95,2.53,2.54],[-4.49,2.53,.15],[-4.49,1.76,.15],[-4.49,1.35,.15],[-3.91,1.35,.22],locations.gridNode],
  solarDC: [[-2.98,3.191,-1.10],[-3.63,3.18,-1.10],[-3.63,3.06,.21],locations.dc,[-3.77,2.28,.22],[-3.77,1.67,.22]],
  solarAC: [[-3.60,1.67,.234],[-3.60,1.29,.234],[-3.91,1.29,.234],locations.gridNode],
  loads: [locations.gridNode,[-3.91,2.60,.18],[2.68,2.60,.18],[2.68,2.36,.16]],
  feedBackup: [[-3.55,1.67,.24],[-3.55,1.29,.25],[-3.14,1.29,.25],locations.backup,[-3.14,2.48,.25],[-2.62,2.48,1.87]],
  battery: [[-3.67,1.63,.23],[-3.67,1.135,.23],[-3.09,1.135,.36],[-3.09,1.034,.40]],
} satisfies Record<string,Point[]>;

export function AcRoute({path,t,sag=false,pe=false,neutralOffset=.037}: {path:Point[]; t:number; sag?:boolean; pe?:boolean; neutralOffset?:number}) {
  return <>
    <Wire path={path} kind="L" t={t} r={sag?.024:.013} sag={sag}/>
    <Wire path={path.map(([x,y,z]):Point => [x+neutralOffset,y,z-.018])} kind="N" t={t} r={sag?.024:.013} sag={sag}/>
    {pe && <Wire path={path.map(([x,y,z]):Point => [x+.067,y,z-.029])} kind="PE" t={t} r={.011}/>}
  </>;
}

export function TubeRoute({path,color,r=.014}: {path:Point[];color:string;r?:number}) {
  const geom = useMemo(() => new TubeGeometry(engineeringRoute(path),48,r,8,false), [path,r]);
  useEffect(() => () => geom.dispose(), [geom]);
  return <mesh geometry={geom}><meshStandardMaterial color={color} roughness={.58}/></mesh>;
}

const visualFlows = {
  ...routes,
  grid: routes.grid,
};
export function Flow({route,t,amount,color,reverse=false,sag=false,scale=1}: {
  route:keyof typeof visualFlows;t:number;amount:number;color:string;reverse?:boolean;sag?:boolean;scale?:number;
}) {
  const path = visualFlows[route];
  const curve = useMemo(() => engineeringRoute(path,{sag}), [path,sag]);
  if (amount <= 0) return null;
  return <group>{[0,.28,.56,.82].map(n => {
    const u = ((t*.42+n)%1);
    const p = reverse ? 1-u : u;
    const v = curve.getPointAt(p); v.y += .028;
    const d = curve.getTangentAt(p);
    return <group key={n} position={v} scale={scale} rotation={[0,Math.atan2(d.x,d.z)+(reverse?Math.PI:0),0]}>
      <mesh rotation={[Math.PI/2,0,0]}><coneGeometry args={[.044,.129,3]}/><meshBasicMaterial color={color}/></mesh>
    </group>;
  })}</group>;
}
