import React from 'react';
import {AbsoluteFill,Audio,Composition,registerRoot,staticFile,useCurrentFrame,useVideoConfig} from 'remotion';
import {smoothStep} from '../../illustration/motion';
import {Hills,Landscape} from './landscape';
import {Insulator} from './insulator';
import {Protection} from './protection';
import timeline from './timing.json';

const titles=[
  ['Sét đánh trúng','đường dây 500 kV?'],
  ['Dây chống sét','dẫn xung xuống đất'],
  ['Phóng điện ngược','qua chuỗi sứ'],
  ['Sét đánh thẳng','vào dây pha'],
  ['Rơ le phát lệnh','máy cắt mở'],
  ['Tự đóng lại','sau khoảng chờ'],
  ['Sự cố còn','thì cắt lại'],
  ['Hai lớp bảo vệ','trên đường dây'],
];
const ink='#112b39';
const reveal=(time:number,at:number,span=.45)=>smoothStep((time-at)/span);
function Recap({time}:{time:number}) {
  return <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{position:'absolute'}}>
    {[
      {y:1004,at:timeline.marks.layer1,color:'#8ee7d8',title:'Dây chống sét + nối đất',sub:'Giảm nguy cơ phóng điện',icon:'M47 -25v41m-23 0h46m-38 11h30m-20 11h10'},
      {y:1165,at:timeline.marks.layer2,color:'#ffc786',title:'Rơ le + máy cắt',sub:'Cô lập khi xảy ra chạm đất',icon:'M16 3h16m34 0h15M32 3l34 -28'}
    ].map(v=>{
      const p=reveal(time,v.at,.57);
      return <g key={v.y} transform={`translate(67 ${v.y+(1-p)*28})`} opacity={p}>
        <rect width="913" height="130" rx="22" fill="#122e3b" fillOpacity=".96" stroke={v.color} strokeOpacity=".58" strokeWidth="3"/>
        <g transform="translate(16 61)" stroke={v.color} fill="none" strokeWidth="6" strokeLinecap="round"><path d={v.icon}/></g>
        <text x="140" y="57" fill={v.color} fontSize="39" fontWeight="800">{v.title}</text>
        <text x="141" y="102" fill="#e6f0e9" fontSize="28" fontWeight="600">{v.sub}</text>
      </g>;
    })}
  </svg>;
}
const Video=()=>{
  const f=useCurrentFrame(), {fps}=useVideoConfig(), time=f/fps;
  const {cuts,marks}=timeline;
  const index=Math.max(0,cuts.findLastIndex(x=>x<=time));
  const local=time-cuts[index];
  const tr=reveal(local,0,.47);
  const piece=timeline.captions.find(c=>c.start<=time&&time<c.end);
  const closeup=index===2||(index===3&&time>=marks.phaseArc);
  const phaseDirect=index===3;
  const visualArc=phaseDirect?reveal(time,marks.phaseArc,.5):reveal(time,marks.backArc,.35);
  const labelsAt=phaseDirect?marks.phaseArc:marks.upper;
  const cutAt=phaseDirect?marks.phaseArc:cuts[index];
  const markTime=index===2?marks.hitOpen:index===3?marks.hitPhase:0;
  const landscape=[0,1,3,7].includes(index)&&!closeup;
  const color=index===6?'#ffd0a2':'#e5f7f0';
  return <AbsoluteFill style={{background:ink,fontFamily:'Open Sans, Arial, sans-serif',overflow:'hidden'}}>
    {closeup&&<>
      <svg width="1080" height="1920" style={{position:'absolute'}}>
        <Hills time={markTime+local}/>
        <rect width="1080" height="1510" fill="#0d2132" opacity=".52"/>
        <circle cx="525" cy="884" r="390" stroke="#8ed8cf" strokeWidth="2" opacity=".22" fill="none"/>
        <circle cx="525" cy="884" r="349" stroke="#8ed8cf" strokeWidth="2" strokeDasharray="10 13" strokeDashoffset={time*14} opacity=".16" fill="none"/>
      </svg>
      <Insulator time={time} local={time-cutAt} arc={visualArc*(.82+.15*Math.sin(time*14))}
        upperLabel={time>=labelsAt} lowerLabel={time>=(phaseDirect?marks.phaseArc:marks.lower)} reverse={!phaseDirect}/>
      {index===2&&time>=marks.voltage&&time<marks.backArc&&<div style={{position:'absolute',left:76,top:1257,color:'#b4f4e5',fontSize:31,fontWeight:700}}>Điện thế cột tăng nhanh</div>}
      <div style={{position:'absolute',left:76,top:1310,color:'#e0eee8',background:'#173746',padding:'10px 19px',borderRadius:12,fontSize:26,fontWeight:700}}>Mô hình nguyên lý</div>
    </>}
    {landscape&&<svg width="1080" height="1920" style={{position:'absolute',top:0,left:0}}><Landscape time={time} index={index} marks={marks} local={local}/></svg>}
    {!landscape&&!closeup&&<svg width="1080" height="1920" style={{position:'absolute',top:0,left:0}}><Protection time={time} index={index} marks={marks} local={local}/></svg>}
    {index===7&&<Recap time={time}/>}
    <div style={{position:'absolute',left:0,top:0,width:1080,height:500,background:'linear-gradient(#0c172bed, #0d1e33a8 56%, transparent)'}}/>
    <div style={{position:'absolute',top:74,left:73,right:73,display:'flex',alignItems:'center',gap:15,color:'#e5f4ef',fontWeight:800,letterSpacing:2.5,fontSize:26}}>
      <svg width="33" height="39" viewBox="0 0 40 45"><path d="M23 0L3 26h14l-2 18 23-29H23Z" fill="#fadb8b"/></svg>
      HIGH VOLTAGE LIFE
    </div>
    <div style={{position:'absolute',left:70,top:167,color,fontSize:index===0?82:74,letterSpacing:-2.9,lineHeight:1.08,fontWeight:800,opacity:.6+.4*tr,transform:`translateY(${(1-tr)*10}px)`,textShadow:'0 7px 25px #051529'}}>
      {titles[index][0]}<br/>{titles[index][1]}
    </div>
    <div style={{position:'absolute',height:543,top:1377,left:0,right:0,background:'linear-gradient(transparent, rgba(9,25,37,.96) 34%, #091925 95%)'}}/>
    <div style={{position:'absolute',top:1503,left:75,right:75,display:'flex',gap:9}}>
      {cuts.map((c,i)=><div key={i} style={{flex:1,height:4,background:'#4b676f'}}><div style={{height:'100%',background:'#f9c886',width:`${Math.max(0,Math.min(100,(time-c)*100/((cuts[i+1]??90)-c)))}%`}}/></div>)}
    </div>
    <div style={{position:'absolute',left:75,right:95,top:1560,color:'#f1f8f2',fontSize:52,fontWeight:800,lineHeight:1.24,letterSpacing:-.55}}>
      {piece?.words.map((w,i)=><React.Fragment key={i}><span style={{color:time>=w.s&&time<w.e?'#ffce81':undefined}}>{w.text}</span>{' '}</React.Fragment>)}
    </div>
    <Audio src={staticFile('generated/lightning-500kv/adam.wav')}/>
  </AbsoluteFill>;
};
registerRoot(()=> <Composition id="HVL-Lightning-500kV" component={Video} durationInFrames={2700} width={1080} height={1920} fps={30}/>);
