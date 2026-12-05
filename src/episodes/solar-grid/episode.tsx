import {memo, useLayoutEffect, useMemo} from 'react';
import {ThreeCanvas} from '@remotion/three';
import {useFrame, useThree} from '@react-three/fiber';
import {AbsoluteFill, Audio, Composition, registerRoot, staticFile, useCurrentFrame} from 'remotion';
import {PerspectiveCamera, Vector3, type Vector3Tuple as Point} from 'three';
import {ClosingCta} from '../../compositions/ClosingCta';
import timing from './timing.json';
import {EngineeringLighting} from '../../illustration/engineering-look';
import {engineeringCameraMove, type EngineeringView} from '../../illustration/engineering-layout';
import {projectAnnotationAnchor} from '../../illustration/annotation-layout';
import {AnimatedMicroIcon, NumberCounter, TechnicalAnnotations, type TechnicalAnnotationCue} from '../../illustration/technical-annotations';
import {Residence, Street, Cylinder, Round, Slab, place} from '../home-power/reference-v2/architecture';
import {Board, Meter} from '../home-power/reference-v2/electrical';
import {AcRoute, ArrayOnRoof, Flow, Inverter, locations, routes, ServiceKit, TubeRoute} from './hardware';
import {duration, fps, ramp, scenes, solarState} from './scenes';
import {DynamicOpeningSequence} from '../../illustration/dynamic-opening';

const width = 1080;
const height = 1920;
const warm = '#ffbc55';
const gridColor = '#67b9ff';
const green = '#94efbf';
const sky = '#7d9eb0';
const watts = new Intl.NumberFormat('de-DE');
const ApprovedResidence = memo(Residence);

const view = (eye:Point, aim:Point, fov=41):EngineeringView => ({eye,aim,fov});
const views = [
  view([3.5,11.8,26.2],[-2.13,1.33,.64],44),
  view([2.60,12.40,14.35],[-.45,2.71,-1.48],39),
  view([-4.22,2.35,3.73],[-3.72,1.78,.19],38),
  view([-4.10,2.61,4.47],[-3.78,1.72,.18],39),
  view([2.91,7.5,20.25],[-2.33,1.36,.68],44),
  view([5.86,9.44,15.19],[-.96,1.47,.10],45),
  view([-8.63,6.43,12.1],[-3.08,2.03,.16],45),
  view([-4.03,2.26,3.43],[-4.04,1.59,.15],36),
  view([6.77,9.73,15.68],[-1.80,1.50,.68],46),
  view([-4.10,2.62,4.65],[-3.60,1.36,.23],39),
  view([5.15,11.80,24.20],[-1.91,1.36,.55],45),
] as const;

function setCamera(camera:PerspectiveCamera, pose:EngineeringView) {
  camera.position.set(...pose.eye);
  camera.lookAt(new Vector3(...pose.aim));
  camera.fov = pose.fov;
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld(true);
}

function Camera({pose}: {pose:EngineeringView}) {
  const camera = useThree(state => state.camera) as PerspectiveCamera;
  useLayoutEffect(() => setCamera(camera, pose), [camera,pose]);
  return null;
}

function Fan({on,t}: {on:boolean;t:number}) {
  const stoppedAt = t >= 123.6 ? 123.6 : 101.6;
  const coast = Math.max(0,Math.min(.8,t-stoppedAt));
  const travelTime = on ? t : stoppedAt + coast - coast * coast / 1.6;
  return <group position={[-1.18,.22,1.01]}>
    <Cylinder at={[0,.023,0]} r={.17} length={.047} color="#4b5b54"/>
    <Cylinder at={[0,.33,0]} r={.025} length={.62} color="#85968d"/>
    <group position={[0,.68,.021]}>
      <mesh><torusGeometry args={[.196,.012,9,30]}/><meshStandardMaterial color="#99b5ab" metalness={.48}/></mesh>
      <group rotation={[0,0,-travelTime*16]}>
        {[0,1,2].map(i => <group key={i} rotation={[0,0,i*Math.PI*2/3]}><Round at={[0,.089,0]} scale={[.035,.083,.010]} color="#557b73"/></group>)}
      </group>
      <Round at={[0,0,.017]} scale={[.044,.044,.025]} color="#365654"/>
    </group>
  </group>;
}

function HomeLoads({t,normal,essential,ac,hook=false}: {t:number;normal:boolean;essential:boolean;ac:boolean;hook?:boolean}) {
  return <>
    {[place.lamp,place.lamp2,place.lamp3].map((point,i) => {
      const on = i === 0 ? essential : normal;
      return <group key={i} position={point}>
        <Cylinder at={[0,.02,0]} r={.122} length={.128} color="#746f61"/>
        <mesh position={[0,-.05,0]}><sphereGeometry args={[.085,16,10]}/><meshStandardMaterial color="#d9d6af" emissive={on?'#ffe2a0':'#171713'} emissiveIntensity={on?1.2:.1}/></mesh>
        {on && i===0 && <pointLight position={[0,-.17,0]} intensity={2.8} distance={4} color="#ffe6b4"/>}
      </group>;
    })}
    <Fan on={essential} t={t}/>
    <group position={place.ac}>
      <Slab at={[0,0,.10]} size={[.74,.225,.23]} color="#e8e9e0" r={.061}/>
      <Slab at={[0,-.075,.205]} size={[.61,.024,.015]} color={ac?'#9ec2ce':'#7e8e8d'} r={.006}/>
      {ac && hook && [0,.20,.4].map(y=>{
        const phase=(t*1.7+y)%1;
        return <group key={y} position={[y-.2,-.084-.29*phase,.225+.42*phase]}>
          <mesh rotation={[-.62,0,0]}><sphereGeometry args={[.032,12,8]}/>
            <meshBasicMaterial color="#78c9ed" transparent opacity={.62*(1-phase)} depthWrite={false}/></mesh>
        </group>;
      })}
      {ac && <mesh position={[.224,-.023,.219]}><sphereGeometry args={[.010,8,6]}/><meshBasicMaterial color="#5df88a"/></mesh>}
    </group>
    <group position={[-1.97,.83,.44]} rotation={[0,-.51,0]}>
      <Slab at={[0,-.345,-.01]} size={[.77,.10,.265]} color="#775d48" r={.013}/>
      <Slab at={[0,0,0]} size={[.70,.402,.052]} color="#303b40" r={.024}/>
      <mesh position={[0,0,.03]}><planeGeometry args={[.652,.355]}/><meshStandardMaterial color={normal?'#416f88':'#12191f'} emissive={normal?'#16374f':'#000000'} emissiveIntensity={normal?.75+.16*Math.sin(t*2):0}/></mesh>
      {normal && hook && <mesh position={[.12*Math.sin(t*4),.063,.033]}>
        <planeGeometry args={[.24,.12]}/><meshBasicMaterial color="#80d1e8" transparent opacity={.54}/>
      </mesh>}
    </group>
  </>;
}

const dcNegative:Point[] = routes.solarDC.map(([x,y,z]) => [x+.053,y,z-.035]);
const comm:Point[] = [locations.smart,[-4.37,1.18,.236],[-3.52,1.18,.236],[-3.52,1.55,.236],[-3.63,1.69,.236]];
const sensor:Point[] = [locations.ct,[-4.475,1.57,.25],locations.smart];
const senseL:Point[] = [[-4.49,1.58,.15],[-4.465,1.58,.18],[-4.465,1.349,.18],[-4.392,1.349,.23],[-4.392,1.37,.23]];
const senseN:Point[] = [[-4.576,1.45,.132],[-4.576,1.32,.18],[-4.340,1.32,.21],[-4.340,1.37,.23]];
const powerLine = (name:'grid'|'meter'|'toNode'|'solarAC'|'loads'|'feedBackup'|'battery',t:number,amount:number,color:string,reverse=false) =>
  <Flow route={name} t={t} amount={amount} color={color} reverse={reverse} sag={name==='grid'}/>;

function SolarHouse({state,opening}: {state:ReturnType<typeof solarState>;opening?:number}) {
  const {t,scene,gridOnline,hybrid,backup,charging,cloud,night,pv,grid}=state;
  const hasSolar = t>=23.4;
  const connected = t>=35;
  const smart = t>=88.5;
  return <>
    <Street t={t}/><ApprovedResidence cutaway={false} interior={1}/>
    <ArrayOnRoof t={opening!==undefined&&opening>=revealSolar&&opening<rebuild ? 14.2+(opening-revealSolar)*2.0 : t}/>
    <HomeLoads t={t} hook={opening!==undefined} normal={gridOnline} essential={gridOnline||backup} ac={gridOnline&&(scene===0||t>=47.5)}/>
    {cloud>.05 && night<.99 && <group position={[-2.7+ramp(t,60.5,7)*3.1,4.8,-1.64]} scale={.82+.26*cloud}>
      <Round at={[0,0,0]} scale={[1.2,.29,.60]} color="#ccd5d8"/>
      <Round at={[.43,.13,-.19]} scale={[.73,.34,.48]} color="#bcc9d0"/>
      <Round at={[-.73,-.06,.10]} scale={[.62,.20,.47]} color="#afbec8"/>
    </group>}
    <group position={place.meter} rotation={[0,-Math.PI/2,0]}><Meter t={t} loaded={gridOnline}/></group>
    <group position={place.board} scale={.235}><Board t={t} main={1} door={.82} branches={[1,1,1,0,0]}
      pe rcbo={false} trip={false} mainOpen={false} highlight={scene===3||scene===4}/></group>
    <AcRoute path={routes.grid} t={t} sag/><AcRoute path={routes.meter} t={t}/>
    <AcRoute path={routes.toNode} t={t} neutralOffset={-.086}/><AcRoute path={routes.loads} t={t} pe/>
    {t>=19 && <><TubeRoute path={routes.solarDC.slice(0,3)} color="#252d32"/>
      <TubeRoute path={dcNegative.slice(0,3)} color="#4e5557"/></>}
    {hasSolar && <><Inverter hybrid={hybrid} working={gridOnline||backup} cutaway={ramp(t,26.9,.8)*(1-ramp(t,30.9,.9))}/><ServiceKit smart={smart} hybrid={hybrid}/>
      <TubeRoute path={routes.solarDC.slice(2)} color="#252d32"/><TubeRoute path={dcNegative.slice(2)} color="#4e5557"/></>}
    {connected && <AcRoute path={routes.solarAC} t={t} pe/>}
    {smart && <><TubeRoute path={sensor} color="#8466af" r={.009}/>
      <TubeRoute path={senseL} color="#c31925" r={.007}/><TubeRoute path={senseN} color="#164dbd" r={.007}/>
      <group>{engineeringDots(comm,t).map(({key,point})=><mesh key={key} position={point}><sphereGeometry args={[.012,10,8]}/><meshBasicMaterial color="#c0a6fa"/></mesh>)}</group></>}
    {hybrid && <><AcRoute path={routes.feedBackup} t={t} pe/><TubeRoute path={routes.battery} color="#3c3635"/>
      <TubeRoute path={routes.battery.map(([x,y,z]):Point=>[x+.034,y,z-.009])} color="#615956"/>
      {powerLine('battery',t,charging||backup?600:0,green,backup)}
      {powerLine('feedBackup',t,backup?600:0,green)}</>}
    {opening!==undefined&&opening<rebuild&&<>
      <Flow route="grid" t={t} amount={3000} color={gridColor} scale={1.5} sag/>
      <Flow route="toNode" t={t} amount={3000} color={gridColor} scale={1.23}/>
    </>}
    {scene>=3 && <>
      {powerLine('grid',t,Math.abs(grid),gridColor,grid<0)}
      {powerLine('meter',t,Math.abs(grid),gridColor,grid<0)}
      {powerLine('toNode',t,Math.abs(grid),gridColor,grid<0)}
      {powerLine('solarAC',t,pv,warm)}
      {powerLine('loads',t,gridOnline?state.load:0,'#f2e7ad')}
    </>}
  </>;
}

function engineeringDots(points:Point[],t:number) {
  return points.slice(1).flatMap((to,i) => {
    const from=points[i];
    return [.15,.43,.73].map((n,j) => {
      const u=(n+t*.8)%1;
      return {key:`${i}-${j}`,point:from.map((v,k)=>v+(to[k]-v)*u) as Point};
    });
  });
}

const anchors:Record<string,Point> = {...locations, loadFocus:[-1.18,.90,1.06], power:place.ac, mains:[-6.79,4.115,4.38], positive:[-3.63,3.02,.21], negative:[-3.577,2.87,.175]};
function labels(state:ReturnType<typeof solarState>):TechnicalAnnotationCue[] {
  const {scene,t,gridOnline,backup,charging,night}=state;
  const items:TechnicalAnnotationCue[] = [];
  const add=(kind:'device'|'tracking'|'action'|'warning'|'status',text:string,target:string,at:number,until:number,
    tone?:'technical'|'warning'|'fault'|'restored',side?:'left'|'right'|'above'|'below') => items.push({
      id:text, kind,text,target,startFrame:Math.ceil(at*fps),endFrame:Math.ceil(until*fps),tone,side,
    });
  if(scene===1){
    add('device','Dàn pin mặt trời','panel',16.0,22,'technical','above');
    add('tracking','DC +','positive',19.2,22,'technical','left');
    add('tracking','DC −','negative',19.4,22,'technical','below');
  } else if(scene===2){
    add('device','Inverter hòa lưới','inverter',24,27.7,'technical','right');
    add('device','Cách ly DC','dc',26,33,'technical','above');
    add('tracking','Khối chuyển đổi','inverter',27.7,31.4,'technical','right');
    add('device','Bảo vệ AC','gridNode',28,33,'technical','left');
  } else if(scene===3){
    add('tracking','Điểm AC chung','gridNode',36,47,'technical','right');
  } else if(scene===4){
    add('action','Máy lạnh hoạt động','power',48,57,'technical','above');
  } else if(scene===5){
    add('tracking',night>.5?'Ban đêm':'Công suất PV giảm','panel',62,74,'technical','above');
  } else if(scene===6){
    add('tracking','Phát dư ra lưới','mains',79,87,'technical','above');
  } else if(scene===7){
    add('device','CT trên dây L','ct',88.5,100,'technical','above');
    add('device','Smart meter','smart',88.5,100,'technical','left');
    add('tracking','Tín hiệu RS-485','inverter',91,100,'technical','right');
  } else if(scene===8&&!gridOnline){
    add('warning','Mất điện lưới','mains',101.6,112,'fault','above');
    add('tracking','PV vẫn có thể có áp DC','panel',105,112,'warning','right');
  } else if(scene>=9){
    add('device','Inverter hybrid','inverter',114,136,'technical','above');
    add('device',charging?'Pin đang sạc':'Pin lưu trữ','battery',114,136,'technical','right');
    if(backup) add('status','Mạch dự phòng có điện','backup',126,132,'restored','right');
    if(t>=133&&t<136) add('device','Dàn pin mặt trời','panel',133,136,'technical','above');
  }
  return items;
}

function Waveforms({t,sync}: {t:number;sync:boolean}) {
  const line=(phase:number,amp:number,mid:number)=>Array.from({length:160},(_,i)=>{
    const x=22+i*4.7,y=mid+Math.sin(i*.125+t*2.5+phase)*amp;
    return `${i?'L':'M'}${x.toFixed(1)} ${y.toFixed(1)}`;
  }).join(' ');
  return <svg width="640" height="124" viewBox="0 0 760 151" style={{display:'block'}}>
    <path d="M22 39h738 M22 109h738" stroke="#3e5868" fill="none" strokeDasharray="6 6"/>
    <path d={sync?line(0,16,39):'M22 39h738'} stroke={sync?gridColor:warm} strokeWidth="3" fill="none"/>
    <path d={line(.16,17,109)} stroke={warm} strokeWidth="3" fill="none"/>
    <text x="26" y="21" fill="#e0f1f8" fontSize="20">{sync?'Điện áp lưới · tham chiếu':'Đầu vào DC'}</text>
    <text x="26" y="92" fill="#e0f1f8" fontSize="20">{sync?'Dòng inverter · được điều khiển':'Đầu ra AC'}</text>
  </svg>;
}

const card = {position:'absolute',left:74,bottom:224,width:680,boxSizing:'border-box',
  border:'1px solid #8ca9ad70',borderRadius:12,background:'#0a2532df',padding:'12px 17px',
  boxShadow:'0 12px 44px #081e305e'} as const;
function StatusPanel({state,referenceTiming}: {state:ReturnType<typeof solarState>;referenceTiming:boolean}) {
  const {scene,t,pv,grid,load,ceiling,backup,gridOnline,chargeWatts}=state;
  const panel={...card,bottom:referenceTiming?card.bottom:464};
  if(scene===10) return null;
  if(scene===1) return t<19?null:<div style={panel}>
    <div style={{fontSize:28,fontWeight:800,color:warm}}>ĐIỆN MỘT CHIỀU · DC</div>
    <div style={{fontSize:24,marginTop:7}}>Cực dương (+) và cực âm (−)</div>
  </div>;
  if(scene===0) return null;
  if(scene===2||scene===3) return <div style={panel}>
    <b style={{fontSize:25}}>220 V · 50 Hz <span style={{color:'#a6c4ce',fontWeight:500}}> | </span> {scene===2?'DC → AC':'ĐỒNG BỘ VỚI LƯỚI'}</b>
    <Waveforms t={t} sync={scene===3}/>
  </div>;
  if(scene===8) return t<101.6?null:<div style={panel}>
    <div style={{color:'#ffb28c',fontWeight:800,fontSize:31}}>CHỐNG PHÁT ĐIỆN CÔ LẬP</div>
    <div style={{fontSize:27,marginTop:8}}>Inverter ngừng phát AC · 0 W</div>
    <div style={{fontSize:24,color:'#b4d3db',marginTop:5}}>PV còn có thể có áp DC</div>
  </div>;
  if(scene===9) return t<114?null:<div style={panel}>
    <div style={{fontSize:30,fontWeight:800,color:backup?green:warm}}>{backup?'CẤP ĐIỆN DỰ PHÒNG':!gridOnline?'ĐANG CHUYỂN CHẾ ĐỘ':state.charging?'PV CẤP TẢI VÀ SẠC PIN':'HYBRID · PIN LƯU TRỮ'}</div>
    <div style={{fontSize:25,marginTop:9}}>{backup?'Đèn, quạt hoạt động':state.charging?`3.000 W cho tải · ${chargeWatts} W vào pin`:'Tủ BACK-UP riêng'}</div>
    <div style={{fontSize:23,marginTop:5,color:'#b8d9d8'}}>{backup||!gridOnline?'Đã cách ly lưới':''}</div>
    {!gridOnline && <svg width="640" height="49" viewBox="0 0 750 57" aria-label="Tiếp điểm cách ly lưới mở, ngõ BACK-UP cấp tải đã chọn">
      <path d="M100 36h88m40 0h84m-124 0 30-19" fill="none" stroke="#f4a485" strokeWidth="3"/>
      <circle cx="188" cy="36" r="4" fill="#f4a485"/><circle cx="228" cy="36" r="4" fill="#f4a485"/>
      <text x="23" y="43" fill="#d1e4ec" fontSize="21">Lưới</text>
      <text x="312" y="43" fill="#d1e4ec" fontSize="21">Hybrid</text>
      <path d="M399 36h105l-9-6m9 6-9 6" fill="none" stroke={backup?green:'#789099'} strokeWidth="3"/>
      <text x="513" y="43" fill={backup?green:'#a8babc'} fontSize="21">Tải BACK-UP</text>
    </svg>}
  </div>;
  const cols=[
    {label:scene===7?'Inverter thực phát':'Điện mặt trời',value:pv,color:warm},
    {label:grid<0?'Phát lên lưới':scene===7?'Trao đổi lưới':'Điện lưới',value:Math.abs(grid),color:gridColor},
    {label:'Phụ tải',value:load,color:'#edf6f0'},
  ];
  return <div style={panel}>
    <div style={{display:'grid',gridTemplateColumns:'1fr 1fr 1fr',gap:12}}>
      {cols.map(col=><div key={col.label}><div style={{fontSize:24,color:'#b9d3d9'}}>{col.label}</div>
        <strong style={{display:'block',fontVariantNumeric:'tabular-nums',fontSize:36,color:col.color}}>{scene===7&&t>=94.5&&col.value===0?'≈':''}{watts.format(col.value)} W</strong></div>)}
    </div>
    <div style={{marginTop:9,color:'#c0d8dc',fontSize:24}}>
      {scene===4?`${watts.format(pv)} + ${watts.format(grid)} = ${watts.format(load)} W · ví dụ phía AC`
        :scene===5?(state.night>.98?'Ban đêm · phụ tải vẫn hoạt động':'Mây che · tải vẫn chạy')
        :scene===6?'Trường hợp được phép phát dư'
        :`Khả dụng ${watts.format(ceiling)} W · giới hạn phát ngược`}
    </div>
  </div>;
}

function mapTime(seconds:number, input:'visual'|'audio') {
  const output=input==='visual'?'audio':'visual';
  const next=timing.map.findIndex(key=>key[input]>seconds);
  if(next===0)return timing.map[0][output];
  if(next<0)return timing.map.at(-1)![output];
  const a=timing.map[next-1], b=timing.map[next];
  return a[output]+(b[output]-a[output])*(seconds-a[input])/(b[input]-a[input]);
}

const normalized=(text:string)=>text.toLocaleLowerCase('vi').replace(/[^\p{L}\p{N}]/gu,'');
const words=timing.captions.flatMap(line=>line.words);
function wordCue(phrase:string,after=0){
  const query=phrase.split(' ').map(normalized);
  const at=words.findIndex((entry,i)=>entry.start>=after&&query.every((word,j)=>normalized(words[i+j]?.text??'')===word));
  if(at<0)throw new Error(`Missing final-voice cue: ${phrase}`);
  return words[at].start;
}

const revealSolar=wordCue('điện mặt trời');
const shortage=wordCue('Một nghìn watt');
const meet=wordCue('Và làm sao hai nguồn');
const rebuild=wordCue('Hãy thử xây');
const openingEnd=Math.ceil(mapTime(11,'visual')*fps);
const sceneOpenings=[
  {frame:0,action:'grid'},
  {frame:Math.round(wordCue('đang dùng')*fps),action:'load'},
  {frame:Math.round(revealSolar*fps),action:'solar'},
  {frame:Math.round(shortage*fps),action:'difference'},
  {frame:Math.round(meet*fps),action:'question'},
  {frame:Math.round(rebuild*fps),action:'transition'},
] as const;

const office=view([-8.92,5.09,9.57],[-5.21,2.62,2.17],42);
const living=view([-2.78,4.25,10.72],[-1.65,1.21,1.21],42);
const roof=view([1.65,8.9,11.75],[-.67,2.75,-1.44],40);
const both=view([2.88,10.93,23.00],[-2.16,1.49,.56],44);
const traceBoth=view([4.18,10.23,21.30],[-1.72,1.48,.55],44);
function openingPose(frame:number){
  const second=frame/fps;
  const poses=[office,living,roof,roof,both,traceBoth,views[1]];
  const route=[0,revealSolar,shortage,shortage+1.0,meet+.9,rebuild,openingEnd/fps];
  const current=Math.max(0,route.findLastIndex(time=>time<=second));
  const from=Math.min(current,poses.length-2);
  return engineeringCameraMove(poses[from],poses[from+1],second,route[from],route[from+1],from===0?'linear':'smooth');
}
const tags:readonly [string,string,string,number][]=[
  ['Vì sao cần inverter?','Vậy nguồn này', 'question',0],
  ['Hai nguồn phối hợp thế nào?','Vậy khi đầu ra', 'question',0],
  ['Lưới cấp bao nhiêu?','Bây giờ nếu bật thêm', 'question',0],
  ['Nếu mây kéo tới?','Nếu mây kéo tới', 'question',0],
  ['Điện dư đi đâu?','Thế nếu nắng trở lại', 'question',0],
  ['Giới hạn phát ngược?','Vậy muốn giới hạn', 'question',0],
  ['Mất điện lưới thì sao?','Nhưng nếu lưới mất điện', 'question',0],
  ['Giữ thiết bị chạy?','Vậy muốn giữ', 'question',0],
  ['HÒA LƯỚI','Inverter hòa lưới','wave',27],
  ['ĐIỆN DƯ','Nếu được phép phát','arrow',60],
  ['ZERO EXPORT','về gần không','check',80],
  ['NGỪNG PHÁT','ngừng phát AC','warning',90],
  ['PIN LƯU TRỮ','pin lưu trữ','battery',106],
];
const bodyTags=tags.map(([text,phrase,icon,after])=>({text,icon:icon as Parameters<typeof AnimatedMicroIcon>[0]['icon'],start:wordCue(phrase,after)}));

function BodyText({clock}:{clock:number}){
  const cue=bodyTags.find(text=>clock>=text.start&&clock<text.start+1.75);
  if(!cue)return null;
  return <div style={{position:'absolute',left:75,top:230,display:'flex',alignItems:'center',gap:10,
    color:'#edf7f7',fontSize:31,fontWeight:800,background:'#102a36df',padding:'8px 15px',borderRadius:8,
    opacity:ramp(clock,cue.start,.18)*(1-ramp(clock,cue.start+1.52,.23))}}>
    <AnimatedMicroIcon icon={cue.icon} size={22} progress={ramp(clock,cue.start,.34)}/>{cue.text}
  </div>;
}
function OpeningText(){
  return <DynamicOpeningSequence beats={sceneOpenings} endFrame={openingEnd}>{beat=>{
    if(beat.action==='load')return <div style={{position:'absolute',left:74,top:248,display:'flex',gap:10,alignItems:'center',
      color:'#f7fcfc',background:'#102a36e8',padding:'8px 14px',borderRadius:8,fontWeight:810,fontSize:35,opacity:ramp(beat.elapsed+1,0,6)}}>
      <AnimatedMicroIcon icon="bulb" size={23} progress={ramp(beat.elapsed+1,0,7)}/>
      <NumberCounter value={2500+Math.round(500*ramp(beat.elapsed,1,15)/25)*25} unit="W"/>
    </div>;
    if(beat.action!=='difference'&&beat.action!=='question')return null;
    const equation=beat.action==='difference';
    return <div style={{position:'absolute',left:74,top:254,display:'flex',alignItems:'center',gap:11,color:'#f7fcfc',
      background:'#102a36e8',padding:'10px 15px',borderRadius:8,fontWeight:810,fontSize:equation?39:35,
      opacity:ramp(beat.elapsed+1,0,5),transform:`translateY(${5*(1-ramp(beat.elapsed+1,0,8))}px)`}}>
      {!equation&&<AnimatedMicroIcon icon="question" size={25} progress={ramp(beat.elapsed+1,0,9)}/>}
      {equation?<span>3.000 W − <span style={{color:warm}}>2.000 W</span> = <strong style={{color:'#fdd399'}}>1.000 W</strong></span>:'1.000 W còn thiếu lấy từ đâu?'}
    </div>;
  }}</DynamicOpeningSequence>;
}

const openingMarks:TechnicalAnnotationCue[]=[
  {id:'source',kind:'device',text:'ĐIỆN LƯỚI',target:'mains',side:'right',icon:'lightning',startFrame:0,endFrame:Math.ceil(revealSolar*fps)},
  {id:'load',kind:'measurement',source:'Công suất tải trong ví dụ đã duyệt',unit:'W',target:'loadFocus',side:'right',icon:'bulb',
    startFrame:Math.round(revealSolar*fps),endFrame:Math.round((shortage+.72)*fps),samples:[{frame:Math.round(revealSolar*fps),value:3000}]},
  {id:'pv',kind:'measurement',source:'Công suất khả dụng trong ví dụ đã duyệt',unit:'W',target:'panel',icon:'sun',
    side:'above',startFrame:Math.ceil((revealSolar+.62)*fps),endFrame:Math.ceil(shortage*fps),
    samples:[{frame:Math.ceil((revealSolar+.62)*fps),value:0},{frame:Math.round(shortage*fps)-6,value:2000}]},
  {id:'pair-1',kind:'tracking',text:'Lưới',target:'mains',icon:'lightning',startFrame:Math.ceil((meet+.26)*fps),endFrame:Math.floor(rebuild*fps)},
  {id:'pair-2',kind:'tracking',text:'Mặt trời',target:'panel',icon:'sun',startFrame:Math.ceil((meet+.26)*fps),endFrame:Math.floor(rebuild*fps)},
];

export const patchBands=[{y:170,height:146},{y:1220,height:540}] as const;
const stripHeight=patchBands.reduce((n,s)=>n+s.height,0);
type Mode='full'|'bands';
function BandCamera({pose}:{pose:EngineeringView}){
  const {camera}=useThree();
  useLayoutEffect(()=>setCamera(camera as PerspectiveCamera,pose),[camera,pose]);
  useFrame(({gl,scene})=>{
    const lens=camera as PerspectiveCamera;
    const auto=gl.shadowMap.autoUpdate;
    gl.setScissorTest(true);
    let cursor=0;
    for(const band of patchBands){
      const bottom=stripHeight-cursor-band.height;
      gl.setViewport(0,bottom,width,band.height);
      gl.setScissor(0,bottom,width,band.height);
      lens.setViewOffset(width,height,0,band.y,width,band.height);
      gl.shadowMap.autoUpdate=cursor===0&&auto;
      gl.render(scene,lens);
      cursor+=band.height;
    }
    gl.shadowMap.autoUpdate=auto;
    gl.setScissorTest(false);
    lens.clearViewOffset();
  },1);
  return null;
}

function SolarEpisode({referenceTiming=false,mode='full'}:{referenceTiming?:boolean;mode?:Mode}) {
  const frame=useCurrentFrame();
  const clock=frame/fps;
  const t=referenceTiming?clock:mapTime(clock,'audio');
  const state=solarState(t);
  const {scene,night,cloud}=state;
  const base=views[scene];
  const start=scenes[scene].start;
  const end=scenes[scene+1]?.start??duration;
  const closePose=engineeringCameraMove(base,
    view([base.eye[0]+.49,base.eye[1]-.24,base.eye[2]-.57],base.aim,base.fov),
    t,start,end,'smooth');
  const pilot=!referenceTiming&&frame<openingEnd;
  const existingPose=scene===9 && t>=129.65
    ? engineeringCameraMove(closePose,view([3.92,8.20,18.25],[-1.68,1.33,.63],44),t,129.65,131.1)
    : closePose;
  const pose=pilot?openingPose(frame):existingPose;
  const projection=useMemo(()=>new PerspectiveCamera(pose.fov,width/height,.035,110),[]);
  setCamera(projection,pose);
  const cta=referenceTiming?{startFrame:139*fps,endFrame:duration*fps,commentFrame:141*fps,followFrame:142*fps}:timing.cta;
  const cues=pilot?openingMarks:labels(state).map(cue=>referenceTiming?cue:{...cue,
    startFrame:Math.ceil(mapTime(cue.startFrame/fps,'visual')*fps),
    endFrame:Math.ceil(mapTime(cue.endFrame/fps,'visual')*fps)});
  const background=night>.55?'linear-gradient(#12273e,#69727e)':`linear-gradient(${sky}, #b7c5ad 70%, #57694f)`;
  const style={fontFamily:'DejaVu Sans, Arial, sans-serif',color:'#f1f8f4'};
  const makeWorld=<SolarHouse state={state} opening={pilot?clock:undefined}/>;
  const lighting=<EngineeringLighting night={.12+.70*night+.20*cloud*(1-night)}/>;
  const body=<><BodyText clock={clock}/><StatusPanel state={state} referenceTiming={referenceTiming}/><ClosingCta timing={cta}/></>;
  if(mode==='bands')return <AbsoluteFill style={style}>
    {patchBands.map((band,i)=><div key={band.y} style={{position:'absolute',top:i?patchBands[0].height:0,width,height:band.height,overflow:'hidden'}}>
      <div style={{position:'absolute',top:-band.y,width,height,background}}/>
    </div>)}
    <ThreeCanvas width={width} height={stripHeight} dpr={1} shadows camera={{near:.035,far:110,fov:41}}>
      <BandCamera pose={existingPose}/>{lighting}{makeWorld}
    </ThreeCanvas>
    {patchBands.map((band,i)=><div key={band.y} style={{position:'absolute',top:i?patchBands[0].height:0,width,height:band.height,overflow:'hidden'}}>
      <div style={{position:'absolute',top:-band.y,width,height}}>{body}</div>
    </div>)}
  </AbsoluteFill>;
  return <AbsoluteFill style={{...style,background}}>
    <ThreeCanvas width={width} height={height} dpr={1} shadows camera={{near:.035,far:110,fov:41}}>
      <Camera pose={pose}/>{lighting}{makeWorld}
    </ThreeCanvas>
    {pilot?<OpeningText/>:body}
    <TechnicalAnnotations cues={cues} reserved={pilot?[{x:62,y:245,width:795,height:85}]:[{x:65,y:225,width:670,height:66},{x:68,y:1210,width:705,height:340}]}
      resolveAnchor={id=>anchors[id]?projectAnnotationAnchor({point:anchors[id]},projection,{x:0,y:0,width,height}):null}/>
    {!referenceTiming&&<Audio src={staticFile(timing.audioAsset)}/>}
  </AbsoluteFill>;
}

registerRoot(() => <Composition id="HVL-SOLAR-GRID" component={SolarEpisode} width={width} height={height}
  fps={fps} durationInFrames={timing.durationInFrames} defaultProps={{referenceTiming:false,mode:'full' as Mode}}
  calculateMetadata={({props})=>({durationInFrames:props.referenceTiming?duration*fps:timing.durationInFrames,height:props.mode==='bands'?stripHeight:height})}/>);
