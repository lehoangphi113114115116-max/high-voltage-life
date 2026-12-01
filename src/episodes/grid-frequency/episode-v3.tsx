import type {ReactNode} from 'react';
import {AbsoluteFill, Audio, Composition, registerRoot, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {PerspectiveCamera, Vector3} from 'three';
import {ClosingCta} from '../../compositions/ClosingCta';
import {smoothStep} from '../../illustration';
import {GridWorld, places, screenPoint, type Place, type Point, type WorldState} from './model';
import preset from '../../../agent/video/cinematic-engineering-v3.json';
import timing from './timing-v3.json';

const viewport = preset.visual.viewport;
const {width, height} = viewport;
const c = timing.cues;
const revisedHook = (timing as typeof timing & {hook?:{crowd:number;anticipation:number;reveal:number}}).hook;
const hookEnd=timing.scenes[1].start;
const fps = 30;
const font = 'DejaVu Sans, Arial, sans-serif';
const cream = '#fff7e4';
const mint = '#a8f5dc';
const amber = '#ffcf87';
const quiet = '#b2cfcb';
const navy = '#102934';
const ease = (t:number, at:number, length=.6) => smoothStep((t-at)/length);
const windowed = (t:number, a:number, b:number, ramp=.45) => ease(t,a,ramp)*(1-ease(t,b,ramp));
const mix = (a:number,b:number,p:number)=>a+(b-a)*p;

type Focus = 'grid'|'unit'|'control'|'switch';
type Shot = {
  at:number;
  subject:Point;
  distance:number;
  azimuth:number;
  elevation:number;
  focus:Focus;
  fov?:number;
  dolly?:{amount:number;seconds:number};
  track?:{end:Point;seconds:number};
};
const airConditioner:Point=[8.81,.826,1.961];
const cityShot:Shot={at:0,subject:[8.54,.96,.86],distance:8.3,azimuth:.26,elevation:.82,focus:'grid'};
const opening:Shot[]=revisedHook?[
  {at:0,subject:airConditioner,distance:.46,azimuth:-.15,elevation:.28,focus:'grid',fov:43},
  {at:revisedHook.crowd-.12,subject:airConditioner,distance:.46,azimuth:-.15,elevation:.28,focus:'grid',fov:43,
    dolly:{amount:6.25,seconds:2.9}},
  {...cityShot,at:c.dipHook},
]:[cityShot];
const shots:Shot[] = [
  ...opening,
  {at:timing.scenes[1].start,subject:[-3.42,1.29,0],distance:17.8,azimuth:-.92,elevation:.68,focus:'grid',
    track:{end:[-1.92,1.21,.66],seconds:3.1}},
  {at:c.turbine-.16,subject:[-2.69,1.41,.05],distance:5.75,azimuth:.29,elevation:.35,focus:'unit',
    dolly:{amount:-.32,seconds:2.2}},
  {at:c.network-.12,subject:[1.82,1.18,2.07],distance:16.0,azimuth:-.91,elevation:.73,focus:'grid',
    track:{end:[2.65,1.08,2.02],seconds:2.8}},
  {at:timing.scenes[2].start,subject:[8.43,1.0,.83],distance:8.35,azimuth:.31,elevation:.85,focus:'grid'},
  {at:c.inertia-.46,subject:[-2.70,1.43,.06],distance:5.15,azimuth:.34,elevation:.34,focus:'unit'},
  {at:c.governor-.31,subject:[-2.41,1.16,.16],distance:4.93,azimuth:.39,elevation:.39,focus:'unit',
    dolly:{amount:-.32,seconds:2.4}},
  {at:c.control-.38,subject:[.72,.84,-1.91],distance:8.27,azimuth:.50,elevation:.73,focus:'control',
    track:{end:[.42,.98,-2.16],seconds:2.4}},
  {at:timing.scenes[5].start,subject:[-.58,1.03,-3.77],distance:7.46,azimuth:.43,elevation:.69,focus:'grid'},
  {at:c.bess-.20,subject:[4.17,.67,-1.05],distance:7.67,azimuth:.50,elevation:.76,focus:'grid',
    track:{end:[3.57,.76,-2.08],seconds:3.9}},
  {at:c.relay-.36,subject:[6.12,.68,1.88],distance:4.55,azimuth:-.87,elevation:.76,focus:'switch'},
  {at:c.less-.05,subject:[8.55,.97,2.28],distance:8.35,azimuth:.42,elevation:.80,focus:'switch'},
  {at:timing.scenes[7].start,subject:[-.9,1.12,.97],distance:23.5,azimuth:-1.18,elevation:.75,focus:'grid',
    track:{end:[.14,1.06,1.29],seconds:6.3}},
];

function cameraAt(t:number) {
  const shot = shots.findLast(shot=>t>=shot.at) ?? shots[0];
  const {dolly,track,azimuth,elevation} = shot;
  const distance = shot.distance + (dolly ? dolly.amount*ease(t,shot.at,dolly.seconds) : 0);
  const target = new Vector3(...shot.subject);
  if(track) target.lerp(new Vector3(...track.end),ease(t,shot.at,track.seconds));
  const view = new PerspectiveCamera(shot.fov??38,width/height,.12,88);
  view.position.set(
    target.x+distance*Math.cos(elevation)*Math.sin(azimuth),
    target.y+distance*Math.sin(elevation),
    target.z+distance*Math.cos(elevation)*Math.cos(azimuth),
  );
  view.lookAt(target);
  view.updateMatrixWorld();
  return {view,focus:shot.focus};
}

function systemAt(t:number):WorldState {
  const trip = ease(t,c.trip,.72);
  const cut = ease(t,c.shed,.79);
  const demand = windowed(t,c.load,c.near+2.4,1.16);
  const surprise = revisedHook
    ? windowed(t,revisedHook.crowd-.16,hookEnd,1.2)
    : windowed(t,c.tap-.06,c.inquiry,.58);
  const movingLoss = Math.max(0,Math.min(t,c.morePower+1.2)-c.slowing);
  return {
    time:t,load:Math.min(1,.26+.66*surprise+.66*demand+.29*trip-.35*cut),tripped:trip,cut,
    battery:ease(t,c.inject,.82)*(1-.58*ease(t,c.ufls,1.4)),
    reserve:Math.max(.41*ease(t,c.setpoint,1.32),.86*ease(t,c.spinning,1.5)),
    reveal:Math.max(windowed(t,c.turbine-.82,c.network,.66),windowed(t,c.inertia-1.4,c.control-.7,.92)),
    gate:.63*ease(t,c.gate,1.6),
    energy:.64*windowed(t,c.inertia,c.morePower+.28,.8),
    field:windowed(t,c.plant,c.network+.25,.64),
    angle:t*3.66-movingLoss*.19,
    governor:windowed(t,c.sensor,c.morePower+1.25,.75),
    agc:windowed(t,c.agc,c.near+3,.82),switchOpen:cut,
    ...(revisedHook&&t<hookEnd?{leadFanAngle:11*Math.max(0,t-c.tap)-2.75*ease(t,c.tap,.55)}:{}),
  };
}

type Label = {from:number;until:number;place:Place;text:string;side?:'left'|'right';warm?:boolean};
const labels:Label[] = [
  {from:c.dam,until:c.turbine,place:'dam',text:'Hồ và đập'},
  {from:c.turbine,until:c.plant,place:'gate',text:'Tua-bin Francis'},
  {from:c.plant,until:c.network,place:'rotor',text:'Máy phát đồng bộ',side:'right'},
  {from:c.network+.2,until:c.balanced+.8,place:'line',text:'Đoạn 500 kV minh họa'},
  {from:c.inertia,until:c.slowing+.7,place:'rotor',text:'Động năng rotor',warm:true},
  {from:c.governor,until:c.gate,place:'governor',text:'Bộ điều tốc',side:'right'},
  {from:c.gate,until:c.morePower+.35,place:'gate',text:'Cánh hướng nước'},
  {from:c.control,until:c.agc+.05,place:'control',text:'Trung tâm điều độ',side:'right'},
  {from:c.agc+.15,until:c.near+.65,place:'control',text:'AGC · Điều khiển phát điện tự động'},
  {from:c.trip,until:c.bess,place:'lost',text:'Tổ máy rời lưới',warm:true},
  {from:c.bess,until:c.spinning,place:'battery',text:'Pin lưu trữ · BESS'},
  {from:c.spinning,until:c.danger,place:'reserve',text:'Nguồn dự phòng',side:'right'},
  {from:c.relay,until:c.less,place:'feeder',text:'Rơ-le tần số thấp',warm:true},
  {from:c.ufls,until:timing.scenes[7].start,place:'cut',text:'UFLS · Sa thải phụ tải',warm:true},
];

function SubjectLabel({t,view}:{t:number;view:PerspectiveCamera}) {
  const label=labels.find(({from,until})=>t>=from && t<until);
  if(!label)return null;
  const p=screenPoint(view,places[label.place],viewport);
  if(p.x<60 || p.x>width-60 || p.y<196 || p.y>1510)return null;
  const color=label.warm?amber:mint;
  const w=Math.max(180,24+label.text.length*14);
  const right=label.side==='right';
  const x=right?width-w-65:65;
  const y=Math.max(240,Math.min(1250,p.y-144));
  const end=right?x:x+w;
  return <svg width={width} height={height} style={{position:'absolute',inset:0,
    opacity:windowed(t,label.from,label.until-.22,.25),pointerEvents:'none'}} aria-hidden="true">
    <path d={`M${p.x} ${p.y}L${(p.x+end)*.5} ${y+29}H${end}`} fill="none" stroke="#122b35" strokeWidth="6"/>
    <path d={`M${p.x} ${p.y}L${(p.x+end)*.5} ${y+29}H${end}`} fill="none" stroke={color} strokeWidth="2.5"/>
    <circle cx={p.x} cy={p.y} r="6" fill={color} stroke="#1d3742" strokeWidth="2"/>
    <rect x={x} y={y} width={w} height={58} rx="12" fill="#102934" fillOpacity=".94"/>
    <text x={x+15} y={y+38} fill={color} fontWeight="750" fontSize="27">{label.text}</text>
  </svg>;
}

function Plate({children,tone=cream}:{children:ReactNode;tone?:string}) {
  return <div style={{background:'#0e2633ec',border:'1px solid #bedcd64f',borderRadius:16,
    padding:'15px 20px',color:tone,boxShadow:'0 8px 26px #0c243d5e'}}>{children}</div>;
}

function Dial({t}:{t:number}) {
  const amount=ease(t,c.dipHook,.65)*(revisedHook ? .38 : 1);
  const label=revisedHook
    ? (t>=revisedHook.reveal?'50 Hz':'···')
    : amount>.05?'Giảm ↓':'50 Hz';
  const color=amount>.05?amber:mint;
  return <div style={{position:'absolute',right:66,top:revisedHook?282:260,opacity:windowed(t,revisedHook?.anticipation??-.5,hookEnd-.12,.3)}}>
    <Plate tone={color}>
      <div style={{fontSize:21,fontWeight:800,letterSpacing:1.3}}>TẦN SỐ</div>
      <svg width="150" height="82" viewBox="0 0 150 82" aria-hidden="true">
        <path d="M18 70A57 57 0 0 1 132 70" stroke={mint} strokeWidth="7" fill="none"/>
        <path d="M19 63A55 55 0 0 1 48 23" stroke={amber} strokeWidth="7" fill="none"/>
        <path d="M75 10v11M35 27l7 8M115 27l-7 8" stroke={cream} strokeWidth="2"/>
        <path d="M75 69V28" stroke={color} strokeWidth="4" strokeLinecap="round"
          transform={`rotate(${-53*amount} 75 69)`}/>
        <circle cx="75" cy="69" r="5" fill={cream}/>
      </svg>
      <div style={{fontSize:revisedHook?47:24,fontWeight:850,textAlign:'center',color:cream}}>{label}</div>
      {revisedHook&&t>=revisedHook.reveal&&<div style={{fontSize:17,fontWeight:700,textAlign:'center',color:quiet,
        marginTop:3}}>Tần số danh định</div>}
    </Plate>
  </div>;
}

function HookDemand({t}:{t:number}) {
  if(!revisedHook)return null;
  const opacity=windowed(t,c.dipHook,revisedHook.anticipation-.32,.45);
  if(opacity<=.01)return null;
  const load=ease(t,c.dipHook,1.26);
  return <div style={{position:'absolute',left:64,top:1370,opacity}}>
    <Plate tone={amber}>
      <div style={{fontSize:24,fontWeight:800,marginBottom:11}}>Phụ tải tăng</div>
      <div style={{width:300,height:9,borderRadius:6,background:'#c8d9d752'}}>
        <div style={{width:112+172*load,height:9,borderRadius:6,background:amber}}/>
      </div>
    </Plate>
  </div>;
}

const firstGraph = [
  [c.load,0],[c.mismatch,.12],[c.inertia,.31],[c.slowing,.47],[c.gate+.91,.71],
  [c.morePower+.77,.48],[c.offset,.30],[c.agc,.30],[c.near+1.55,.04],[timing.scenes[5].start,.035],
];
const lossGraph = [
  [c.trip,.04],[c.loss,.28],[c.inject,.54],[c.spinning,.60],[c.danger,.78],[c.shed,.91],
  [c.less,.84],[c.ufls,.70],[c.conclusion,.48],[c.end+.8,.04],[timing.durationInFrames/fps,.04],
];

function Chart({t,mode}:{t:number;mode:'primary'|'trip'}) {
  const isTrip=mode==='trip';
  const points=isTrip?lossGraph:firstGraph;
  const start=points[0][0], finish=points.at(-1)![0];
  const now=Math.max(start,Math.min(t,finish));
  const next=points.findIndex(([s])=>s>now);
  const past=points.filter(([s])=>s<=now);
  const a=past.at(-1)!;
  const drop=next<0?a[1]:mix(a[1],points[next][1],(now-a[0])/(points[next][0]-a[0]));
  const graph=[...past,[now,drop]];
  const x=(s:number)=>88+678*(s-start)/(finish-start);
  const y=(value:number)=>70+value*81;
  const path=graph.map(([s,d],i)=>`${i?'L':'M'}${x(s)} ${y(d)}`).join(' ');
  const color=drop>.33?amber:mint;
  const threshold=isTrip&&t>=c.danger&&t<c.conclusion;
  const nadir=!isTrip&&t>=c.gate+.91;
  return <svg width="794" height="186" viewBox="0 0 794 186" aria-label="Đồ thị tần số minh họa">
    <text x="2" y="31" fill={cream} fontSize="23" fontWeight="750">Tần số minh họa</text>
    <text x="766" y="31" fill={quiet} fontSize="20" textAnchor="end">Thời gian →</text>
    <text x="2" y="77" fill={mint} fontSize="20">50 Hz</text>
    <path d="M88 70H766" stroke="#99dbc8" strokeWidth="1.5" strokeDasharray="6 6" opacity=".64"/>
    <path d="M88 52V156H766" stroke="#a3c3c387" strokeWidth="1.5" fill="none"/>
    {threshold&&<g>
      <path d={`M88 ${y(.9)}H766`} stroke={amber} strokeWidth="1.4" strokeDasharray="5 6"/>
      <text x="95" y={y(.9)-10} fill={amber} fontSize="17">Ngưỡng giả định</text>
    </g>}
    <path d={path} stroke={color} strokeWidth="4.6" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
    <circle cx={x(now)} cy={y(drop)} r="6" fill={color} stroke={navy} strokeWidth="2"/>
    {nadir&& <text x={x(c.gate+.91)+6} y={y(.71)+23} fill={amber} fontSize="17">Nadir</text>}
  </svg>;
}

function Explanation({t}:{t:number}) {
  const load=windowed(t,c.mismatch-.22,c.inertia-.26,.56);
  const formula=windowed(t,c.slowing+.27,c.primaryQuestion+.53,.53);
  const primary=windowed(t,c.pfr-.1,timing.scenes[5].start-.28,.61);
  const trip=windowed(t,c.danger-.25,c.conclusion+.65,.61);
  const opacity=Math.max(load,formula,primary,trip);
  if(opacity<.018)return null;
  return <div style={{position:'absolute',left:62,top:1390,opacity}}>
    <Plate>
      {load>.02&&<>
        <div style={{fontSize:25,fontWeight:750,marginBottom:8}}>Cân bằng công suất</div>
        <div style={{fontSize:21,color:mint}}>Công suất cơ đầu vào</div>
        <div style={{height:8,width:236,background:mint,margin:'5px 0 9px',borderRadius:4}}/>
        <div style={{fontSize:21,color:amber}}>Nhu cầu và tổn thất</div>
        <div style={{height:8,width:236+92*ease(t,c.mismatch,.81),background:amber,marginTop:5,borderRadius:4}}/>
      </>}
      {formula>.02&&<>
        <div style={{fontSize:40,fontWeight:850}}><span style={{color:t>=c.falling?amber:cream}}>f</span> = P × <span style={{color:mint}}>n</span> / 120</div>
        <div style={{fontSize:20,color:quiet,marginTop:7}}>P · số cực từ &nbsp; n · vòng/phút &nbsp; f · Hz</div>
      </>}
      {primary>.02&&<Chart t={t} mode="primary"/>}
      {trip>.02&&<Chart t={t} mode="trip"/>}
    </Plate>
  </div>;
}

function Identity({t,focus}:{t:number;focus:Focus}) {
  const hook=t<timing.scenes[1].start;
  return <>
    <div style={{position:'absolute',top:74,left:57,display:'flex',alignItems:'center',gap:11,color:cream,
      fontSize:22,fontWeight:850,letterSpacing:2.7,textShadow:'0 2px 12px #102532',opacity:.98}}>
      <svg width="23" height="30" viewBox="0 0 30 36" aria-hidden="true">
        <path fill={amber} d="M17 1 2 20h12l-2 14 16-21H17l2-12Z"/>
      </svg>
      HIGH VOLTAGE LIFE
    </div>
    {hook&&!revisedHook&&<div style={{position:'absolute',top:126,left:58,right:60,color:cream,fontSize:59,lineHeight:1.12,
      fontWeight:860,letterSpacing:-1.7,textShadow:'0 3px 16px #152a36'}}>Ai giữ tần số 50 Hz?</div>}
    {focus==='unit'&&<div style={{position:'absolute',top:127,left:58,fontSize:21,fontWeight:700,
      color:mint,textShadow:'0 2px 10px #102832'}}>Mặt cắt nguyên lý</div>}
  </>;
}

function Captions({t}:{t:number}) {
  const caption=timing.captions.find(({start,end})=>t>=start&&t<end);
  if(!caption)return null;
  return <div style={{position:'absolute',top:1656,left:78,right:95,textAlign:'center',fontWeight:850,fontSize:46,
    lineHeight:1.24,letterSpacing:-.5,textShadow:'0 3px 6px #0c1d27, 0 1px 10px #0c1d27'}}>
    <span style={{boxDecorationBreak:'clone',WebkitBoxDecorationBreak:'clone',background:'#102934e0',
      padding:'4px 12px',borderRadius:9}}>
      {caption.words.map(({text,start,end},i)=><span key={i} style={{color:t>=start&&t<end?amber:cream}}>
        {i>0?' ':''}{text}
      </span>)}
    </span>
  </div>;
}

export function GridFrequencyCinematicV3() {
  const frame=useCurrentFrame(),config=useVideoConfig();
  const t=frame/config.fps;
  const {view,focus}=cameraAt(t);
  return <AbsoluteFill style={{fontFamily:font,color:cream,
    background:'linear-gradient(180deg,#7cafba 0%,#b2d1c4 28%,#7f9d78 78%,#537474 100%)'}}>
    <GridWorld state={systemAt(t)} view={view} viewport={viewport} focus={focus}/>
    <div style={{position:'absolute',inset:0,pointerEvents:'none',
      background:'linear-gradient(180deg,#102734d9 0%,#10273423 15%,transparent 28%,transparent 72%,#1026303d 84%,#102630ad 100%)'}}/>
    <Identity t={t} focus={focus}/>
    {t<hookEnd&&<><HookDemand t={t}/><Dial t={t}/></>}
    <SubjectLabel t={t} view={view}/>
    <Explanation t={t}/>
    <ClosingCta timing={timing.cta}/>
    <Captions t={t}/>
    <Audio src={staticFile(timing.audioAsset)}/>
  </AbsoluteFill>;
}

registerRoot(()=> <Composition id={revisedHook?'HVL-Grid-Frequency-Cinematic-V3-1':'HVL-Grid-Frequency-Cinematic-V3'} component={GridFrequencyCinematicV3}
  durationInFrames={timing.durationInFrames} fps={fps} width={width} height={height}/>);
