import React from 'react';
import {AbsoluteFill, Audio, Composition, registerRoot, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {loopPhase, smoothStep} from '../../illustration/motion';
import {Background,Bolt,Swimmer,WaterVolume,amber,white} from '../sea-lightning/ocean';
import {Effects,Potential} from '../sea-lightning/explanation';
import {Route,Wait} from '../sea-lightning/safety';
import timeline from './timing.json';

const titles=[
  ['Sét đánh xuống biển','Bạn đang ở dưới nước?'],
  ['Dòng điện lan','qua nước biển'],
  ['Vì sao có thể','bị điện giật?'],
  ['Từ điện giật','đến đuối nước'],
  ['Ra khỏi nước','và tìm chỗ trú'],
  ['Khi nào','có thể quay lại?'],
];

function SceneArtwork({index,t}:{index:number;t:number}){
  const {cuts,marks}=timeline;
  const local=t-cuts[index];
  const age=t-marks.hit;
  const flash=age>=0&&age<.7?Math.exp(-3.1*age):0;
  const wave=loopPhase(t,3.2);
  const camera=1+.035*smoothStep(local/6)+.025*smoothStep((local-8)/5);
  const pictureTransform=index===0 || index===4
    ? `translate(540 940) scale(${camera}) translate(-540 -940)` : undefined;
  return <g transform={pictureTransform}>
    <Background t={t} shore={index>=4}/>
    {index===0&&<>
      <ellipse cx="778" cy="769" rx={111+flash*70} ry="28" fill="#e9d2ff" opacity={flash*.42}/>
      <g transform={`translate(540 919) scale(${1+.13*smoothStep(local/6)}) translate(-540 -919)`}>
        <Swimmer x={281+104*smoothStep(local/6.5)} y={969-20*smoothStep(local/6.5)} scale={1.18} t={t}/>
      </g>
      {flash>0&&<Bolt x={777} y={758} opacity={flash}/>}
      <path d={`M-47 ${1240+40*wave} Q165 ${1100+45*wave} 373 ${1237+40*wave} T1149 ${1243+35*wave} V1512 H-47Z`}
        fill="#0e485f" opacity={.32*Math.sin(Math.PI*wave)}/>
    </>}
    {index===1&&<WaterVolume t={t} local={local}/>}
    {index===2&&<Potential t={t} local={local} labelsAt={marks.labels-cuts[2]} currentAt={marks.current-cuts[2]}/>}
    {index===3&&<Effects t={t} local={local} heartAt={marks.heart-cuts[3]} helpAt={marks.help-cuts[3]}/>}
    {index===4&&<Route local={local} carAt={marks.car-cuts[4]}/>}
    {index===5&&<>
      <rect width="1080" height="1920" fill="#102842" opacity=".67"/>
      <Wait local={local} clockAt={marks.clock-cuts[5]} resetAt={82.89-cuts[5]}/>
    </>}
  </g>;
}

function SeaLightning(){
  const frame=useCurrentFrame();
  const {fps}=useVideoConfig();
  const t=frame/fps;
  const {cuts}=timeline;
  const index=cuts.reduce((i,start,j)=>t>=start?j:i,0);
  const reveal=index===0?1:smoothStep((t-cuts[index])/.45);
  const caption=timeline.captions.find(c=>c.start<=t&&t<c.end);
  return <AbsoluteFill style={{background:'#0e243b',fontFamily:'Open Sans, Arial, sans-serif',overflow:'hidden'}}>
    <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{position:'absolute',top:0,left:0}}>
      {index>0&&reveal<1&&<SceneArtwork index={index-1} t={t}/>}
      <g opacity={reveal}><SceneArtwork index={index} t={t}/></g>
    </svg>
    <div style={{position:'absolute',inset:'0 0 auto',height:467,background:'linear-gradient(#0c182de3,#0d1b32ad 55%,transparent)'}}/>
    <div style={{position:'absolute',left:73,top:75,display:'flex',alignItems:'center',gap:14,color:white,fontSize:26,fontWeight:800,letterSpacing:2.7}}>
      <svg width="34" height="40" viewBox="0 0 40 45"><path d="M23 0L3 26h14l-2 18 23-29H23Z" fill={amber}/></svg>
      HIGH VOLTAGE LIFE
    </div>
    <div style={{position:'absolute',left:71,top:163,color:white,fontWeight:850,fontSize:index===0?72:77,lineHeight:1.13,
      letterSpacing:-2.3,textShadow:'0 6px 27px #10162b',opacity:index===0?1:.73+.27*reveal}}>
      {titles[index][0]}<br/>{titles[index][1]}
    </div>
    <div style={{position:'absolute',inset:'1380px 0 0',background:'linear-gradient(transparent,#0a1f33 30%,#081a2a)'}}/>
    <div style={{position:'absolute',left:74,right:74,top:1507,display:'flex',gap:9}}>
      {cuts.map((start,i)=><div key={i} style={{flex:1,height:4,background:'#456b81'}}><div style={{height:'100%',background:amber,width:`${Math.max(0,Math.min(100,(t-start)*100/((cuts[i+1]??90)-start)))}%`}}/></div>)}
    </div>
    <div style={{position:'absolute',left:74,right:93,top:1560,fontSize:49,fontWeight:800,lineHeight:1.26,letterSpacing:-.4,color:white}}>
      {caption?.words.map((word,i)=><React.Fragment key={i}><span style={{color:t>=word.s&&t<word.e?amber:undefined}}>{word.text}</span>{' '}</React.Fragment>)}
    </div>
    <Audio src={staticFile('generated/sea-lightning-adam-b/adam.wav')}/>
  </AbsoluteFill>;
}

registerRoot(()=> <Composition id="HVL-Sea-Lightning-Adam-B" component={SeaLightning} durationInFrames={2700} fps={30} width={1080} height={1920}/>);
