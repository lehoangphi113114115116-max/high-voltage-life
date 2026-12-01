import React from 'react';
import {AbsoluteFill, Audio, Composition, registerRoot, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {smoothStep} from '../../illustration';
import {Gauges, HeatComparison, HeatPrinciple, RouteLegend, TransformerShot, amber, cream, ink} from '../transmission-heat/details';
import {PowerLandscape} from '../transmission-heat/landscape';
import {NetworkHook} from './hook';
import timeline from './timing.json';

const {marks, beats} = timeline;
const ramp = (t: number, start: number, seconds = .58) => smoothStep((t-start)/seconds);
const pulse = (t: number, start: number, hold = .55) => ramp(t,start,.23)*(1-ramp(t,start+hold,.53));

function CueRing({x,y,width,height,color,strength}: {
  x:number; y:number; width:number; height:number; color:string; strength:number;
}) {
  return <rect x={x} y={y} width={width} height={height} rx="21" fill="none" stroke={color}
    strokeWidth={4+strength*3} opacity={strength}/>;
}

function Highlight({children}: {children:React.ReactNode}) {
  return <svg width="1080" height="1220" style={{position:'absolute',inset:0,pointerEvents:'none'}}>{children}</svg>;
}

function VoltageLevels({t}: {t:number}) {
  const high = ramp(t,marks[16][1],.46);
  const low = ramp(t,marks[17][1],.48);
  const focus = pulse(t,marks[18][0],1.08);
  return <svg width="1080" height="290" style={{position:'absolute',top:72,opacity:1-ramp(t,marks[18][1],.45)}}>
    <rect x="74" y="6" width="932" height="240" rx="24" fill={ink} fillOpacity=".95"/>
    <text x="112" y="68" fill={cream} fontSize="33" fontWeight="750">Điện áp truyền tải</text>
    <rect x="112" y="92" width={510+274*high} height="18" rx="9" fill="#6dc9d1"/>
    <text x="112" y="172" fill={cream} fontSize="33" fontWeight="750" opacity={.33+.67*low}>Điện áp dùng trong nhà</text>
    <rect x="112" y="194" width={144*low} height="18" rx="9" fill={amber}/>
    <CueRing x={84} y={20} width={904} height={210} color={amber} strength={focus}/>
  </svg>;
}

function MapStage({t}: {t:number}) {
  const rising = ramp(t,marks[5][2],1.22);
  const prep = t < beats[6];
  const returnFromDetail = ramp(t,marks[10][0],1.2)*(1-ramp(t,beats[11]-.4,1.4));
  const boosted = ramp(t,marks[11][2],1.16);
  const lowerCurrent = ramp(t,marks[13][2],.9);
  const arriving = ramp(t,marks[16][0],2.9);
  const closeHomes = ramp(t,marks[17][0],1.05);
  const regional = ramp(t,marks[18][1],.82);
  const local = ramp(t,marks[20][1],.82);
  const pull = ramp(t,marks[21][0],3.4);
  const lightUp = ramp(t,marks[21][2],.85);
  const pan = arriving*(1-pull);
  const steadyLoad = .17+.63*ramp(t,marks[5][0],1.56);
  const load = prep ? steadyLoad : lightUp;
  const jitter = Math.sin(t*.61);
  const closeCompare = ramp(t,marks[12][1],.85)*(1-ramp(t,marks[13][2],.9));
  const gaugeOn = ramp(t,marks[3][1]-.2,.36);
  const voltage = .37+.47*ramp(t,marks[13][1],.74);
  const current = .29+.55*rising-.48*lowerCurrent-.06*pulse(t,marks[4][1],.41);
  return <>
    <PowerLandscape time={t} growth={1} load={load}
      heat={(.22+.67*rising)*(1-.68*lowerCurrent)*(1-.18*pulse(t,marks[21][1],.8))}
      stepUp={boosted} district={regional} localSet={local}
      homes={(prep && t>=marks[4][0]) || lightUp>.01}
      feederOn={t>=marks[19][2]} localOn={t>=marks[20][2]}
      zoom={1.015+.14*ramp(t,marks[3][0],3)*(1-ramp(t,beats[6]-2,2))*(prep ? 1 : 0)+.17*returnFromDetail+.43*pan+.085*closeHomes*pan+.15*closeCompare}
      focusX={540+jitter*13-145*returnFromDetail+153*pan+36*closeHomes*pan-98*closeCompare}
      focusY={620+jitter*9-145*returnFromDetail+188*pan+34*closeHomes*pan-118*closeCompare}/>
    {t < beats[6] && <div style={{position:'absolute',inset:0,opacity:gaugeOn,translate:`0 ${(1-gaugeOn)*-30}px`}}>
      <Gauges voltage={voltage} current={current} showPower={false} after={false}/>
      <Highlight>
        <CueRing x={74} y={76} width={443} height={126} color="#a4e4e6" strength={Math.max(pulse(t,marks[3][1]),pulse(t,marks[5][1]))}/>
        <CueRing x={563} y={76} width={443} height={126} color={amber} strength={Math.max(pulse(t,marks[3][2]),pulse(t,marks[4][1]),pulse(t,marks[5][2]))}/>
      </Highlight>
    </div>}
    {t>=beats[10] && t<beats[11] && <CircuitHint t={t} start={marks[10][0]} text={t<marks[10][1] ? 'Cùng công suất truyền' : 'Giảm dòng điện'} second={marks[10][1]}/>}
    {t>=beats[12] && t<beats[14] && <>
      <Gauges voltage={voltage} current={current} showPower={t>=marks[12][2]} after={t>=marks[13][1]}/>
      <Highlight>
        <CueRing x={73} y={127} width={444} height={126} color="#a4e4e6" strength={pulse(t,marks[13][1])}/>
        <CueRing x={563} y={127} width={444} height={126} color={amber} strength={pulse(t,marks[13][2])}/>
      </Highlight>
      <CircuitHint t={t} start={marks[12][0]} text={t<marks[12][1] ? 'So sánh cùng điều kiện' : 'Cùng đoạn dây'} second={marks[12][1]}/>
    </>}
    {t>=marks[16][0] && t<marks[18][1]+.55 && <VoltageLevels t={t}/>}
    {t>=marks[18][1] && t<beats[22] && <DistributionRoute t={t}/>}
    {t>=beats[22] && <>
      <RouteLegend final/>
      <Highlight>
        <CueRing x={71} y={74} width={225} height={114} color={amber} strength={pulse(t,marks[22][1])}/>
        <CueRing x={542} y={74} width={225} height={114} color="#a4e4e6" strength={pulse(t,marks[22][2])}/>
      </Highlight>
    </>}
  </>;
}

function DistributionRoute({t}: {t:number}) {
  const nodes = [
    {label:'Truyền tải',at:marks[18][1], hint:marks[21][1]},
    {label:'Hạ áp lần 1',at:marks[19][0], hint:marks[19][1]},
    {label:'Phân phối',at:marks[19][2], hint:marks[19][2]},
    {label:'Hạ áp lần 2',at:marks[20][0], hint:marks[20][1]},
    {label:'Nhà dân',at:marks[20][2], hint:marks[21][2]},
  ];
  return <svg width="1080" height="236" style={{position:'absolute',top:58,opacity:ramp(t,marks[18][1],.35)}}>
    <rect x="69" y="12" width="942" height="128" fill={ink} fillOpacity=".94" rx="22"/>
    {nodes.map(({label,at,hint},i)=>{
      const x = 164+i*188;
      const shown = ramp(t,at,.43);
      const active = pulse(t,hint,.74);
      return <g key={label} transform={`translate(0 ${(1-shown)*-10})`} opacity={.23+.77*shown}>
        {i>0 && <path d={`M ${x-164} 56 H ${x-24}`} stroke="#7db5b3" strokeWidth="3" strokeDasharray="5 6"/>}
        <circle cx={x} cy="56" r={9+4*active} fill={i===0 || i===2 ? '#9adbd9' : amber}/>
        <circle cx={x} cy="56" r={20+9*active} fill="none" stroke={amber} strokeWidth="2" opacity={active}/>
        <text x={x} y="109" textAnchor="middle" fontSize="24" fontWeight="750" fill={cream}>{label}</text>
      </g>;
    })}
  </svg>;
}

function CircuitHint({t,start,text,second}: {t:number; start:number; text:string; second:number}) {
  const appear = ramp(t,start,.39);
  return <div style={{position:'absolute',bottom:54,left:'50%',transform:`translate(-50%,${(1-appear)*21}px)`,
    opacity:appear,padding:'14px 28px',whiteSpace:'nowrap',borderRadius:36,color:pulse(t,second)>.1 ? amber : cream,
    background:ink,fontSize:30,fontWeight:760}}>{text}</div>;
}

function HeatingStage({t}: {t:number}) {
  const rise = .32*ramp(t,marks[8][1],.65)+.68*ramp(t,marks[8][2],.76);
  const reveal = ramp(t,marks[7][1],.52)*(1-ramp(t,marks[8][0],.42));
  return <>
    <HeatPrinciple time={t} heating={ramp(t,marks[6][1],.65)} score={rise}
      equation={t>=marks[8][0]} showRatio={t>=marks[8][1]}/>
    <Highlight>
      <CueRing x={105} y={211} width={870} height={198} color="#ffd196"
        strength={Math.max(pulse(t,marks[7][0],.9),pulse(t,marks[9][2],.7))}/>
      <CueRing x={648} y={841} width={125} height={63} color="#247888"
        strength={Math.max(pulse(t,marks[8][1],.7),pulse(t,marks[9][0],.55))}/>
      <CueRing x={648} y={953} width={231} height={63} color="#a6512e"
        strength={Math.max(pulse(t,marks[8][2],.7),pulse(t,marks[9][1],.55))}/>
      <g opacity={reveal} transform={`translate(0 ${(1-reveal)*22})`}>
        <rect x="293" y="941" width="494" height="135" rx="21" fill={ink}/>
        <text x="540" y="990" textAnchor="middle" fill={cream} fontSize="30" fontWeight="730">Thước phát nhiệt</text>
        {[0,1,2,3].map(i=><rect key={i} x={357+i*96} y="1018" width="77" height="20" rx="9" fill={i===0 ? '#e7925d' : '#456667'}/>)}
      </g>
    </Highlight>
  </>;
}

function ComparingStage({t}: {t:number}) {
  const lowerRow = ramp(t,marks[14][0],1.06);
  const amp = pulse(t,marks[15][0],.63);
  const heat = Math.max(pulse(t,marks[14][1],.8),pulse(t,marks[15][1],.76));
  return <>
    <HeatComparison time={t} progress={lowerRow}/>
    <Highlight>
      {[190,617].map((y,i)=><g key={y} opacity={i ? lowerRow : 1}>
        <CueRing x={109} y={y+285} width={320} height={52} color={amber} strength={amp}/>
        <path d={`M126 ${y+189} Q540 ${y+260} 954 ${y+189}`} stroke="#ffcf92" strokeWidth={i ? 13 : 30}
          opacity={heat*(i ? .39 : .75)} fill="none" strokeLinecap="round"/>
      </g>)}
    </Highlight>
    <CircuitHint t={t} start={marks[15][2]} text="Tổn hao nhiệt giảm" second={marks[15][2]+.13}/>
  </>;
}

function TransformerStage({t}: {t:number}) {
  const appear = ramp(t,marks[11][1],.55);
  const hot = pulse(t,marks[11][2],.94);
  return <>
    <TransformerShot time={t} progress={ramp(t,marks[11][0],2.9)} reveal={appear}/>
    <Highlight>
      <path d="M741 1051 H1003" stroke="#ffc671" strokeWidth={6+hot*8} strokeLinecap="round" opacity={hot}/>
    </Highlight>
  </>;
}

const chapters = [0,beats[3],beats[6],beats[10],beats[14],beats[16],beats[21]];
const names = ['', 'Tải tăng', 'Tổn hao trên dây', 'Nâng điện áp', 'Trước và sau', 'Điện tới thành phố', 'Từ nguồn tới tải'];

function Episode() {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame/fps;
  const intro = t<beats[3];
  const chapter = chapters.reduce((previous, start, index)=>t>=start ? index : previous,0);
  const transition = intro ? 1 : ramp(t,chapters[chapter],.27);
  const caption = timeline.captions.find(group=>group.start<=t && t<group.end);
  const load = .12+.28*ramp(t,marks[1][0],.67)+.60*ramp(t,marks[1][1],1.22);
  const heat = ramp(t,marks[1][2],.52);
  return <AbsoluteFill style={{background:'linear-gradient(158deg,#204d51,#16343d 57%,#112a36)',color:cream,fontFamily:'Open Sans, Arial, sans-serif'}}>
    {intro && <NetworkHook time={t} assemblyEnd={marks[0][1]} load={load}
      showHomes={ramp(t,marks[0][1],1.12)} heat={heat} pullback={ramp(t,marks[2][0],1.48)} highlight={ramp(t,marks[2][1],.34)}/>}
    <div style={{position:'absolute',top:74,left:68,color:cream,borderRadius:24,background:intro ? '#18363eda' : undefined,
      padding:intro ? '12px 20px':0,display:'flex',gap:11,alignItems:'center',fontSize:25,fontWeight:800,letterSpacing:2.4}}>
      <svg width="23" height="29" viewBox="0 0 40 45" aria-hidden><path d="M23 0L3 26h14l-2 18 23-29H23Z" fill={amber}/></svg>
      HIGH VOLTAGE LIFE
    </div>
    {intro ? <div style={{position:'absolute',top:1296,left:72,right:72,display:'flex',justifyContent:'center',
      opacity:heat,translate:`0 ${(1-heat)*18}px`}}>
      <span style={{borderRadius:26,background:ink,color:cream,padding:'12px 23px',fontWeight:730,fontSize:28}}>
        {t>=marks[2][1] ? 'Đoạn dây cần so sánh' : 'Màu nhiệt minh họa'}
      </span>
    </div> : <>
      <div style={{position:'absolute',top:162,left:72,fontSize:54,fontWeight:800,opacity:transition,
        translate:`0 ${(1-transition)*13}px`}}>{names[chapter]}</div>
      <div style={{position:'absolute',top:270,left:0,width:1080,height:1220,overflow:'hidden',background:'#8fb6a3',
        borderTop:'2px solid #7eb2ab',borderBottom:'2px solid #7eb2ab'}}>
        <div style={{position:'absolute',inset:0,scale:1.018-.018*transition}}>
          {chapter === 2 ? <HeatingStage t={t}/>
            : t>=beats[11] && t<beats[12] ? <TransformerStage t={t}/>
            : chapter === 4 ? <ComparingStage t={t}/>
            : <MapStage t={t}/>}
        </div>
      </div>
    </>}
    <div style={{position:'absolute',inset:'1461px 0 0',background:intro ? 'linear-gradient(transparent,#142b36 44%)' : undefined}}/>
    <div style={{position:'absolute',top:1532,left:72,right:72,display:'flex',gap:9}} aria-hidden>
      {chapters.map((start,i)=>{
        const length = (chapters[i+1]??timeline.durationInFrames/fps)-start;
        return <div key={start} style={{height:5,flex:length,background:'#658184'}}>
          <div style={{height:'100%',background:amber,width:`${100*Math.min(1,Math.max(0,(t-start)/length))}%`}}/>
        </div>;
      })}
    </div>
    <div style={{position:'absolute',top:1580,left:72,right:88,minHeight:148,fontSize:50,lineHeight:1.22,letterSpacing:-.7,
      fontWeight:800,textShadow:'0 2px 8px #142b36'}}>
      {caption?.words.map((word,i)=><React.Fragment key={i}><span style={{color:word.s<=t && t<word.e ? amber : cream}}>
        {word.text}</span>{' '}</React.Fragment>)}
    </div>
    <Audio src={staticFile('generated/transmission-heat-final/adam.wav')}/>
    <Audio src={staticFile('generated/transmission-heat-final/sfx.wav')}/>
  </AbsoluteFill>;
}

registerRoot(() => <Composition id="HVL-Transmission-Heat-Final" component={Episode}
  durationInFrames={timeline.durationInFrames} width={1080} height={1920} fps={30}/>);
