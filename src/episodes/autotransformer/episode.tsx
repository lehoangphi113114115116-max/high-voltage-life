import React,{useLayoutEffect,useRef} from 'react';
import {AbsoluteFill,Audio,Composition,registerRoot,staticFile,useCurrentFrame,useVideoConfig} from 'remotion';
import {Cloud,GridTower,Tree} from '../../components/PowerJourneyObjects';
import {ParallaxLayer} from '../../illustration/scene';
import {smoothStep as ease} from '../../illustration/motion';
import {buildModel} from './model';
import {Circuit,ink,teal,paper} from './diagram';
import timeline from './timing.json';
const chapter=[
 ['Máy biến áp','tự ngẫu','Hai mức điện áp'],
 ['Bên trong','cuộn dây','Mô hình nguyên lý một pha'],
 ['Điện áp trên','từng vòng dây','Cảm ứng điện từ'],
 ['Cuộn nào','dùng chung?','Sơ đồ hạ áp một pha'],
 ['Một nửa','số vòng','Ví dụ lý tưởng'],
 ['Công suất','truyền thế nào?','Khi máy mang tải'],
 ['Hai phía','có cách ly?','Liên kết giữa các cấp điện áp'],
 ['Hãy tìm','điểm rẽ','Đọc sơ đồ tự ngẫu']
];
const widths=[1,1,.84,1,1,1,1,1];
function Yard({t}:{t:number}) {
  const drift=15*Math.sin(t*.13);
  return <svg width="1080" height="1040" viewBox="0 0 1080 1040" style={{position:'absolute'}}>
    <defs><linearGradient id="ys" x2="0" y2="1"><stop stopColor="#71bbc1"/><stop offset=".61" stopColor="#cde3c9"/><stop offset="1" stopColor="#ffdda1"/></linearGradient>
    <linearGradient id="ground" x2="0" y2="1"><stop stopColor="#a5c7af"/><stop offset="1" stopColor="#f4e5bc"/></linearGradient></defs>
    <rect width="1080" height="1040" fill="url(#ys)"/>
    <circle cx="835" cy="175" r="114" fill="#ffdda6" opacity=".92"/>
    <Cloud x={-190} y={175} scale={1.05}/><Cloud x={320} y={265} scale={.69}/><Cloud x={805} y={90} scale={.8}/>
    <ParallaxLayer cameraX={drift} depth={.3}><path d="M-100 481 Q40 441 148 450 T345 418 Q490 340 630 427 T910 421 T1180 432 V650 H-100Z" fill="#77aba9"/><path d="M-100 534 Q50 425 220 494 T480 494 Q670 432 803 488 T1190 473 V660 H-100Z" fill="#659f99"/></ParallaxLayer>
    <path d="M0 565 Q340 535 556 556 T1080 545V1040H0Z" fill="url(#ground)"/>
    <ParallaxLayer cameraX={drift} depth={.9}><g transform="translate(0 185) scale(.5)" opacity=".72"><GridTower x={178}/><GridTower x={1910}/></g>
    {[0,1,2].map(i=><path key={i} d={`M-20 ${384+i*17} Q60 ${431+i*17} 89 ${402+i*17} Q510 ${555+i*17} 960 ${402+i*17} Q1082 ${438+i*17} 1140 ${395+i*17}`} fill="none" stroke="#4e7e81" strokeWidth="2.6"/>)}
    {[-60,15,1040,1100].map((x,i)=><g key={x} transform={`translate(${x} ${(i%2)*20+24}) scale(.6)`}><Tree x={0} y={910}/></g>)}</ParallaxLayer>
    <path d="M0 668 Q530 601 1080 675 L1080 958 Q463 826 0 949Z" fill="#d0d8c1"/>
    {Array.from({length:16},(_,i)=><path key={i} d={`M${i*125-450} 1040 L${390+i*23} 572`} stroke="#7c9d90" strokeWidth="2" opacity=".31"/>)}
    {[646,674,718,783,882].map(y=><path key={y} d={`M0 ${y} H1080`} stroke="#91ac98" strokeWidth="2" opacity=".35"/>)}
  </svg>
}
function Ground({diagram,t}:{diagram:boolean;t:number}){
  const bg=diagram?'#f3f0dd':'#d6e7de';
  return <svg width="1080" height="1040" style={{position:'absolute'}}>
    <defs><pattern id="dot" width="33" height="33" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.7" fill="#648f87" opacity=".4"/></pattern>
    <radialGradient id="glow"><stop stopColor="#fff4c4" stopOpacity=".77"/><stop offset="1" stopColor="#fff4c4" stopOpacity="0"/></radialGradient></defs>
    <rect width="1080" height="1040" fill={bg}/><rect width="1080" height="1040" fill="url(#dot)" opacity={diagram?.4:.8}/>
    {!diagram && <><ellipse cx="500" cy="456" rx="550" ry="500" fill="url(#glow)"/>{[260,370].map(r=><circle key={r} cx="526" cy="480" r={r} fill="none" stroke="#66948b" opacity=".16" strokeWidth="2" strokeDasharray="12 9" strokeDashoffset={t*1.4}/>)}<path d="M0 765 Q540 661 1080 765 L1080 1040H0Z" fill="#b4d0bf" opacity=".48"/></>}
  </svg>;
}
function Model({t,opened,detail,p,flux,highlight,label}:{t:number;opened:number;detail:number;p:number;flux:boolean;highlight:boolean;label:boolean}){
  const canvas=useRef<HTMLCanvasElement>(null);
  const pointer=useRef<SVGGElement>(null);
  const api=useRef<ReturnType<typeof buildModel>|null>(null);
  useLayoutEffect(()=>{api.current=buildModel(canvas.current!);return ()=>api.current?.dispose();},[]);
  useLayoutEffect(()=>{
    const coords=api.current?.draw(t,opened,detail,p,flux,highlight);
    if(!coords || !pointer.current)return;
    const [x,y]=coords[1];
    pointer.current.setAttribute('transform',`translate(${x*1080} ${y*1094-65})`);
  },[t,opened,detail,p,flux,highlight]);
  return <>
    <svg width="1080" height="1040" style={{position:'absolute'}}><defs><radialGradient id="shadow"><stop stopColor="#244952" stopOpacity=".37"/><stop offset="1" stopColor="#244952" stopOpacity="0"/></radialGradient></defs><ellipse cx="550" cy={opened>.5?831:846} rx="435" ry="92" fill="url(#shadow)"/></svg>
    <canvas ref={canvas} style={{position:'absolute',top:-65,left:0,width:1080,height:1094}}/>
    <svg width="1080" height="1040" style={{position:'absolute'}}><g ref={pointer} opacity={label?1:0}>
      <circle r={17+2*Math.sin(t*4)} fill="#ffd36a" fillOpacity=".35" stroke="#8f531e" strokeWidth="3"/><circle r="6" fill="#ffcc62"/>
      <path d="M15 -8 l50 -55 h96" stroke={ink} fill="none" strokeWidth="3"/>
      <rect x="61" y="-106" width="165" height="48" rx="9" fill={ink}/><text x="143" y="-73" textAnchor="middle" fontFamily="Open Sans, sans-serif" fontSize="26" fontWeight="700" fill={paper}>Điểm rẽ</text>
    </g></svg>
  </>;
}
const Frame=()=>{
  const f=useCurrentFrame(),{fps}=useVideoConfig(),t=f/fps;
  const ix=Math.max(0,timeline.cuts.findLastIndex(x=>t>=x));
  const idx=Math.min(ix,7), local=t-timeline.cuts[idx],dur=(timeline.cuts[idx+1]??90)-timeline.cuts[idx],p=Math.max(0,Math.min(1,local/dur));
  const revealAt=timeline.reveal, station=idx===6&&t<revealAt;
  const diagram=idx===3||idx===4||idx===5||(idx===6&&!station);
  const outdoor=idx===0||station;
  const opening=idx===1?ease(local/2.0):idx===0||station?0:1;
  const detail=idx===0||station?.1+ease(p)*.14:idx===1?.36+.58*ease(local/3):idx===2?.91:.85;
  const group=timeline.captions.find(c=>t>=c.start&&t<c.end);
  const transition=idx===0?1:ease(local/.35);
  const header=chapter[idx];
  return <AbsoluteFill style={{background:paper,fontFamily:'Open Sans, Arial, sans-serif',color:ink}}>
    <div style={{position:'absolute',top:80,left:74,right:74,height:56,display:'flex',alignItems:'center',gap:16,borderBottom:'2px solid #8ca6a0',paddingBottom:17}}>
      <svg width="38" height="40" viewBox="0 0 40 45"><path d="M23 0L3 26h14l-2 18 23-29H23Z" fill="#d66b42"/></svg><span style={{fontSize:27,fontWeight:800,letterSpacing:3}}>HIGH VOLTAGE LIFE</span>
    </div>
    <div style={{position:'absolute',left:75,top:178,opacity:.55+.45*transition,transform:`translateY(${(1-transition)*12}px)`}}>
      <div style={{color:teal,fontSize:30,fontWeight:700,marginBottom:16}}>{header[2]}</div>
      <div style={{fontSize:98*widths[idx],fontWeight:800,lineHeight:1.06,letterSpacing:-4.5}}>{header[0]}<br/>{header[1]}</div>
    </div>
    <div style={{position:'absolute',top:482,width:1080,height:1040,overflow:'hidden',background:'#e1e9d7'}}>
      {outdoor?<Yard t={t}/>:<Ground diagram={diagram} t={t}/>}
      {diagram?<svg width="1080" height="1040" style={{position:'absolute',transform:`translateY(${(1-transition)*10}px)`}}><Circuit focus={idx} time={t} progress={p} local={idx===6?t-revealAt:local}/></svg>:
      <Model t={t} opened={opening} detail={detail} p={p} flux={idx===2} highlight={idx===7} label={(idx===1&&p>.46)||idx===7}/>}
      <div style={{position:'absolute',bottom:30,left:69,display:'flex',alignItems:'center',color:ink,background:'rgba(255,251,232,.88)',padding:'10px 17px',borderRadius:10,fontSize:23,fontWeight:700}}>
        {diagram?(idx===4?'Điện áp hiệu dụng · mô hình lý tưởng':'Sơ đồ nguyên lý · một pha'):outdoor?'Minh họa thiết bị trong trạm':'Mặt cắt nguyên lý · một pha'}
      </div>
    </div>
    <div style={{position:'absolute',top:1522,bottom:0,left:0,right:0,background:ink,color:paper,padding:'50px 77px'}}>
      <div style={{height:4,display:'flex',gap:9,marginBottom:40}}>{chapter.map((_,i)=><div key={i} style={{position:'relative',flex:1,background:'#47636a'}}><i style={{display:'block',background:'#eabf77',height:4,width:`${i<idx?100:i===idx?p*100:0}%`}}/></div>)}</div>
      {group&&<div style={{fontSize:48,fontWeight:700,lineHeight:1.4,letterSpacing:-.55}}>
        {group.words.map((w,i)=><React.Fragment key={i}><span style={{color:t>=w.s&&t<w.e?'#ffd27c':paper}}>{w.text}</span>{' '}</React.Fragment>)}
      </div>}
    </div>
    <Audio src={staticFile('generated/autotransformer/adam.wav')}/>
  </AbsoluteFill>;
};
registerRoot(()=> <Composition id="HVL-Autotransformer" component={Frame} durationInFrames={2700} width={1080} height={1920} fps={30}/>);
