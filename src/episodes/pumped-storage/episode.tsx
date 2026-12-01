import type {ReactNode} from 'react';
import {AbsoluteFill, Audio, Composition, registerRoot, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ClosingCta} from '../../compositions/ClosingCta';
import {smoothStep} from '../../illustration';
import {anchors, HydroModel, screenPosition, stageCamera, stageHeight, stageWidth, type ModelState} from './hydro-model';
import {Atmosphere, GridGraph, HeadGuide, LossGraphic} from './diagrams';
import timing from './timing.json';

const cream = '#f8f4e0';
const mint = '#97dbc2';
const navy = '#133635';
const amber = '#ffcb7a';
const themeFont = 'DejaVu Sans, Arial, sans-serif';
const {beats} = timing;
const cue = (i:number,j=0) => beats[i].cues[j]??beats[i].start;
const rise = (t:number,s:number,d=.58) => smoothStep((t-s)/d);
const band = (t:number,a:number,b:number,d=.65) => rise(t,a,d)*(1-rise(t,b,d));
const stageTop = 334;

const stages = [
  {from:0, title:'Nước chạy ngược lên núi'},
  {from:2, title:'Cất năng lượng trên cao'},
  {from:6, title:'Từ trưa sang tối'},
  {from:11,title:'Hao hụt nhưng vẫn có ích'},
  {from:15,title:'Thế sao không dùng pin?'},
  {from:19,title:'Thủy điện tích năng'},
];

function storyState(t:number):ModelState {
  const evening = rise(t,cue(8),2.1);
  const cutaway = band(t,cue(2,1)-.10,beats[6].start-.55,1.05);
  const initialHold = band(t,cue(5)-.56,cue(5),.22);
  const laterHold = band(t,cue(8)+.26,cue(9)-.31,.38);
  const secondDay = t >= beats[6].start && t < cue(9);
  let mode: ModelState['mode'] = t < cue(5) || secondDay ? 'pump' : 'generate';
  if (initialHold > .14 || laterHold > .20 || (t >= beats[6].start && t < cue(7,1))) mode = 'hold';
  if (t >= beats[19].start && t < cue(19,1)) mode = 'pump';
  const charge = .27+.66*rise(t,0,13.4)-.58*rise(t,cue(5),4.0)
    +.57*rise(t,cue(7,1),3.0)-.62*rise(t,cue(9),8.0)
    +.55*rise(t,cue(17),1.85)-.43*rise(t,cue(18),3.15);
  const zoomToUpper = band(t,.12,cue(2,1)-.8,1.3)*(.70+.28*rise(t,cue(0,1),.96))
    + band(t,cue(4)-.15,cue(5)-.55,.80)*.37
    + band(t,cue(17),beats[19].start-.55,1.2)*.33;
  return {time:t,mode,close:cutaway,focusUpper:zoomToUpper,night:evening*(1-band(t,beats[15].start-.3,beats[19].start-.45,.82)*.72),
    viewSwing:.13*Math.sin(t*.42)+.21*band(t,cue(7),cue(10,1),2)-.23*band(t,cue(15),cue(18,1),2)
      -.22*rise(t,cue(20),4.7),
    battery:band(t,cue(15)-.32,beats[19].start-.68,.81),
    batteryFlow:t>=cue(15,1)&&t<cue(16,1)-.35 ? -1 : t>=cue(16,1)&&t<cue(17) ? 1 : 0,
    waterCapacity:band(t,cue(17),beats[19].start-.30,.59),
    charge, highlight:.55+.45*Math.sin(t*2.8)};
}

function Brand() {
  return <div style={{position:'absolute',top:88,left:58,color:cream,display:'flex',alignItems:'center',gap:12,
    fontSize:23,fontWeight:800,letterSpacing:2.9}}>
    <svg width="28" height="31" viewBox="0 0 32 35" aria-hidden="true">
      <path d="M17 1 2 20h12l-2 14 17-22H18l2-11Z" fill={amber}/>
    </svg>
    HIGH VOLTAGE LIFE
  </div>;
}

const labelWidth = (value:string)=>Math.max(93, value.length*13+28);
function Callout({value,coordinate,left,top,color=cream,opacity=1}: {
  value:string;coordinate:{x:number;y:number};left:number;top:number;color?:string;opacity?:number;
}) {
  const width=labelWidth(value);
  const x=coordinate.x>left+width/2?left+width:left;
  const y=top+23;
  return <svg width={stageWidth} height={stageHeight} style={{position:'absolute',inset:0,opacity,pointerEvents:'none'}}>
    <path d={`M${coordinate.x} ${coordinate.y}L${(coordinate.x+x)/2} ${y}H${x}`} fill="none" stroke={color} strokeWidth="2"/>
    <circle cx={coordinate.x} cy={coordinate.y} r="5.5" fill={color} stroke={navy} strokeWidth="1.6"/>
    <rect x={left} y={top} width={width} height="46" rx="14" fill="#143e42" opacity=".96"/>
    <text x={left+14} y={top+30} fill={color} fontSize="22" fontWeight="780">{value}</text>
  </svg>;
}

function StageTag({children,color=cream,side='left'}:{children:ReactNode;color?:string;side?:'left'|'right'}) {
  return <span style={{position:'absolute',[side]:30,top:29,display:'flex',alignItems:'center',gap:9,
    background:'#1d494a',color,boxShadow:'0 3px 16px #152e3a42',borderRadius:16,padding:'10px 14px',
    fontSize:21,fontWeight:750}}>
    {children}
  </span>;
}

function HydroStage({t,beat}: {t:number;beat:number}) {
  const state=storyState(t);
  const view=stageCamera(state);
  const a=(name:keyof typeof anchors)=>screenPosition(view,anchors[name]);
  const high=a('upper');
  const low=a('lower');
  const mechanical=state.close>.38;
  const comparison=beat>=15&&beat<19;
  const loss=band(t,beats[11].start-.07,beats[15].start-.05,.40);
  const grid=beat>=7&&beat<11;
  const chargeReady=rise(t,cue(4,1),.55);
  const header=state.mode==='pump'?'Đang bơm':state.mode==='generate'?'Đang phát':'Hồ đang tích nước';
  return <div style={{position:'absolute',inset:0,overflow:'hidden',borderRadius:34,
    background:'#75a6ad',boxShadow:'inset 0 0 0 1px #b1ccc37a, 0 19px 48px #02282b65'}}>
    <Atmosphere time={t} night={state.night}/>
    <HydroModel state={state} view={view}/>
    {loss<.95 && <>
      <StageTag color={state.mode==='pump'?'#a7eeff':mint}>
        <span style={{color:amber,opacity:.70+.30*Math.sin(t*3.3)**2}}>●</span>{header}
      </StageTag>
      {mechanical && <StageTag side="right">Mặt cắt nguyên lý</StageTag>}
      {!mechanical && <>
        <Callout value="Hồ trên" coordinate={high} left={Math.max(30,high.x-89)} top={high.y-84} color="#bef2ee"/>
        <Callout value="Hồ dưới" coordinate={low} left={Math.min(stageWidth-147, low.x+40)} top={low.y-83} color="#bef2ee"/>
        {!comparison && !grid && beat<19 && <Callout value="Tổ máy" coordinate={a('plant')} left={386} top={690}/>}
      </>}
      {mechanical && <>
        <Callout value={state.mode==='generate'?'Máy phát':'Động cơ'} coordinate={a('motor')} left={92} top={332} color={amber}
          opacity={rise(t,cue(3)-.56,.58)}/>
        <Callout value="Trục quay" coordinate={a('axle')} left={650} top={399} color={cream}
          opacity={rise(t,cue(3),.56)}/>
        <Callout value={state.mode==='generate'?'Tua-bin':'Bơm'} coordinate={a('runner')} left={630} top={667} color="#acf0f0"
          opacity={rise(t,cue(3)-.15,.56)}/>
        {beat<5 && <div style={{position:'absolute',left:55,bottom:73,background:navy,borderRadius:16,
          padding:'13px 20px',fontSize:26,fontWeight:750,opacity:chargeReady,color:'#d6f1d2'}}>
          Thế năng của nước ở hồ trên
        </div>}
      </>}
      {grid && <GridGraph time={t} night={state.night} producing={rise(t,cue(9,1),.58)}
        cue={rise(t,cue(7),.52)}/>}
      {comparison && <>
        <Callout value="Pin lưu trữ" coordinate={a('battery')} left={574} top={789} color={amber} opacity={state.battery}/>
        <HeadGuide y1={high.y+12} y2={low.y+6} x={380} time={t-cue(17,1)}
          show={rise(t,cue(17,1),.36)}/>
        <div style={{position:'absolute',left:52,bottom:31,display:'flex',gap:11,
          color:cream,fontSize:22,fontWeight:750,opacity:rise(t,cue(17),.6)}}>
          {['Lượng nước hữu ích','Chênh cao'].map(label=><span key={label} style={{
            padding:'10px 15px',borderRadius:14,background:'#143e42'}}>{label}</span>)}
        </div>
      </>}
    </>}
    {loss>.001 && <LossGraphic time={t} reveal={rise(t,cue(12,1),.52)} travel={rise(t,cue(14,1),1.28)}
      emphasis={band(t,cue(13),cue(14),.56)} opacity={loss}/>}
  </div>;
}

function Captions({t}: {t:number}) {
  const caption=timing.captions.find(group=>group.start<=t&&t<group.end);
  return <div style={{position:'absolute',left:70,right:90,top:1534,fontSize:53,lineHeight:1.24,
    letterSpacing:-.95,fontWeight:750,textShadow:'0 5px 15px #07282a94'}}>
    {caption?.words.map((word,i)=><span key={i} style={{color:t>=word.start&&t<word.end?amber:cream}}>
      {word.text}{' '}
    </span>)}
  </div>;
}

export function PumpedStorageEpisode() {
  const frame=useCurrentFrame();
  const {fps}=useVideoConfig();
  const t=frame/fps;
  const beat=beats.reduce((n,b,i)=>t>=b.start?i:n,0);
  const chapter=stages.reduce((n,s,i)=>beat>=s.from?i:n,0);
  const show=rise(t,beats[stages[chapter].from].start,.32);
  return <AbsoluteFill style={{color:cream,fontFamily:themeFont,background:'linear-gradient(148deg, #1d564f, #123632 47%, #132f39 95%)'}}>
    <Brand/>
    <div style={{position:'absolute',left:58,right:66,top:175,fontSize:57,lineHeight:1.12,fontWeight:850,
      letterSpacing:-1.8,transform:`translateY(${(1-show)*9}px)`,opacity:.74+.26*show}}>
      {stages[chapter].title}
    </div>
    <div style={{position:'absolute',left:52,top:stageTop,width:stageWidth,height:stageHeight}}>
      <HydroStage t={t} beat={beat}/>
    </div>
    <div style={{position:'absolute',top:1490,left:68,right:73,height:4,background:'#779b949e',borderRadius:4}}>
      <div style={{height:4,width:`${frame/timing.durationInFrames*100}%`,background:mint,borderRadius:4}}/>
    </div>
    <ClosingCta timing={timing.cta}/>
    <Captions t={t}/>
    <Audio src={staticFile(timing.audioAsset)}/>
  </AbsoluteFill>;
}

registerRoot(()=> <Composition id="HVL-Pumped-Storage" component={PumpedStorageEpisode} width={1080} height={1920}
  fps={30} durationInFrames={timing.durationInFrames}/>);
