import React from 'react';
import {AbsoluteFill, Audio, Composition, Interactive, registerRoot, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {smoothStep} from '../../illustration';
import {Gauges, HeatComparison, HeatPrinciple, RouteLegend, TransformerShot, amber, cream, ink} from './details';
import {PowerLandscape} from './landscape';
import timeline from './timing.json';

const {beats, cues} = timeline;
const easing = (t: number, begin: number, length: number) => smoothStep((t-begin)/length);
const mix = (left: number, right: number, amount: number) => left + (right-left)*amount;

function LocalVoltage({when}: {when: number}) {
  return <svg width="1080" height="290" style={{position:'absolute',top:78,opacity:when}}>
    <rect x="71" y="10" width="938" height="256" rx="24" fill={ink} fillOpacity=".94"/>
    <text x="111" y="77" fill={cream} fontSize="33" fontWeight="750">Điện áp truyền tải</text>
    <rect x="113" y="106" width="799" height="16" rx="8" fill="#6dc9d1"/>
    <text x="111" y="183" fill={cream} fontSize="33" fontWeight="750">Điện áp dùng trong nhà</text>
    <rect x="113" y="210" width="168" height="16" rx="8" fill={amber}/>
  </svg>;
}

function NetworkStage({t, chapter}: {t: number; chapter: number}) {
  const mapStart = t < beats[1];
  const rising = easing(t, cues.riseCurrent, 1.42);
  const cityLoad = mapStart ? .15 + .84*easing(t,cues.hookLoad,.68) : .12 + .85*rising;
  const hasSource = mapStart ? 1 : easing(t, beats[1]+.25, cues.startFlow-beats[1]);
  const fromSource = easing(t, cues.stepUp, 1.75);
  const heat = mapStart ? .84*easing(t,cues.hookHeat,.58) : (.12+.74*rising)*(1-.67*fromSource);
  const slowdown = easing(t, cues.lessCurrent, .9);
  const final = t >= beats[13];
  const showDistrict = easing(t, cues.regional, .85);
  const on = easing(t, cues.lights, .9);
  const neighborhood = easing(t, beats[10], 4.7);
  const pullBack = easing(t, beats[13], cues.lights-beats[13]+.9);
  const exploreStart = easing(t, beats[6], 4);
  const watch = !mapStart && t < beats[4] ? easing(t, beats[2], 8.6)*(1-.65*easing(t, beats[3]+3, 3)) : 0;
  const setupFocus = mapStart ? .24 + .5*easing(t, .1, 1.8) : watch;
  let zoom = 1 + .21*setupFocus;
  let focusX = 540 + 44*setupFocus;
  let focusY = 620 + 79*setupFocus;
  if (chapter === 3) {
    zoom = 1 + (t < beats[7] ? .42*exploreStart : .21*(1-easing(t, beats[8], 5)));
    focusX = mix(540, 373, t < beats[7] ? exploreStart : 1-easing(t, beats[8], 4));
    focusY = mix(620, 482, t < beats[7] ? exploreStart : 1-easing(t, beats[8], 4));
  } else if (chapter === 4 || chapter === 5) {
    const zoomTown = neighborhood*(1-pullBack);
    zoom = 1 + .42*zoomTown;
    focusX = 540 + 166*zoomTown;
    focusY = 620 + 200*zoomTown;
  }
  const homes = (t < beats[7] && (mapStart || t >= cues.startFlow)) || (showDistrict > 0 && on > .03);
  return <>
    <PowerLandscape time={t} growth={hasSource} load={final ? on : cityLoad} heat={heat} stepUp={fromSource}
      district={showDistrict} localSet={easing(t,cues.neighborhood,.62)} homes={homes}
      feederOn={t >= cues.regional+.25} localOn={t >= cues.neighborhood+.42}
      zoom={zoom} focusX={focusX} focusY={focusY}/>
    {((chapter === 1 && t >= beats[2]+.4) || (chapter === 3 && t >= beats[8])) && <Gauges voltage={.38+.43*fromSource}
      current={chapter === 1 ? .26+.55*rising : .80-.49*slowdown} showPower={chapter === 3} after={chapter === 3}/>}
    {chapter === 4 && t < beats[12] && <LocalVoltage when={easing(t,cues.tooHigh,.45)}/>}
    {((chapter === 4 && t >= cues.regional) || chapter === 5) && <RouteLegend final={t >= cues.reveal}/>}
  </>;
}

const chapters = [0, beats[1], beats[4], beats[6], beats[10], beats[13]];
const titles = ['Dây bắt đầu nóng','Tải tăng, dòng tăng','Nhiệt từ đâu ra?','Nâng điện áp','Hạ điện áp','Tới nơi sử dụng'];
function Episode() {
  const f = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const t = f / fps;
  const chapter = chapters.reduce((last, start, i)=>t>=start ? i : last,0);
  const intro = chapter === 0;
  const heat = chapter === 2;
  const transformer = t >= beats[7] && t < beats[8];
  const comparison = t >= beats[9] && t < beats[10];
  const title = chapter === 3 && t < cues.stepUp ? 'Giảm dòng thế nào?' :
    chapter === 4 && t < cues.regional ? 'Điện tới thành phố' : titles[chapter];
  const subtitle = timeline.captions.find(group=>group.start<=t && t<group.end);
  return <AbsoluteFill style={{background:'linear-gradient(170deg,#183e44,#102a33 65%,#112631)',color:cream,fontFamily:'Open Sans, Arial, sans-serif'}}>
    <div style={{position:'absolute',top:73,left:71,right:71,display:'flex',justifyContent:'space-between',alignItems:'center'}}>
      <div style={{display:'flex',gap:15,alignItems:'center',fontSize:30,fontWeight:800,letterSpacing:2.65}}>
        <svg width="35" height="42" viewBox="0 0 40 45" aria-hidden><path d="M23 0L3 26h14l-2 18 23-29H23Z" fill={amber}/></svg>
        HIGH VOLTAGE LIFE
      </div>
      <div style={{fontSize:23,fontWeight:750,color:'#bed8cc'}}>LƯỚI ĐIỆN</div>
    </div>
    <Interactive.Div name="Tiêu đề cảnh" style={{position:'absolute',top:165,left:71,right:55,fontSize:intro ? 83 : 76,fontWeight:800,letterSpacing:-3.35,lineHeight:1.05}}>
      {title}
    </Interactive.Div>
    <Interactive.Div name="Hoạt cảnh" style={{position:'absolute',top:294,left:0,width:1080,height:1220,overflow:'hidden',borderTop:'2px solid #7eb2ab',borderBottom:'2px solid #7eb2ab'}}>
      {heat ? <HeatPrinciple time={t} heating={easing(t,cues.loss,.65)}
          score={easing(t,cues.twice,1.8)*.32+easing(t,cues.fourfold,.65)*.68}
          equation={t >= beats[5]+.3 && t < beats[5]+5.05} showRatio={t >= cues.twice}/>
        : transformer ? <TransformerShot time={t} progress={easing(t,beats[7],beats[8]-beats[7])}
          reveal={easing(t,cues.stepUp-.62,1.05)}/>
        : comparison ? <HeatComparison time={t} progress={easing(t,beats[9],cues.compare-beats[9])}/>
        : <NetworkStage t={t} chapter={chapter}/>}
    </Interactive.Div>
    <div style={{position:'absolute',top:1549,left:72,right:72,display:'flex',gap:10}}>
      {chapters.map((start,i)=><div key={start} style={{height:5,flex:((chapters[i+1]??90)-start),background:'#46646a'}}>
        <div style={{background:amber,height:5,width:`${100*Math.max(0,Math.min(1,(t-start)/((chapters[i+1]??90)-start)))}%`}}/>
      </div>)}
    </div>
    <div style={{position:'absolute',top:1591,left:72,right:97,minHeight:143,fontSize:52,lineHeight:1.27,letterSpacing:-.7,fontWeight:800}}>
      {subtitle?.words.map((word,i)=><React.Fragment key={i}><span style={{color:word.s<=t && t<word.e ? amber : cream}}>
        {word.text}</span>{' '}</React.Fragment>)}
    </div>
    <Audio src={staticFile('generated/transmission-heat/adam.wav')} endAt={durationInFrames}/>
  </AbsoluteFill>;
}

registerRoot(() => <Composition id="HVL-Transmission-Heat" component={Episode} durationInFrames={2700} width={1080} height={1920} fps={30}/>);
