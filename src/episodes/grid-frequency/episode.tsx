import type {CSSProperties, ReactNode} from 'react';
import {AbsoluteFill, Audio, Composition, registerRoot, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ClosingCta} from '../../compositions/ClosingCta';
import {smoothStep} from '../../illustration';
import {Atmosphere} from '../pumped-storage/diagrams';
import {stageHeight, stageWidth} from '../pumped-storage/hydro-model';
import {cameraFor, GridWorld, places, screenPoint, type Place, type Point, type WorldState} from './model';
import timing from './timing.json';

const ink='#101e28', cream='#fff4d9', muted='#b2cbc4', mint='#89ecd3', amber='#ffc477', blue='#b5def1';
const font='DejaVu Sans, Arial, sans-serif';
const c=timing.cues;
const sceneStart=(i:number)=>timing.scenes[i].start;
const mix=(a:number,b:number,p:number)=>a+(b-a)*p;
const ease=(t:number,at:number,length=.56)=>smoothStep((t-at)/length);
const span=(t:number,from:number,to:number,ramp=.54)=>ease(t,from,ramp)*(1-ease(t,to,ramp));

type View = {at:number;place:Point;width:number;azimuth:number;elevation:number};
const views= ([
  {at:0,place:[8.45,1.1,.70],width:5.5,azimuth:.38,elevation:.38},
  {at:c.dipHook,place:[7.82,1.0,.54],width:6.7,azimuth:.14,elevation:.52},
  {at:c.inquiry+.20,place:[4.8,1.2,1.23],width:15.7,azimuth:.07,elevation:.44},
  {at:c.dam+.82,place:[-4.9,1.40,-.10],width:10.45,azimuth:.13,elevation:.51},
  {at:c.turbine+.30,place:places.hydro,width:5.55,azimuth:.10,elevation:.37},
  {at:c.plant+.25,place:places.rotor,width:4.7,azimuth:.21,elevation:.34},
  {at:c.network+.8,place:[.64,1.12,1.46],width:15.6,azimuth:-.19,elevation:.54},
  {at:c.balanced+.45,place:[.85,1.08,.55],width:21.5,azimuth:.04,elevation:.55},
  {at:c.load+.38,place:[8.25,1.01,.76],width:6.48,azimuth:.21,elevation:.41},
  {at:c.mismatch+.65,place:[2.51,1.25,2.14],width:14.4,azimuth:-.08,elevation:.43},
  {at:c.inertia+.26,place:places.rotor,width:5.25,azimuth:-.24,elevation:.38},
  {at:c.slowing+.65,place:[-2.66,1.62,-.03],width:4.32,azimuth:.06,elevation:.30},
  {at:c.governor+.66,place:[-2.10,1.36,.10],width:4.80,azimuth:.09,elevation:.35},
  {at:c.gate+.28,place:[-2.64,1.08,.08],width:4.37,azimuth:.20,elevation:.35},
  {at:c.morePower+.55,place:[-2.77,1.41,.01],width:5.33,azimuth:-.16,elevation:.46},
  {at:c.offset+.37,place:[-2.34,1.63,.32],width:6.28,azimuth:.06,elevation:.43},
  {at:c.control+.32,place:places.control,width:5.82,azimuth:.16,elevation:.58},
  {at:c.setpoint+.66,place:[.37,1.00,-1.87],width:11.2,azimuth:.28,elevation:.51},
  {at:c.near+.50,place:[1.25,1.12,.20],width:23.6,azimuth:-.14,elevation:.54},
  {at:c.trip+.18,place:places.lost,width:5.15,azimuth:-.37,elevation:.49},
  {at:c.loss+.65,place:[.55,1.11,-2.26],width:10.65,azimuth:-.33,elevation:.44},
  {at:c.bess+.48,place:places.battery,width:5.11,azimuth:.28,elevation:.45},
  {at:c.spinning+.32,place:places.reserve,width:5.94,azimuth:.14,elevation:.55},
  {at:c.dispatch+.36,place:[2.5,1.15,-2.35],width:12.6,azimuth:-.18,elevation:.49},
  {at:c.relay+.20,place:places.feeder,width:4.92,azimuth:.23,elevation:.39},
  {at:c.shed+.82,place:[7.55,.86,2.05],width:6.90,azimuth:.12,elevation:.58},
  {at:c.ufls+.65,place:[5.37,.93,1.29],width:14.8,azimuth:.18,elevation:.52},
  {at:c.conclusion+.57,place:[.42,1.18,.13],width:24.5,azimuth:-.07,elevation:.53},
  {at:timing.durationInFrames/30,place:[.38,1.03,.2],width:25.65,azimuth:.13,elevation:.58},
] satisfies View[]).sort((a,b)=>a.at-b.at);

function lookAt(t:number){
  const idx=views.findIndex(key=>key.at>t);
  if(idx===-1){
    const {place,width,azimuth,elevation}=views.at(-1)!;
    return cameraFor(place,width,azimuth,elevation);
  }
  const a=views[Math.max(0,idx-1)], b=views[idx];
  const p=ease(t,a.at,b.at-a.at);
  const target=a.place.map((x,i)=>mix(x,b.place[i],p)) as Point;
  target[0]+=.042*Math.sin(t*1.19);target[1]+=.030*Math.sin(t*1.07);
  return cameraFor(target,mix(a.width,b.width,p),mix(a.azimuth,b.azimuth,p)+.026*Math.sin(t*.98),
    mix(a.elevation,b.elevation,p)+.014*Math.cos(t*.97));
}

function getState(t:number):WorldState {
  const trip=ease(t,c.trip,.40);
  const cut=ease(t,c.shed,.32);
  const firstEvent=span(t,c.load,c.near+1.85,.76);
  const intro=span(t,c.tap-.09,c.inquiry,.36);
  const loss=span(t,c.inertia,c.morePower+.20,.62);
  // The slower interval is integrated so the rotor does not jump when speed changes.
  const movingLoss=Math.max(0,Math.min(t,c.morePower+1.0)-c.slowing);
  return {
    time:t,load:Math.min(1,.24+.70*intro+.67*firstEvent+.30*trip-.34*cut),tripped:trip,cut,
    battery:ease(t,c.inject,.46)*(1-.58*ease(t,c.ufls,.90)),
    reserve:Math.max(.41*ease(t,c.setpoint,.70),.86*ease(t,c.spinning,1)),
    reveal:Math.max(span(t,c.turbine-.42,c.network+.11,.73),span(t,c.inertia-.53,c.control-1.16,.72)),
    gate:.64*ease(t,c.gate,.87),energy:.77*loss,field:span(t,c.plant,c.network+.30,.31),
    angle:t*5.68-movingLoss*.29,governor:span(t,c.sensor,c.morePower+.85,.62),
    agc:span(t,c.agc,c.near+1.65,.76),switchOpen:cut,
  };
}

const labels = [
  'Ai giữ tần số 50 Hz?', 'Dựng một lưới điện', 'Tải tăng, tần số giảm', 'Chặn đà sụt tần số',
  'Vẫn chưa về 50 Hz', 'Mất một tổ máy lớn', 'Khi hỗ trợ chưa đủ', 'Cân bằng để giữ nhịp', 'Cân bằng để giữ nhịp',
];
function Heading({scene,t}:{scene:number;t:number}) {
  const enter=scene===0?1:.80+.20*ease(t,sceneStart(scene),.30);
  return <>
    <div style={{position:'absolute',top:73,left:54,right:54,display:'flex',alignItems:'center',justifyContent:'space-between'}}>
      <div style={{display:'flex',alignItems:'center',gap:12,fontWeight:800,fontSize:24,letterSpacing:3.2,color:cream}}>
        <svg width="27" height="33" viewBox="0 0 30 36" aria-hidden="true"><path fill={amber} d="M17 1 2 20h12l-2 14 16-21H17l2-12Z"/></svg>
        HIGH VOLTAGE LIFE
      </div>
      <span style={{fontWeight:700,fontSize:20,color:mint,letterSpacing:2}}>HỆ THỐNG ĐIỆN</span>
    </div>
    <div style={{position:'absolute',top:143,left:54,right:54,opacity:enter}}>
      <div style={{fontSize:scene===0?69:59,fontWeight:850,letterSpacing:-2.2,lineHeight:1.13,color:cream}}>
        {labels[scene]}
      </div>
      <div style={{height:4,width:62,marginTop:18,borderRadius:4,background:scene===5||scene===6?amber:mint}}/>
    </div>
  </>;
}

function Panel({children,style}:{children:ReactNode;style?:CSSProperties}){
  return <div style={{background:'#102b36ec',border:'1px solid #b6e6da50',borderRadius:18,boxShadow:'0 8px 20px #10232c4a',
    color:cream,...style}}>{children}</div>;
}

function Marker({label,place,view,top,side='left',color=mint}:{
  label:string;place:Place;view:ReturnType<typeof lookAt>;top:number;side?:'left'|'right';color?:string;
}) {
  const p=screenPoint(view,places[place]);
  if(p.x<38 || p.x>stageWidth-38 || p.y<42 || p.y>stageHeight-43)return null;
  const width=Math.max(119,label.length*13+38);
  const x=side==='left'?32:stageWidth-width-32;
  const end=side==='left'?x+width:x;
  return <svg width={stageWidth} height={stageHeight} style={{position:'absolute',inset:0,pointerEvents:'none'}} aria-hidden="true">
    <path d={`M${p.x} ${p.y}L${(p.x+end)*.5} ${top+23}H${end}`} fill="none" stroke="#142e36" strokeWidth="5" opacity=".7"/>
    <path d={`M${p.x} ${p.y}L${(p.x+end)*.5} ${top+23}H${end}`} fill="none" stroke={color} strokeWidth="2.5"/>
    <circle cx={p.x} cy={p.y} r="6" fill={color} stroke="#183037" strokeWidth="3"/>
    <rect x={x} y={top} rx="14" width={width} height="48" fill="#15313d" stroke="#cbdfd559"/>
    <text x={x+17} y={top+32} fill={color} fontSize="24" fontWeight="750">{label}</text>
  </svg>;
}

const callouts:{from:number;to:number;place:Place;label:string;top:number;side?:'left'|'right';color?:string}[]=[
  {from:0,to:c.inquiry,place:'city',label:'Phụ tải tăng',top:401,color:amber},
  {from:c.dam,to:c.turbine,place:'dam',label:'Hồ và đập',top:386},
  {from:c.turbine,to:c.plant,place:'gate',label:'Tua-bin Francis',top:707},
  {from:c.plant,to:c.network,place:'rotor',label:'Máy phát đồng bộ',top:310,side:'right',color:amber},
  {from:c.network,to:c.balanced+.52,place:'line',label:'Đoạn 500 kV minh họa',top:504,side:'right'},
  {from:c.load,to:c.mismatch+.18,place:'city',label:'Nhu cầu tăng trước',top:435,color:amber},
  {from:c.inertia,to:c.slowing+.55,place:'rotor',label:'Động năng rotor',top:316,side:'right',color:amber},
  {from:c.governor,to:c.gate,place:'governor',label:'Bộ điều tốc',top:398,side:'right'},
  {from:c.gate,to:c.morePower+.68,place:'gate',label:'Cánh hướng nước',top:635,side:'right'},
  {from:c.morePower+.68,to:c.offset,place:'rotor',label:'Công suất phát tăng',top:355,color:amber},
  {from:c.control,to:c.setpoint,place:'control',label:'Trung tâm điều độ',top:369},
  {from:c.setpoint,to:c.near,place:'reserve',label:'Thay đổi giá trị đặt',top:308,side:'right'},
  {from:c.trip,to:c.bess,place:'lost',label:'Tổ máy rời lưới',top:397,color:amber},
  {from:c.bess,to:c.spinning,place:'battery',label:'Pin lưu trữ · BESS',top:516,side:'right'},
  {from:c.spinning,to:c.danger,place:'reserve',label:'Nguồn có dự phòng',top:400},
  {from:c.relay,to:c.shed+.45,place:'feeder',label:'Rơ-le tần số thấp',top:425,side:'right',color:amber},
  {from:c.shed+.45,to:c.ufls+1.46,place:'cut',label:'Một nhánh tải được tách',top:633,color:amber},
  {from:c.conclusion+.62,to:c.conclusion+1.85,place:'hydro',label:'Điều tần sơ cấp',top:675},
  {from:c.conclusion+1.85,to:c.conclusion+3.05,place:'control',label:'AGC',top:430,side:'right'},
  {from:c.conclusion+3.05,to:c.conclusion+4.28,place:'battery',label:'Đáp ứng nhanh',top:635,side:'right'},
  {from:c.conclusion+4.28,to:sceneStart(8),place:'station',label:'Truyền tải → phân phối',top:690},

];

function Scope({time,tone}:{time:number;tone:string}) {
  const trace=Array.from({length:58},(_,i)=>`${i?'L':'M'}${16+i*2.5} ${24+11*Math.sin(i*.23-time*5.1)}`).join(' ');
  return <svg width="175" height="52" viewBox="0 0 175 52" aria-hidden="true">
    <path d="M10 24H166" stroke="#83a3a5" strokeWidth="1.2" strokeDasharray="4 5"/>
    <path d={trace} fill="none" stroke={tone} strokeWidth="3.2" strokeLinecap="round"/>
  </svg>;
}

const primaryPoints=[
  [sceneStart(1),0],[c.load,0],[c.mismatch,.12],[c.inertia,.30],[c.slowing,.49],[c.gate+.52,.72],
  [c.morePower+.54,.48],[c.offset,.30],[c.agc,.30],[c.near+.92,.045],[sceneStart(5),.03],
];
const eventPoints=[
  [sceneStart(5),.03],[c.trip,.03],[c.loss,.25],[c.inject,.54],[c.spinning,.62],[c.danger,.78],[c.shed,.92],
  [c.less,.84],[c.ufls,.67],[c.conclusion,.41],[c.end+.55,.03],[timing.durationInFrames/30,.025],
];

function severity(points:number[][],t:number) {
  const next=points.findIndex(([time])=>time>t);
  if(next<1)return points[next===0?0:points.length-1][1];
  const [a,b]=[points[next-1],points[next]];
  const p=(t-a[0])/(b[0]-a[0]);
  return mix(a[1],b[1],p);
}
const FREQ_TOP=81;
function Frequency({t,scene}:{t:number;scene:number}) {
  const isTrip=scene>=5;
  const points=isTrip?eventPoints:primaryPoints;
  const tStart=points[0][0], tEnd=points.at(-1)![0];
  const tNow=Math.max(tStart,Math.min(t,tEnd));
  const deficit=scene===0?.56*ease(t,c.dipHook,.52):severity(points,t);
  const x=(time:number)=>244+698*(time-tStart)/(tEnd-tStart);
  const y=(drop:number)=>FREQ_TOP+drop*74;
  const color=deficit>.33?amber:mint;
  const label = scene===0?(deficit>.18?'ĐANG GIẢM':'GẦN DANH ĐỊNH')
    : scene===3 && t>c.pfr?'SƠ CẤP':scene===4 && t>c.agc?'THỨ CẤP'
    : scene===6 && t>c.shed?'UFLS':isTrip&&t>=c.ufls?'PHỤC HỒI':!isTrip&&t>=c.gate+.52&&t<c.offset?'PHỤC HỒI'
    :deficit>.36?'ĐANG GIẢM':deficit>.16?'LỆCH DANH ĐỊNH':'GẦN DANH ĐỊNH';
  const graph=[...points.filter(([time])=>time<=tNow),[tNow,severity(points,tNow)]];
  const line=graph.map(([time,drop],i)=>`${i?'L':'M'}${x(time)} ${y(drop)}`).join(' ');
  const showThreshold=isTrip&&scene>=6&&t>=c.danger;
  const showNadir=!isTrip&&scene>=3&&t>=c.gate+.52&&t<sceneStart(5);
  return <Panel style={{position:'absolute',left:52,right:52,top:1376,height:186,overflow:'hidden'}}>
    <svg width="976" height="186" viewBox="0 0 976 186" aria-label="Diễn biến định tính của tần số">
      <text x="28" y="35" fontSize="20" fontWeight="750" fill={muted} letterSpacing="2">TẦN SỐ</text>
      <text x="26" y="86" fontSize="43" fontWeight="850" fill={cream}>50 Hz</text>
      <text x="28" y="127" fontSize="17" fontWeight="800" fill={color} letterSpacing=".6">{label}</text>
      <text x="28" y="159" fontSize="16" fill={muted}>Danh định</text>
      <path d="M220 27V158" fill="none" stroke="#85acae59" strokeWidth="1.5"/>
      {scene===0 ? <>
        <path d="M271 129H936" stroke="#aac5c279" strokeWidth="1.5"/>
        <g transform="translate(0 0)">
          <path d={`M271 116H460L519 ${116-deficit*81}H936`} stroke={amber} strokeWidth="4" fill="none" strokeLinejoin="round"/>
          <text x="264" y="48" fontSize="21" fill={amber} fontWeight="750">Phụ tải</text>
          <path d={`M271 133H460L519 ${133+deficit*36}H936`} stroke={mint} strokeWidth="4" fill="none" strokeLinejoin="round"/>
          <text x="936" y="48" textAnchor="end" fontSize="21" fill={mint} fontWeight="750">Tần số</text>
        </g>
      </>:<>
        <text x="245" y="37" fontSize="19" fill={muted}>Diễn biến minh họa</text>
        <text x="945" y="37" fontSize="17" fill={muted} textAnchor="end">Thời gian →</text>
        <path d={`M244 ${FREQ_TOP}H943`} stroke="#b6d8cf88" strokeWidth="1.5" strokeDasharray="6 6"/>
        <path d="M244 58V160H943" fill="none" stroke="#759d9b70" strokeWidth="1.4"/>
        {showThreshold && <g opacity={.74}>
          <path d={`M244 ${y(.89)}H943`} stroke={amber} strokeWidth="1.5" strokeDasharray="4 6"/>
          <text x="252" y={y(.89)-9} fontSize="16" fill={amber}>Ngưỡng minh họa</text>
        </g>}
        <path d={line} fill="none" stroke={color} strokeWidth="4.6" strokeLinecap="round" strokeLinejoin="round"/>
        <circle cx={x(tNow)} cy={y(deficit)} r="6" fill={color} stroke={ink} strokeWidth="2.5"/>
        {showNadir && <g>
          <circle cx={x(c.gate+.52)} cy={y(.72)} r="5" fill={amber}/>
          <text x={x(c.gate+.52)+10} y={y(.72)+27} fontSize="17" fontWeight="650" fill={amber}>Nadir</text>
        </g>}
      </>}
    </svg>
  </Panel>;
}

function Balance({t}:{t:number}) {
  const demand=span(t,c.load,c.morePower+.57,.71);
  return <Panel style={{position:'absolute',bottom:44,right:30,width:308,padding:'17px 20px',
    opacity:span(t,c.mismatch-.48,c.inertia+.25,.45)}}>
    <div style={{fontSize:21,fontWeight:750,marginBottom:12}}>Cân bằng công suất</div>
    <div style={{fontSize:17,color:muted}}>Đầu vào cơ</div>
    <div style={{height:8,width:'61%',background:mint,borderRadius:5,margin:'6px 0 11px'}}/>
    <div style={{fontSize:17,color:amber}}>Nhu cầu + tổn thất</div>
    <div style={{height:8,width:`${61+demand*22}%`,background:amber,borderRadius:5,marginTop:6}}/>
  </Panel>;
}

function Formula({t}:{t:number}){
  const opacity=span(t,c.slowing-.5,c.primaryQuestion+.54,.40);
  if(opacity<=0)return null;
  return <Panel style={{position:'absolute',bottom:44,left:31,padding:'15px 21px',width:465,opacity}}>
    <div style={{fontWeight:850, fontSize:35}}>
      <span style={{color:ease(t,c.falling,.38)>.2?amber:cream}}>f</span> = P × <span style={{color:mint}}>n</span> / 120
    </div>
    <div style={{color:muted,fontSize:18,marginTop:5}}>P · số cực &nbsp; n · vòng/phút &nbsp; f · Hz</div>
    <div style={{fontSize:17,marginTop:9,color:cream}}>
      Thiếu công suất → f ↓ &nbsp;·&nbsp; Thừa → f ↑
    </div>
  </Panel>;
}

function Masthead({t,scene}:{t:number;scene:number}){
  const starting=scene===0;
  const stageName=scene===1||scene===2||scene===3?'Mặt cắt nguyên lý':'Sa bàn minh họa';
  const active=starting&&t>=c.dipHook&&t<c.inquiry+.38;
  if(scene===8)return null;
  const gauge = .8*ease(t,c.dipHook,.45);
  return <div style={{position:'absolute',top:28,left:29,right:29,display:'flex',justifyContent:'space-between',alignItems:'flex-start'}}>
    <div style={{background:'#173644e8',padding:'11px 15px',borderRadius:14,fontWeight:750,fontSize:21,color:cream}}>
      {stageName}
    </div>
    {(scene===0 || t>=c.balanced&&t<c.load+.1) && <Panel style={{padding:'6px 12px',display:'flex',alignItems:'center',
      color:active?amber:mint,fontWeight:850,fontSize:24}}>
      {starting?<svg width="76" height="51" viewBox="0 0 76 51" aria-hidden="true">
        <path d="M10 42A28 28 0 0 1 66 42" stroke="#65d2bf" strokeWidth="4" fill="none"/>
        <path d="M11 40A27 27 0 0 1 28 16" stroke={amber} strokeWidth="4" fill="none"/>
        <path d="M38 15v6M19 25l4 5M57 25l-4 5" stroke={cream} strokeWidth="1.4"/>
        <path d="M38 41V19" stroke={active?amber:cream} strokeWidth="3" strokeLinecap="round" transform={`rotate(${-48*gauge} 38 41)`}/>
        <circle cx="38" cy="41" r="4" fill={cream}/>
      </svg>:<Scope time={t} tone={mint}/>}
      {active?'f ↓':'50 Hz'}
    </Panel>}
  </div>;
}

function Captions({t}:{t:number}) {
  const current=timing.captions.find(chunk=>t>=chunk.start&&t<chunk.end);
  if(!current)return null;
  return <div style={{position:'absolute',top:1614,left:82,right:82,textAlign:'center',fontSize:51,fontWeight:850,lineHeight:1.24,
    letterSpacing:-.6,color:cream,textShadow:'0 3px 1px #10212b, 0 0 15px #080e14'}}>
    <span style={{boxDecorationBreak:'clone',WebkitBoxDecorationBreak:'clone',background:'#0f2633',
      padding:'4px 12px',borderRadius:12}}>
      {current.words.map(({text,start},i)=><span key={i} style={{color:t>=start?amber:cream}}>{i>0?' ':''}{text}</span>)}
    </span>
  </div>;
}

export function GridFrequencyEpisode() {
  const frame=useCurrentFrame(),{fps}=useVideoConfig();
  const t=frame/fps;
  const scene=Math.max(0,timing.scenes.findLastIndex(s=>t>=s.start));
  const view=lookAt(t);
  const state=getState(t);
  const marker=callouts.find(({from,to})=>t>=from&&t<to);
  const backing=.29*ease(t,c.danger,.9)*(1-ease(t,c.ufls,1.2));
  const pulse=span(t,c.dipHook,c.dipHook+.14,.14)*.26+span(t,c.trip,c.trip+.15,.12)*.29;
  return <AbsoluteFill style={{background:'linear-gradient(161deg,#123441 0%,#112933 50%,#0c1b27 94%)',fontFamily:font,color:cream}}>
    <Heading scene={scene} t={t}/>
    <div style={{position:'absolute',top:245,left:52,width:stageWidth,height:stageHeight,borderRadius:31,overflow:'hidden',
      background:'#a6cbc1',boxShadow:'0 19px 53px #081a245e'}}>
      <Atmosphere time={t} night={backing}/>
      <GridWorld state={state} view={view}/>
      <div style={{position:'absolute',inset:0,borderRadius:31,boxShadow:'inset 0 0 0 2px #e7f2db68',pointerEvents:'none'}}/>
      {pulse>.005&&<div style={{position:'absolute',inset:0,boxShadow:`inset 0 0 128px #df9e55`,opacity:pulse,pointerEvents:'none'}}/>}
      <Masthead t={t} scene={scene}/>
      {marker&&<Marker {...marker} view={view}/>}
      {scene===2&&<><Balance t={t}/><Formula t={t}/></>}
      {t>=c.agc&&t<c.near+.60&&<Panel style={{position:'absolute',bottom:41,left:31,padding:'14px 19px',fontSize:24,
        fontWeight:750,color:mint,opacity:span(t,c.agc,c.near+.1)}}>AGC · Điều khiển phát điện tự động</Panel>}
      {t>=c.ufls&&t<c.conclusion&&<Panel style={{position:'absolute',bottom:43,left:30,padding:'14px 19px',
        fontSize:25,fontWeight:800,color:amber,opacity:span(t,c.ufls,c.conclusion-.40)}}>UFLS · Sa thải tải theo tần số thấp</Panel>}
    </div>
    <Frequency t={t} scene={scene}/>
    <ClosingCta timing={timing.cta}/>
    <Captions t={t}/>
    <div style={{position:'absolute',bottom:128,left:64,right:64,height:4,borderRadius:4,background:'#6f9d9c54'}}>
      <div style={{height:4,width:`${100*frame/timing.durationInFrames}%`,borderRadius:4,background:mint}}/>
    </div>
    <Audio src={staticFile(timing.audioAsset)}/>
  </AbsoluteFill>;
}

registerRoot(()=> <Composition id="HVL-Grid-Frequency-50Hz" component={GridFrequencyEpisode}
  durationInFrames={timing.durationInFrames} fps={30} width={1080} height={1920}/>);
