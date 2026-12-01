import React from 'react';
import {Rain} from '../../components/CoronaWeather';
import {smoothStep} from '../../illustration/motion';

const forest = Array.from({length:31},(_,i)=>({x:i*42-90,y:1370+(i*31)%125,h:35+(i*43)%125}));
const arms=[{x:-143,y:186},{x:143,y:186},{x:0,y:294}];
const skyBolts='M700 -25 L654 67 715 125 625 221 657 267 579 337 596 369';

export const Bolt=({d,opacity=1,warm=false}:{d:string;opacity?:number;warm?:boolean})=><g opacity={opacity} fill="none" strokeLinecap="round" strokeLinejoin="round">
  <path d={d} stroke={warm?'#ff9d63':'#65bfff'} strokeWidth="36" opacity=".17"/>
  <path d={d} stroke={warm?'#ffae70':'#76c8ff'} strokeWidth="15" opacity=".65"/>
  <path d={d} stroke={warm?'#fff2bb':'#f1fbff'} strokeWidth="5.5"/>
</g>;

function Tower({x,y,size=1,focus=false}:{x:number;y:number;size?:number;focus?:boolean}) {
  const steel=focus?'#42677a':'#557587', edge=focus?'#97b1b4':'#91abb0';
  return <g transform={`translate(${x} ${y}) scale(${size})`}>
    <ellipse cx="31" cy="760" rx="181" ry="34" fill="#09252d" opacity=".46"/>
    <path d="M-109 758 L-53 492 -34 247 -22 104 5 0 30 105 37 247 54 492 113 758Z" fill="#112b39" opacity=".69"/>
    <path d="M-76 748 L-30 488 -8 243 8 103 5 0 M142 748 L84 488 62 243 49 103 5 0" stroke={edge} strokeWidth="8" fill="none" opacity=".55"/>
    <g stroke={steel} fill="none" strokeWidth="12" strokeLinejoin="round">
      <path d="M-109 758 L-53 492 -34 247 -22 104 5 0 30 105 37 247 54 492 113 758"/>
      <path d="M-109 758 L54 492 -88 650 82 620 -65 540 61 540 -54 485 42 425 -47 425 40 355 -40 355 38 300 -38 300 34 234 -33 234 27 166 -27 166 30 105 -22 104"/>
      <path d="M113 758 L-53 492 M-105 749H113 M-35 220 L-150 186 -30 151 M36 220 L150 186 32 151 M-36 270 L-5 294 37 270"/>
      <path d="M-149 186 H149 M-34 184 L-94 166 M34 184 L95 166"/>
    </g>
    <path d="M-108 753 L-51 491 -33 245 -20 104 5 0 M31 108 L39 244 56 489 112 750" fill="none" stroke={edge} strokeWidth="3"/>
    {[-108,113,-76,142].map((xx,i)=><path key={xx} d={`M${xx-13} ${758-i%2*4}h27l5 15h-39Z`} fill={i<2?'#98a8a3':'#68858a'}/>)}
    {arms.map(a=><g key={a.x} transform={`translate(${a.x} ${a.y})`}>
      <path d="M0 0V105" stroke="#6f8586" strokeWidth="7"/>
      {Array.from({length:13},(_,k)=><ellipse key={k} cy={12+k*6.8} rx="12" ry="2.8" fill="#95d4cd" stroke="#274e60" strokeWidth="1.6"/>)}
      <circle cy="105" r="8" fill="#90a8b0"/>
    </g>)}
  </g>;
}
const main={x:580,y:369};
const far={x:93,y:665,scale:.51};
const spans=arms.map(({x,y})=>({a:far.x+x*far.scale,b:far.y+(y+105)*far.scale,c:580+x,d:369+y+105}));
const shield='M-130 651 Q 8 703 96 665 Q 317 742 585 369 Q825 479 1180 255';
const curves=spans.map(({a,b,c,d})=>`M-100 ${b-36} Q${a-80} ${b+40} ${a} ${b} Q${(a+c)*.5} ${(b+d)*.5+115} ${c} ${d} Q${c+220} ${d+130} 1180 ${d-100}`);

export const Hills=({time,calm=false}:{time:number;calm?:boolean})=><>
  <defs>
    <linearGradient id="l-sky" x2="0%" y2="100%"><stop stopColor={calm?'#0e354e':'#0d1630'}/><stop offset=".54" stopColor={calm?'#3b8691':'#3b5375'}/><stop offset=".82" stopColor={calm?'#facb8b':'#829888'}/><stop offset="1" stopColor="#3d7669"/></linearGradient>
    <linearGradient id="l-mist" x2="0%" y2="100%"><stop stopColor="#828d9f"/><stop offset="1" stopColor="#3d6871"/></linearGradient>
    <radialGradient id="l-light"><stop stopColor="#c4f5e1" stopOpacity=".57"/><stop offset="1" stopColor="#a1eccd" stopOpacity="0"/></radialGradient>
  </defs>
  <rect width="1080" height="1920" fill="url(#l-sky)"/>
  <ellipse cx="698" cy="680" rx="820" ry="615" fill="url(#l-light)" opacity={calm?.8:.42}/>
  {[[120,245,.91],[630,165,1.3],[890,375,.68],[-40,482,.72],[413,446,.45]].map(([x,y,s],i)=><g key={i} opacity={.72-i*.08} transform={`translate(${x+17*Math.sin(time*.31+i)} ${y}) scale(${s})`}>
    <path d="M-408 116 Q-420 55 -292 56 Q-300 -28 -188 -41 Q-114 -52 -84 0 Q19 -86 94 -13 Q144 -17 194 36 Q333 22 430 83 Q438 135 364 145 H-340Z" fill={calm?'#8ebcb6':'#26334e'}/>
    <path d="M-407 110 Q-299 80 -209 89 Q-140 50 -71 83 Q43 32 139 78 Q263 62 355 111" fill="none" stroke="#9ab7c0" strokeWidth="3" opacity=".4"/>
  </g>)}
  <g transform={`translate(${18*Math.sin(time*.19)} 0)`}>
    <path d="M-120 1030 L10 903 111 911 216 828 296 863 421 782 504 848 591 823 685 881 821 804 992 872 1130 788 V1630H-120Z" fill="url(#l-mist)"/>
    <path d="M-120 1097 Q31 902 223 966 Q309 821 455 899 Q577 964 706 945 Q893 811 1170 972V1590H-120Z" fill="#3b6f70"/>
  </g>
  <path d="M-30 1111 Q181 1030 391 1110 Q521 1140 690 1041 Q896 958 1130 1080 V1920 H-30Z" fill="#326661"/>
  <path d="M-70 1260 Q310 1088 598 1208 Q809 1281 1130 1118 V1920 H-70Z" fill="#2e6257"/>
  <path d="M-70 1281 Q360 1107 620 1241 Q817 1323 1180 1171" stroke="#5f8f6f" fill="none" strokeWidth="33" opacity=".55"/>
  <path d="M-60 1295 Q440 1232 460 1319 Q460 1390 1170 1320" fill="none" stroke="#9fb18c" strokeWidth="37" opacity=".77"/>
  <path d="M-60 1295 Q440 1232 460 1319 Q460 1390 1170 1320" fill="none" stroke="#e1d3a3" strokeWidth="3" strokeDasharray="24 21" opacity=".65"/>
</>;

export function Landscape({time,index,local,marks}:{time:number;index:number;local:number;marks:Record<string,number>}) {
  const ground=index===1, direct=index===3, calm=index===7;
  const strike=marks[ground?'hitShield':direct?'hitPhase':'hitOpen'];
  const age=time-strike;
  const bolt=age>=0&&age<.45?Math.exp(-age*5.8):0;
  const trailAge=age-.17;
  const pathLength=smoothStep(trailAge/1.02);
  const groundAge=time-marks.earth;
  const groundPulse=groundAge>=0&&groundAge<4;
  const surgeAge=time-marks.surge;
  const surging=direct&&surgeAge>=0&&surgeAge<=6.5;
  const camera=ground?1+.10*smoothStep(local/3):direct?1+.11*smoothStep(local/2):1+.055*Math.sin(local*.25);
  return <>
    <Hills time={time} calm={calm}/>
    <g transform={`translate(540 696) scale(${camera}) translate(-540 -696)`}>
      <g opacity=".75"><Tower {...far} size={far.scale}/></g>
      {curves.map((d,i)=><g key={d} fill="none"><path d={d} stroke="#193642" strokeWidth={6-i%2}/><path d={d} stroke="#a0baba" strokeWidth="1.6" transform="translate(0 3)" opacity=".68"/></g>)}
      <path d={shield} fill="none" stroke="#a2b7c0" strokeWidth="3.5"/>
      <Tower {...main} focus/>
      {ground&&age>=0&&age<4.4&&<><path d="M585 371 L557 473 544 616 527 861 473 1127" stroke="#44e6d2" strokeWidth="12" opacity={.2+.29*Math.max(0,1-age/4.4)} fill="none"/><path d="M585 371 L557 473 544 616 527 861 473 1127" pathLength="1" stroke="#b6f8ea" strokeWidth="6" strokeDasharray={`${pathLength} 1`} opacity={.9*Math.max(0,1-age/4.4)} fill="none"/></>}
      {ground&&groundPulse&&<g opacity={Math.min(1,groundAge*2,4-groundAge)}>
        <path d="M300 1141 Q580 1086 896 1143 V1300H300Z" fill="#093938" opacity=".84"/>
        <path d="M473 1127 V1221 L658 1250 760 1180 M658 1250 V1288" fill="none" stroke="#65edd7" strokeWidth="8" strokeLinejoin="round"/>
        {[0,1,2].map(i=>{const p=(groundAge*.7+i/3)%1;return <ellipse key={i} cx="658" cy="1244" rx={35+p*150} ry={10+p*27} fill="none" stroke="#82e9cb" strokeWidth={4} opacity={(1-p)*.65}/>;})}
      </g>}
      {surging&&[0,1].map(i=><path key={i} d={i?"M857 706 Q1014 721 1180 560":"M857 706 Q789 699 723 660 Q444 785 166 813"} pathLength="1000" stroke="#edb077" strokeWidth="10" strokeLinecap="round" strokeDasharray="41 1000" strokeDashoffset={-surgeAge*(i?156:134)} opacity={Math.min(1,(6.5-surgeAge)*.8)} fill="none"/>)}
      {bolt>0&&<Bolt d={direct?'M974 -20 L909 157 968 252 892 382 925 433 833 558 880 615 857 706':skyBolts} opacity={bolt}/>}
      {ground&&local>1&&local<7&&<g fill="#e7fff7" fontSize="37" fontWeight="700"><path d="M392 460 H452 L522 405" fill="none" stroke="#8de7dc" strokeWidth="3"/><text x="70" y="469">Dây chống sét</text></g>}
      {ground&&groundPulse&&<text x="693" y="1178" fontSize="33" fontWeight="700" fill="#c9fff1">Nối đất</text>}
      {direct&&local>1&&<g fill="#ffe0ad" fontSize="36" fontWeight="700"><path d="M778 790 H934 L948 663" fill="none" stroke="#ffca9a" strokeWidth="3"/><text x="692" y="828">{surging?'Xung quá điện áp':'Dây pha'}</text></g>}
    </g>
    {!calm&&<Rain strength={.45} depth={1.45}/>}
    <g opacity=".86" transform={`translate(${20*Math.sin(time*.38)} 0)`}>{forest.map(({x,y,h},i)=><g key={x} transform={`translate(${x} ${y})`}><path d={`M0 0l5 ${-h*.72} 5 ${h*.72}Z`} fill="#244844"/><path d={`M-33 ${-h*.22} Q-24 ${-h*.83} 5 ${-h} Q30 ${-h*.86} 42 ${-h*.28} Q11 ${-h*.13} -33 ${-h*.22}Z`} fill={i%3?'#214e48':'#39735e'}/></g>)}</g>
  </>;
}
