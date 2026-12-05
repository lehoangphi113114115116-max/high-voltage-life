import timing from '../timing.json';
import {Cylinder,place,Residence,Round,Slab,Street} from './architecture';
import {Board,Junction,Meter,Plate,Wire,ease} from './electrical';
import type {Vector3Tuple as Point} from 'three';

const {cues:c,scenes}=timing;
const [bx,by,bz]=place.board;
const [mx,my,mz]=place.meter;
const end:Point[]=[place.lamp,place.outlet,place.ac,place.heater,place.washer];
const branchOrigins:Point[]=[-.54,-.212,.115,.444,.884].map(u=>[bx+u*.235,by+.19,bz+.10]);
const routes:Point[][]=[
  [branchOrigins[0],[-4.02,2.63,.073],[-2.62,2.63,.073],[-2.62,2.63,1.87],place.lamp],
  [branchOrigins[1],[-3.94,2.55,.117],[-1.93,2.55,.117],[-1.93,.415,.117]],
  [branchOrigins[2],[-3.86,2.72,.063],[2.68,2.72,.063],place.ac],
  [branchOrigins[3],[-3.78,2.68,.063],[-3.78,2.68,-3.22],[2.57,2.68,-3.22],place.heater],
  [branchOrigins[4],[-3.68,2.59,.063],[-3.68,2.59,-3.29],[3.87,2.59,-3.29],[3.87,.65,-3.29],place.washer],
];

const mainFeed:Point[]=[[mx-.025,my-.176,mz-.042],[mx-.026,1.251,mz-.042],[-4.84,1.251,2.50],
  [-4.84,1.31,.09],[bx-.245,1.31,.09],[bx-.245,by+.305,bz+.12]];
const neutralStrip:Point=[bx-.19,by-.151,bz+.137];
const neutralOrigin=(i:number):Point=>i===4?[branchOrigins[4][0]+.032,branchOrigins[4][1],bz+.10]:
  [neutralStrip[0]+.032*i,neutralStrip[1],neutralStrip[2]];
const switchSupply:Point[]=[branchOrigins[0],[-4.02,2.63,.073],[-3.085,2.63,.073],[-3.085,1.08,.083]];
const switchReturn:Point[]=[[-3.033,1.08,.083],[-3.033,2.57,.081],[-2.62,2.57,.081],[-2.62,2.57,1.87],place.lamp];
const extraSockets:Point[]=[[-1.12,.37,.082],[-3.82,.47,-3.42]];
const socketBranches:Point[][]=[
  [[-1.93,2.55,.117],[-1.12,2.55,.117],[-1.12,.40,.117]],
  [[-3.94,2.55,.065],[-3.94,2.55,-3.42],[-3.82,2.55,-3.42],extraSockets[1]]
];
const additional:Point[][]=[
  [[-2.63,2.63,.053],[2.25,2.63,.053],[2.25,2.63,1.85],place.lamp2],
  [[-2.63,2.63,.053],[-2.51,2.63,-1.90],place.lamp3],
];
const protectedRoute:Point[]=[
  place.washer,[4.10,.64,-3.27],[4.10,2.50,-3.27],[-3.57,2.50,-3.27],[-3.57,2.50,.062],
  [bx+.174,by-.157,bz+.09],[-4.58,1.365,.10],[-4.61,.23,.10],[-5.22,.23,.10],[-5.22,-.142,.10],
];
const service:Point[][]=[0,1].map(i=>[[-6.63+(i?.16:-.16),4.115,4.38],
  [-5.91,3.16-i*.115,3.47],[-5.043,2.53-i*.116,2.52]]);
const meterFeed:Point[][]=service.map((route,i)=>{
  const run=2.706+i*.035, base=1.310-i*.032, port=2.574+i*.047;
  return [route.at(-1)!,[-5.032,2.41-i*.115,run],[-5.032,base,run],
    [-5.026,base,port],[-5.026,1.395,port]];
});
const separate=(points:Point[],delta:number)=>points.map(([x,y,z]):Point=>[x+delta,y,z+delta*.7]);
function Pair({path,neutral=path,t,p,current,muted,r=.0125,hidePhase=false}:{path:Point[];neutral?:Point[];t:number;p:number;current:boolean;muted:boolean;r?:number;hidePhase?:boolean}){
  return <>
    {!hidePhase&&<Wire path={separate(path,-r*1.18)} kind="L" r={r} amount={p} active={current} muted={muted} t={t}/>}
    <Wire path={separate(neutral,r*1.18)} kind="N" r={r} amount={p} active={current} muted={muted} t={t}/>
  </>;
}

function Lamp({on}:{on:boolean}){
  return <>
    <Cylinder at={[0,.206,0]} r={.056} length={.026} color="#5d6057"/>
    <Cylinder at={[0,.132,0]} r={.013} length={.159} color="#473d30"/>
    <Cylinder at={[0,.047,0]} r={.118} rBottom={.195} length={.082} color="#605b51" metal={.17}/>
    <mesh position={[0,-.003,0]} scale={[.174,.032,.174]}>
      <sphereGeometry args={[1,26,12]}/><meshStandardMaterial color={on?'#f5c77b':'#919e96'} emissive={on?'#f4ad47':'#000000'} emissiveIntensity={on?1.0:0}/>
    </mesh>
    {on&&<pointLight position={[0,-.10,.0]} color="#f5b862" distance={1.2} intensity={1.9}/>}
  </>;
}
function Fan({t}:{t:number}){
  return <>
    <Cylinder at={[0,.05,0]} r={.20} length={.063} color="#31393a"/>
    <Cylinder at={[0,.51,0]} r={.025} length={.90} color="#818c88" metal={.57}/>
    <group position={[0,1.0,.027]}>
      {[.14,.23,.29].map(r=><mesh key={r}><torusGeometry args={[r,.008,9,40]}/><meshStandardMaterial color="#858f8a" metalness={.64}/></mesh>)}
      {[0,1,2,3,4,5].map(i=><group key={i} rotation={[0,0,i*Math.PI/3]}>
        <Cylinder at={[0,.148,.024]} r={.004} length={.294} color="#6e7876" metal={.64}/>
      </group>)}
      <group rotation={[0,0,t*20]}>{[0,1,2].map(i=><group key={i} rotation={[0,0,i*Math.PI*2/3]}>
        <Round at={[.047,.126,-.012]} scale={[.061,.114,.025]} color="#657d7b"/>
      </group>)}</group>
      <Cylinder at={[0,0,.034]} r={.059} length={.059} color="#37474c" axis="z"/>
    </group>
  </>;
}
function Screen({t}:{t:number}){
  return <>
    <Slab at={[0,.22,0]} size={[1.42,.42,.38]} r={.039} color="#725034"/>
    <Slab at={[0,.75,0]} size={[1.17,.65,.079]} r={.047} color="#252d2e"/>
    <Slab at={[0,.75,.043]} size={[1.105,.575,.016]} r={.025} color="#26465e"/>
    {[0,1,2].map(i=><Round key={i} at={[-.34+.33*i,.74+.08*Math.sin(i+t*2.6),.055]} scale={[.08,.12,.008]} color={['#799995','#bea36d','#476d8b'][i]}/>)}
    {[-.32,.32].map(x=><Slab key={x} at={[x,.42,.02]} size={[.29,.041,.20]} color="#2d3c3b"/>)}
  </>;
}
function Fridge(){
  return <>
    <Slab at={[0,.83,0]} size={[.70,1.66,.68]} r={.076} color="#a3adab" mat="aluminum"/>
    {[[1.285,.65],[.465,.90]].map(([y,h])=><group key={y} position={[0,y,.349]}>
      <Slab at={[0,0,0]} size={[.65,h,.052]} r={.027} color="#a6b3af" mat="aluminum"/>
      <Cylinder at={[.24,.11,.052]} r={.023} length={.235} color="#5d6c6b" metal={.62}/>
    </group>)}
  </>;
}
function Air({t}:{t:number}){
  return <>
    <Slab at={[0,0,0]} size={[1.00,.256,.23]} r={.110} color="#d4dbd2"/>
    <Slab at={[0,-.082,.088]} size={[.84,.07,.087]} r={.026} color="#596965"/>
    {[-.29,-.097,.097,.29].map((x,i)=><Slab key={x} at={[x,-.13,.148+.018*Math.sin(t*4+i)]} size={[.17,.018,.071]} r={.007} color="#8b9d99"/>)}
  </>;
}
function Washer({t,on,fault}:{t:number;on:boolean;fault:boolean}){
  return <>
    <Slab at={[0,0,0]} size={[.69,.86,.63]} r={.068} color="#adbab7" mat="aluminum"/>
    <Slab at={[0,.31,.323]} size={[.62,.130,.053]} r={.023} color="#788d8c"/>
    <Cylinder at={[.167,.314,.369]} r={.041} length={.039} color="#424f4d" axis="z" metal={.5}/>
    <mesh position={[0,-.064,.347]}><torusGeometry args={[.212,.029,14,42]}/><meshStandardMaterial color="#798c8f" metalness={.68} roughness={.34}/></mesh>
    <Cylinder at={[0,-.064,.357]} r={.181} length={.035} color="#294451" axis="z" metal={.19}/>
    <group position={[0,-.063,.380]} rotation={[0,0,on?t*6.7:0]}>
      {[-1,0,1].map(i=><group key={i} rotation={[0,0,i*Math.PI*2/3]}>
        <Round at={[0,.114,0]} scale={[.075,.041,.008]} color="#769b9a"/>
      </group>)}
    </group>
    {fault&&<mesh position={[.300,.152,.349]} scale={1+.22*Math.sin(t*16)}>
      <sphereGeometry args={[.037,12,9]}/><meshBasicMaterial color="#ffab42"/>
    </mesh>}
  </>;
}
function Appliance({at,p,children}:{at:Point;p:number;children:React.ReactNode}){
  return p>.018?<group position={[at[0],at[1]+(1-p)*.15,at[2]]} scale={.66+.34*p}>{children}</group>:null;
}

export function HouseWorld({t,scene}:{t:number;scene:number}){
  const feed=ease(t,c.feed,.83),meter=ease(t,c.meter),main=ease(t,c.main),door=ease(t,c.cabinet,.92);
  const count=[c.lights,c.sockets,c.air,c.heater,c.washer].map(i=>ease(t,i,.64));
  const series=t>=c.series&&t<c.parallel,broken=t>=c.seriesBreak,partial=t>=c.parallel&&t<c.control+.55;
  const lightOff=t>=c.lightsOut&&t<c.lightsOut+2.62;
  const switchPresent=t>=c.control;
  const lampOn=[!lightOff,!partial,true].map(x=>series?!broken:t>=c.parallel&&x);
  const op=t>=c.trip&&t<scenes[8];
  const fault=t>=c.caseFault&&t<c.caseFault+1.18||t>=c.leak&&t<c.trip;
  const construction=scene===8&&t>=c.construction,wireAmount=construction?ease(t,c.pull,1.27):1;
  const pipe=ease(t,c.conduit,.63),finished=ease(t,c.finish,2.30),interior=.76+.24*finished;
  const show=(!construction||t>=c.finish);
  const apps=t>=c.appliances,washer=t>=c.washer;
  const load=!construction&&(series&&!broken||t>=c.parallel||apps||washer&&!op);
  const isMainOpen=[c.mainOpen,c.overload,c.shortCircuit].some(k=>t>=k+.21&&t<k+.57);
  const branchCurrent=[!construction&&!series&&lampOn[0],!construction&&apps,!construction&&t>=c.appliances+1.94,false,!construction&&washer&&!op];
  const branchQuestion=scene===3&&t>=c.trial&&t<c.branch;
  return <>
    <Street t={t}/><Residence cutaway={construction} interior={construction?finished:interior}/>
    {service.map((path,i)=><Wire key={i} path={path} kind={i?'N':'L'} t={t} r={.020} amount={feed} active={load} sag/>)}
    <group position={place.meter} rotation={[0,-Math.PI*.5,0]}>
      {meter>.07&&<group scale={meter}><Meter t={t} loaded={load}/></group>}
    </group>
    {meter>.02&&meterFeed.map((path,i)=><Wire key={i} path={path} kind={i?'N':'L'}
      t={t} r={.016} amount={meter} active={load} muted={scene!==1&&scene!==9}/>)}
    {main>.02&&<Pair path={mainFeed} t={t} p={main*wireAmount} current={load&&!isMainOpen} muted={scene!==2&&scene!==9}/>}
    {main>.02&&<group position={place.board} scale={.235}>
      <Board t={t} main={main} door={door} branches={show?count:[]} pe={t>=c.pe} rcbo={t>=c.rcbo} trip={op}
        mainOpen={isMainOpen} highlight={scene===7&&t>=c.rcbo}/>
    </group>}
    {branchQuestion&&<Wire path={[branchOrigins[0],[-4,2.62,.07],[-4,2.62,1.57],[-2.65,2.62,1.57]]} kind="L"
      t={t} r={.015} amount={ease(t,c.trial)} muted={t>=c.trialOff}/>}
    {routes.map((path,i)=>{
      const n0=neutralOrigin(i);
      const neutral:Point[]=i===4?[n0,...path.slice(1)]:[n0,[bx-.33,by-.19,bz+.13],
        [bx-.35,by-.19,.052], [bx-.35,path[1][1],.052],...path.slice(1)];
      const focus=scene===3||scene===4&&i===0||scene===5&&i===1||scene===6&&i===4||scene===7&&i===4||scene===9&&Math.floor(t*.77)%5===i;
      return <group key={i}>
        {pipe>.01&&<Wire path={path} kind="N" conduit t={t} r={.025} amount={pipe}/>}
        {!branchQuestion&&!(i===0&&series)&&<Pair path={path} neutral={neutral} t={t} p={count[i]*wireAmount}
          current={branchCurrent[i]} muted={!focus||scene===3&&i===3&&t>=c.fault} hidePhase={i===0&&switchPresent}/>}
        {pipe>.90&&<group position={end[i]}><Junction depth={.06}/></group>}
      </group>;
    })}
    {t>=c.parallel&&additional.map((path,i)=><Pair key={i} path={path} t={t} p={wireAmount*ease(t,c.parallel+.20+i*.23)}
      current={!construction&&lampOn[i+1]} muted={scene!==4&&scene!==9}/>)}
    {[switchSupply,switchReturn].map((path,i)=><Wire key={i} path={path} kind="L" t={t}
      amount={wireAmount*ease(t,c.control)} active={switchPresent&&!construction&&!lightOff}
      muted={scene!==4&&scene!==9||i===1&&lightOff} r={.016}/>)}
    {socketBranches.map((path,i)=><Pair key={i} path={path} t={t} p={wireAmount*ease(t,c.outlets+.4+i*.3)}
      current={!construction&&t>=c.appliances+(.45+i*.40)} muted={scene!==5&&scene!==9}/>)}
    <Wire path={protectedRoute} kind="PE" t={t} amount={wireAmount*ease(t,c.pe,.9)} r={.013}
      fault={fault&&!op} muted={scene!==6&&scene!==7&&scene!==9}/>
    {t>=c.pe+.64&&<>
      <Cylinder at={[-5.22,.030,.1]} r={.019} length={.37} color="#8e6742" metal={.56}/>
      <Cylinder at={[-6.62,-.041,4.39]} r={.017} length={.23} color="#8d6b4d" metal={.54}/>
    </>}
    {show&&<>
      {[place.lamp,place.lamp2,place.lamp3].map((p,i)=><Appliance key={i} at={p} p={ease(t,c.bulbs+i*.43)}>
        <Lamp on={lampOn[i]}/>
      </Appliance>)}
      <Appliance at={place.switch} p={ease(t,c.control)}><Plate on={!lightOff}/></Appliance>
      <Appliance at={place.outlet} p={ease(t,c.outlets)}><Plate socket ground={t>=c.pe}/></Appliance>
      {extraSockets.map((pos,i)=><Appliance key={i} at={pos} p={ease(t,c.outlets+.4+i*.30)}><Plate socket ground={t>=c.pe}/></Appliance>)}
      <Appliance at={[-1.09,.193,.92]} p={ease(t,c.appliances)}><Fan t={t}/></Appliance>
      <Appliance at={[-1.97,.184,.44]} p={ease(t,c.appliances+.55)}><Screen t={t}/></Appliance>
      <Appliance at={place.fridge} p={ease(t,c.appliances+1.15)}><Fridge/></Appliance>
      <Appliance at={place.ac} p={ease(t,c.appliances+1.94)}><Air t={t}/></Appliance>
      <Appliance at={place.heater} p={ease(t,c.heater+.72)}>
        <Slab at={[0,0,0]} size={[.335,.514,.215]} r={.072} color="#d5d8c8"/>
        <Slab at={[0,-.137,.119]} size={[.178,.065,.027]} r={.019} color="#637470"/>
      </Appliance>
      <Appliance at={place.washer} p={ease(t,c.washer)}>
        <Washer t={t} on={!op} fault={fault}/>
      </Appliance>
    </>}
  </>;
}
