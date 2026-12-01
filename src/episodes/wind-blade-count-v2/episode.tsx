import React from 'react';
import {AbsoluteFill, Audio, Composition, registerRoot, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Cloud, loopPhase, smoothStep} from '../../illustration';
import {Landscape} from '../../compositions/WindPowerPreview';
import {WindRig, type Rig} from './rig';
import data from './timing.json';

const navy='#143642';
const dark='#0d2835';
const cream='#f9f5e7';
const gold='#ffd28d';
const mint='#6ac5c4';
const {beats,marks}=data;
const at=(beat:number,cue=0)=>marks[beat][cue]??beats[beat];
const rise=(t:number,start:number,length=.55)=>smoothStep((t-start)/length);
const focus=(t:number,start:number,length=.8)=>rise(t,start,.18)*(1-rise(t,start+length,.45));

function SceneField({t, turn=0, strength=1}: {t:number;turn?:number;strength?:number}) {
  return <svg width="1080" height="1200" viewBox="0 0 1080 1200" style={{position:'absolute',inset:0}}>
    <defs>
      <linearGradient id="scene-sky" x1="0" x2="0" y1="0" y2="1">
        <stop stopColor="#62b3cc"/><stop offset=".67" stopColor="#b9dfc9"/><stop offset="1" stopColor="#efd89e"/>
      </linearGradient>
      <linearGradient id="scene-ground" x2="0" y2="1">
        <stop stopColor="#bcd18f"/><stop offset="1" stopColor="#568674"/>
      </linearGradient>
    </defs>
    <rect width="1080" height="1200" fill="url(#scene-sky)"/>
    <circle cx="893" cy="214" r="86" fill="#fff0b5" opacity=".79"/>
    <Cloud x={98+48*Math.sin(t*.13)} y={183} scale={.86}/>
    <Cloud x={561+53*Math.sin(t*.11+.45)} y={300} scale={.62}/>
    <path d="M-150 920 Q62 733 277 871T653 867T1240 824V1200H-150Z" fill="#7daea0"/>
    <path d="M-123 969 Q135 849 301 920T638 944T1200 930V1200H-123Z" fill="#88b08c"/>
    <path d="M-123 1100 Q191 941 443 1002T1150 975V1210H-123Z" fill="url(#scene-ground)"/>
    <path d="M-25 1158 Q344 1008 660 1085T1180 1045" fill="none" stroke="#dce1af" strokeWidth="20" opacity=".54"/>
    {Array.from({length:9},(_,i)=>{
      const p=loopPhase(t,2.3,i*.164);
      const x=-268+p*1540;
      const y=414+(i*79)%490+Math.sin(p*2)*31;
      return <path key={i} d={`M ${x} ${y} q65 -20 147 -6 m-18 -10 l 19 10 -18 11`}
        transform={`rotate(${turn} 540 535)`} stroke={i%2?'#dff9ea':'#eefbfa'} strokeWidth={i%2?4:5} opacity={strength*(.12+.35*Math.sin(p*Math.PI))}
        strokeLinecap="round" fill="none"/>;
    })}
  </svg>;
}

function Label({children,color=navy,x=60,y=52}: {children:React.ReactNode;color?:string;x?:number;y?:number}) {
  return <div style={{position:'absolute',left:x,top:y,background:color,color:cream,borderRadius:24,
    padding:'11px 21px',fontWeight:760,fontSize:29,boxShadow:'0 5px 14px #0e33454a'}}>{children}</div>;
}

function RigPanel({t,beat}: {t:number;beat:number}) {
  const one=beat<6;
  const two=beat>=6&&beat<=10;
  const many=beat===13;
  const count=many ? (t>=at(13,2) ? 10 : t>=at(13,1)+.42 ? 5 : t>=at(13,1) ? 4 : 3) : one ? 1 : two ? 2 : 3;
  const local=t-beats[beat];
  const newHardware=beat===0||beat===6||beat===11;
  const startTurn=one?at(1):two?at(7):at(12);
  const working=!newHardware && !many;
  const displayAngle=working ? (t-startTurn)*(two?2.4:1.64)+.31 : .04;
  const yaw=(rise(t,at(9),1.1)-rise(t,beats[10]??Infinity,1.65))*.56
    +(rise(t,at(12),1.15)-rise(t,beats[13],1.4))*.45;
  const rig:Rig={
    blades:count,radius:beat>=17 ? 3.32 : 2.35,angle:displayAngle,yaw,
    insertion:newHardware ? (1-rise(t,at(beat,beat===6?1:0),beat===0?.78:1.0))*(beat===0?1.05:.91):0,
    revealed:rise(t,at(4,1),.35),
    cutaway:beat===3 ? rise(t,at(3,2),.52):0,
    loaded:working?rise(t,startTurn,.40):0,
    arrows:beat===9 ? rise(t,at(9,2),.3) : beat===12 ? rise(t,at(12,1),.3) : beat===19 ? rise(t,at(19,1),.3):0,
    scale:beat>=17 ? .83+.04*Math.sin(local*.4) : beat===4||beat===3 ? 1.09+.07*rise(t,at(beat),1)
      : .96+.05*Math.sin(t*.46),
    height:.54+.11*Math.sin(t*.52),
  };
  return <>
    <SceneField t={t} turn={yaw*42} strength={.9}/>
    <div style={{position:'absolute',inset:0}}><WindRig rig={rig} time={t}/></div>
    <Label>{count} cánh</Label>
    {beat===4 && rig.revealed>.08 && <Label color="#9b5838" x={92} y={483}>Đối trọng</Label>}
    {beat===3 && rig.cutaway>.1 && <Label x={686} y={683}>Máy phát</Label>}
    {beat===9 || beat===12 ? <Label x={605} y={839}>Xoay đón gió</Label>:null}
    {beat===11 && t>=at(11,1) && <Label x={736} y={402}>120°</Label>}
    {beat===19 && t>=at(19,1) && <Label x={668} y={740}>Tải lên kết cấu</Label>}
    {beat===17 && <Label x={640} y={993}>Tăng bán kính</Label>}
    <div style={{position:'absolute',left:60,bottom:42,color:'#1a4849',fontWeight:650,fontSize:22}}>Mô hình nguyên lý</div>
  </>;
}

const paper={fill:'#e4eed8'};
function RotorIcon({x,y,r,n,t,spin=42,disc=true}: {x:number;y:number;r:number;n:number;t:number;spin?:number;disc?:boolean}) {
  return <g transform={`translate(${x} ${y})`}>
    {disc&&<circle r={r} fill="#93cccc" fillOpacity=".31" stroke="#378a8e" strokeWidth="3" strokeDasharray="12 7"/>}
    <g transform={`rotate(${t*spin}) scale(${r/100})`}>
      {Array.from({length:n},(_,i)=><g key={i} transform={`rotate(${360*i/n})`}>
        <path d="M-6 -6 Q-23 -50 -10 -75 Q-4 -90 0 -100 Q8 -55 8 -10Z" fill="#f8f5df" stroke="#5b9293" strokeWidth="2"/>
        <path d="M-1 -82 L1 -91" stroke="#ea835e" strokeWidth="4" strokeLinecap="round"/>
      </g>)}
      {n===1 && <g><path d="M0 4 V22" stroke="#557576" strokeWidth="9"/><rect x="-12" y="19" width="24" height="15" rx="4" fill="#de9457"/></g>}
      <circle r="13" fill="#e0f1e5" stroke="#477f83" strokeWidth="3"/><circle r="5" fill="#568a8b"/>
    </g>
  </g>;
}

function WindStripes({t,y}: {t:number;y:number}) {
  return <g stroke="#5eb7b8" strokeWidth="5" strokeLinecap="round" fill="none">
    {[0,1,2,3].map(i=>{
      const x=44+loopPhase(t,1.7,i*.27)*202;
      return <path key={i} d={`M${x-29} ${y+i*44} h70 m-16 -11 l17 11 -17 11`} opacity=".74"/>;
    })}
  </g>;
}

function Circles({t,wide,sameCount=false,showArea}: {t:number;wide:boolean;sameCount?:boolean;showArea:number}) {
  const r=wide?116:159;
  const radius=wide?2*r:r;
  return <svg width="1080" height="1200" viewBox="0 0 1080 1200">
    <defs><pattern id="sweep-grid" width="40" height="40" patternUnits="userSpaceOnUse">
      <path d="M0 40 V0 H40" fill="none" stroke="#3a9189" strokeWidth="1.3" opacity=".30"/>
    </pattern></defs>
    <rect width="1080" height="1200" {...paper}/>
    <rect x="58" y="237" width="964" height="530" rx="28" fill="#f7f5de"/>
    <rect x="58" y="237" width="964" height="530" rx="28" fill="url(#sweep-grid)"/>
    {wide && <circle cx="739" cy="503" r={radius} fill="#7dbdb8" opacity={.42*showArea}/>}
    <RotorIcon x={wide?260:312} y={503} r={r} n={3} t={t} spin={42}/>
    <RotorIcon x={wide?739:762} y={503} r={radius} n={wide||sameCount?3:5} t={t} spin={wide?39:47}/>
    {[{x:wide?260:312,r},{x:wide?739:762,r:radius}].map((point,i)=><g key={point.x}>
      <path d={`M${point.x} 503 h${point.r}`} stroke={navy} strokeWidth="4" opacity={wide ? .81 : .42}/>
      <circle cx={point.x} cy="503" r="6" fill={navy}/>
      <text x={point.x} y="849" fontSize="32" fontWeight="750" textAnchor="middle" fill={navy}>
        {wide ? (i ? 'Bán kính ×2' : 'Bán kính ban đầu') : (i && !sameCount ? 'Năm cánh' : 'Ba cánh')}
      </text>
    </g>)}
    <rect x={wide?294:271} y="907" width={wide?492:538} height="93" rx="44" fill={navy} opacity={wide?.28+.72*showArea:1}/>
    <text x="540" y="967" textAnchor="middle" fill={cream} fontSize="42" fontWeight="780" opacity={wide?showArea:1}>
      {wide ? 'Diện tích quét ×4' : sameCount ? 'Giữ ba cánh' : 'Cùng diện tích quét'}
    </text>
    {!wide && <g transform="translate(0 860)"><WindStripes t={t} y={152}/></g>}
  </svg>;
}

function Mechanics({t,beat}: {t:number;beat:number}) {
  const mass=beat===5;
  const change=beat===8;
  return <>
    <SceneField t={t} turn={change?25*rise(t,at(8),.6):0}/>
    <svg width="1080" height="1200" style={{position:'absolute',inset:0}}>
      <rect x="65" y="211" width="950" height="691" rx="33" fill={navy} opacity=".90"/>
      <RotorIcon x={mass?466:373} y={521} r={mass?244:162} n={mass?1:2} t={t} spin={mass?52:82}/>
      {!mass && beat!==8 && <RotorIcon x={796} y={521} r={162} n={3} t={t} spin={47}/>}
      <WindStripes t={t} y={531}/>
      {mass?<g opacity={rise(t,at(5,1),.36)}>
        <path d="M720 457 q43 29 2 49 t-2 49 M773 454 q43 29 2 49 t-2 49" fill="none" stroke={gold}
          strokeWidth="7" opacity={.66+.23*Math.sin(t*4.5)}/>
        <text x="761" y="620" fill={gold} fontSize="30" fontWeight="750" textAnchor="middle">Tải do gió</text>
      </g>:null}
      <text x={mass?466:373} y="826" fill={cream} fontSize="37" fontWeight="750" textAnchor="middle">
        {mass ? 'Cân bằng khối lượng' : change ? 'Gió đổi hướng' : 'Hai cánh'}
      </text>
      {!mass && !change && <text x="797" y="826" fill={cream} fontSize="37" fontWeight="750" textAnchor="middle">Ba cánh</text>}
    </svg>
  </>;
}

function Cost({t}: {t:number}) {
  return <><SceneField t={t}/><svg width="1080" height="1200" style={{position:'absolute',inset:0}}>
    <rect x="80" y="202" width="920" height="712" rx="35" fill={navy} opacity=".92"/>
    <RotorIcon x={352} y={545} r={234} n={4} t={t} spin={36}/>
    {['Vật liệu','Điểm gá','Bảo trì'].map((label,i)=><g key={label} transform={`translate(661 ${366+i*140})`}
      opacity={rise(t,at(15,i),.4)}>
      <rect width="278" height="100" rx="21" fill="#28616a"/>
      <circle cx="39" cy="50" r="11" fill={gold}/>
      <text x="72" y="64" fill={cream} fontSize="33" fontWeight="740">{label}</text>
    </g>)}
  </svg></>;
}

const checkpoints=[0,4,6,8,11,13,16,20];
const headings=['Thử một cánh','Vai trò của đối trọng','Thử hai cánh','Khi gió đổi hướng','Ba cánh, chia đều','Cùng một vòng quét','Tăng chiều dài cánh','Điểm cân bằng'];

function Episode() {
  const frame=useCurrentFrame();
  const {fps}=useVideoConfig();
  const t=frame/fps;
  const beat=beats.reduce((previous,start,index)=>t>=start?index:previous,0);
  const chapter=checkpoints.reduce((previous,start,index)=>beat>=start?index:previous,0);
  const caption=data.captions.find(group=>group.start<=t&&t<group.end);
  const farm=beat>=20;
  const useRig=[0,1,2,3,4,6,7,9,11,12,13,17,19].includes(beat);
  return <AbsoluteFill style={{background:`linear-gradient(164deg,${navy},${dark} 76%)`,color:cream,fontFamily:'Open Sans, Arial, sans-serif'}}>
    <div style={{position:'absolute',top:71,left:66,display:'flex',alignItems:'center',gap:11,fontSize:25,fontWeight:800,letterSpacing:2.1}}>
      <svg width="25" height="32" viewBox="0 0 40 45"><path d="M23 0L3 26h14l-2 18 23-29H23Z" fill={gold}/></svg>HIGH VOLTAGE LIFE
    </div>
    <div style={{position:'absolute',top:153,left:69,fontSize:54,fontWeight:850}}>{headings[chapter]}</div>
    <div style={{position:'absolute',top:265,height:1200,width:1080,overflow:'hidden',background:'#9fcec9',
      borderTop:'2px solid #85b8b4',borderBottom:'2px solid #85b8b4'}}>
      {farm ? <>
        <div style={{position:'absolute',left:0,top:-352,width:1080,height:1920,background:'linear-gradient(165deg,#58abc6,#f0f2c4 82%)'}}>
          <Landscape frame={frame-Math.round(beats[20]*fps)} seconds={t-beats[20]}/>
        </div>
        <Label y={957}>Sản lượng · Tải trọng · Chi phí</Label>
      </> : useRig ? <RigPanel t={t} beat={beat}/>
        : beat===14 || beat===16 || beat===18 ? <Circles t={t} wide={beat===18} sameCount={beat===16} showArea={beat===18?rise(t,at(18,2),.5):0}/>
        : beat===15 ? <Cost t={t}/> : <Mechanics t={t} beat={beat}/>}
      {focus(t,at(beat),.16)>.01 && <div style={{position:'absolute',inset:0,border:'2px solid #f1fbeb',pointerEvents:'none',
        opacity:.20*focus(t,at(beat),.16)}}/>}
    </div>
    <div style={{position:'absolute',top:1511,left:71,right:81,height:5,background:'#47707a'}}>
      <div style={{width:`${frame/data.durationInFrames*100}%`,height:5,background:mint}}/>
    </div>
    <div style={{position:'absolute',top:1557,left:71,right:82,fontSize:50,lineHeight:1.24,letterSpacing:-.64,fontWeight:790}}>
      {caption?.words.map((word,i)=><React.Fragment key={i}><span style={{color:t>=word.s&&t<word.e?gold:cream}}>
        {word.text}</span>{' '}</React.Fragment>)}
    </div>
    <Audio src={staticFile('generated/wind-blade-count-v2/adam.wav')}/>
  </AbsoluteFill>;
}

registerRoot(()=> <Composition id="HVL-Wind-Blade-Count-V2" component={Episode} width={1080} height={1920}
  fps={30} durationInFrames={data.durationInFrames}/>);
