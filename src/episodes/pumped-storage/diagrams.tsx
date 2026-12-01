import {Cloud, loopPhase, smoothStep} from '../../illustration';
import {stageWidth as W, stageHeight as H} from './hydro-model';

const dark = '#113c42';
const darkBlue = '#173b50';
const light = '#f5f4db';
const aqua = '#75d8df';
const mint = '#a9db9f';
const gold = '#f3be6e';

const mix = (a:number,b:number,t:number) => a + (b - a)*t;
const rise = (t:number,at:number,duration=.55) => smoothStep((t-at)/duration);

export function Atmosphere({time, night}: {time:number;night:number}) {
  const stageClouds = [
    {x:135,y:294,s:.58}, {x:631,y:273,s:.46}, {x:440,y:404,s:.35}, {x:854,y:446,s:.36},
  ];
  return <svg width={W} height={H} style={{position:'absolute',inset:0}}>
    <defs>
      <linearGradient id="pumped-sky-day" x1="0" x2="0" y1="0" y2="1">
        <stop stopColor="#76bcca"/><stop offset=".51" stopColor="#b5d9be"/><stop offset="1" stopColor="#e1d8a4"/>
      </linearGradient>
      <linearGradient id="pumped-sky-night" x1="0" x2=".15" y1="0" y2="1">
        <stop stopColor="#1b3c5a"/><stop offset=".59" stopColor="#4e7790"/><stop offset="1" stopColor="#9b857b"/>
      </linearGradient>
      <radialGradient id="pumped-sun"><stop stopColor="#fff5bc"/><stop offset=".65" stopColor="#f7d990"/><stop offset="1" stopColor="#ffdb99" stopOpacity="0"/></radialGradient>
    </defs>
    <rect width={W} height={H} fill="url(#pumped-sky-day)"/>
    <rect width={W} height={H} fill="url(#pumped-sky-night)" opacity={night}/>
    <circle cx={724+night*155} cy={230+night*291} r={114} fill="url(#pumped-sun)" opacity={1-night*.70}/>
    <circle cx={724+night*155} cy={230+night*291} r={42} fill="#fff2b8" opacity={.86-night*.55}/>
    {Array.from({length:13},(_,i)=><circle key={i} cx={100+(i*173)%781} cy={112+(i*97)%271}
      r={i%3===0?2.9:1.65} opacity={night*(.15+.33*Math.sin(time*.8+i)**2)} fill="#edf3d3"/>)}
    <g opacity={.73-night*.40}>
      {stageClouds.map(({x,y,s},i)=><Cloud key={i} x={x+Math.sin(time*.15+i)*40} y={y} scale={s}/>)}
    </g>
    <path d="M-50 725L106 568 171 613 241 534 376 656 464 577 534 634 667 516 762 568 824 609 989 496V1125H-50Z"
      fill={night>.43?'#365d74':'#91b0a6'} opacity={.75}/>
    <path d="M-20 798Q145 682 314 746T636 687T1015 647V1120H-20Z" fill={night>.43?'#2e4e64':'#81a897'} opacity={.79}/>
    <path d="M-20 889Q170 754 355 830T735 788T1030 758V1125H-20Z" fill={night>.43?'#253e50':'#709d89'} opacity={.88}/>
    <path d="M-20 1021Q212 936 412 985T809 905T1001 944V1130H-20Z" fill="#264e4c" opacity={.19+night*.30}/>
  </svg>;
}

export function GridGraph({time, night, producing, cue}: {time:number;night:number;producing:number;cue:number}) {
  const daySource = 134-night*49;
  const demand = 83+night*53;
  const top = 172;
  const meterH = 104;
  const solar = daySource/160*meterH;
  const load = demand/160*meterH;
  const additional = Math.max(0,load-solar)*producing;
  const margin = daySource > demand ? 'Phần dư cấp cho bơm' : producing > .15 ? 'Tích năng cấp bù' : 'Nhu cầu tăng';
  return <svg width={W} height={233} style={{position:'absolute',left:0,bottom:25,opacity:cue,transform:`translateY(${(1-cue)*15}px)`}} aria-label="Minh họa cân bằng nguồn và nhu cầu">
    <rect x="33" y="8" width={W-66} height="215" rx="23" fill={darkBlue} opacity=".93"/>
    <path d="M68 173H907" stroke="#7cabaf" opacity=".45"/>
    <text x="75" y="52" fill={light} fontSize="26" fontWeight="800">{night<.46?'Buổi trưa':'Buổi tối'}</text>
    <text x="896" y="51" textAnchor="end" fill={producing>.2?'#c6edc5':'#d9ecdc'} fontSize="23" fontWeight="650">{margin}</text>
    <rect x="205" y={top-solar} width="132" height={solar} rx="8" fill={gold}/>
    {additional>.03 && <rect x="205" y={top-solar-additional} width="132" height={additional+4} rx="6" fill={aqua}/>}
    <rect x="600" y={top-load} width="131" height={load} rx="8" fill="#a6bfdf"/>
    <text x="271" y="204" textAnchor="middle" fill={light} fontSize="22">Nguồn phát minh họa</text>
    <text x="665" y="204" textAnchor="middle" fill={light} fontSize="22">Nhu cầu</text>
    {producing>.15 && Array.from({length:7},(_,i)=><circle key={i} r={3+i%2}
      cx={371+170*loopPhase(time,1.3,i*.13)} cy={top-38+(i%3)*9} fill={aqua} opacity={producing*.70}/>)}
  </svg>;
}

export function LossGraphic({time, reveal, travel, emphasis, opacity}: {
  time:number;reveal:number;travel:number;emphasis:number;opacity:number;
}) {
  const columns = 10;
  const left = 115;
  const top = 306;
  const spacing = 77;
  return <svg width={W} height={H} style={{position:'absolute',inset:0,opacity}}
    aria-label="Minh họa mười phần điện bơm, khoảng tám phần điện phát">
    <rect width={W} height={H} fill="#183e49" opacity={.53+emphasis*.17}/>
    <rect x="47" y="173" width="882" height="744" rx="30" fill="#133b45" opacity=".95" stroke="#a1c6b775" strokeWidth="2"/>
    <text x="80" y="238" fill={light} fontSize="31" fontWeight="800">10 phần điện bơm</text>
    {Array.from({length:columns},(_,i)=>{
      const x = left+i*spacing;
      const pulse = .8+.20*Math.sin(time*3-i*.57)**2;
      return <g key={i}>
        <rect x={x} y={top} width="62" height="60" rx="9" fill={gold} opacity={pulse}/>
        <path d={`M${x+32} ${top+11} l-11 18 h10 l-2 15 13-22 h-10l3-11Z`} fill="#785d45"/>
      </g>;
    })}
    <path d="M488 390v77 m-16-17 16 17 17-17" fill="none" stroke="#a4d2cd" strokeWidth="4" strokeLinecap="round"/>
    <text x="80" y="502" fill={light} fontSize="31" fontWeight="800" opacity={.36+.64*reveal}>Khoảng 8 phần điện phát</text>
    {Array.from({length:columns},(_,i)=>{
      const movement = i<8 ? reveal : reveal*.74;
      const y = mix(top+74,539,i<8?movement:reveal) + (i>=8?reveal*(20+(i-8)*9):0);
      const x = left+i*spacing+(i<8?travel*5:(i-8)*reveal*10);
      return <rect key={i} x={x} y={y} width="62" height="60" rx="9"
        fill={i<8?aqua:'#d18b66'} opacity={i<8?movement:reveal*.43}
        stroke={i<8?'#c0f7de':'#ecb782'} strokeDasharray={i<8?undefined:'7 6'} strokeWidth="2"/>;
    })}
    <text x="859" y="654" textAnchor="end" fill="#edbd99" fontSize="23" fontWeight="650" opacity={reveal}>Tổn hao</text>
    <path d="M116 739H860" stroke="#88b8b4" strokeWidth="3" opacity={.66}/>
    <circle cx="144" cy="739" r="9" fill={gold}/>
    <circle cx="824" cy="739" r="9" fill={aqua}/>
    <circle cx={mix(144,824,travel)} cy="739" r="14" fill={aqua} opacity={travel*.94}/>
    <text x="116" y="796" fill={light} fontWeight="700" fontSize="25">Trưa · dư điện</text>
    <text x="865" y="796" textAnchor="end" fill={light} fontWeight="700" fontSize="25">Tối · cần thêm điện</text>
    <text x="80" y="868" fill="#bddbd2" fontSize="22">Ví dụ hiệu suất cả chu kỳ</text>
  </svg>;
}

export function HeadGuide({y1,y2,x,time,show}:{y1:number;y2:number;x:number;time:number;show:number}) {
  const center=(y1+y2)/2;
  return <svg width={W} height={H} style={{position:'absolute',inset:0,opacity:show,pointerEvents:'none'}}>
    <path d={`M${x-14} ${y1}h28 M${x-14} ${y2}h28 M${x} ${y1}V${y2}`}
      stroke={gold} strokeWidth="3.5" fill="none" strokeDasharray="8 4"/>
    <path d={`M${x-9} ${y1+14}l9-14 9 14 M${x-9} ${y2-14}l9 14 9-14`}
      stroke={gold} strokeWidth="3.5" strokeLinecap="round" fill="none"/>
    <rect x={x+14} y={center-22} width="147" height="43" rx="13" fill={dark} opacity=".94"/>
    <text x={x+28} y={center+8} fill={light} fontSize="22" fontWeight="800">Chênh cao</text>
    <circle cx={x} cy={mix(y1,y2,rise(time,0,1))} r="5" fill={mint}/>
  </svg>;
}
