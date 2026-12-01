import React from 'react';
import {smoothStep} from '../../illustration/motion';
import {amber,turquoise,white} from './ocean';

function ShelterArt({x,y,lit}:{x:number;y:number;lit:number}){
  return <g transform={`translate(${x} ${y})`}>
    <ellipse cx="2" cy="190" rx="158" ry="24" fill="#344256" opacity=".36"/>
    <path d="M-94 38 L-34 -9 H115 V170 L89 180 H-94Z" fill="#c17659" stroke="#764e50" strokeWidth="5"/>
    <path d="M-96 43 H95 V180 H-96Z" fill="#f1ca95" stroke="#885f56" strokeWidth="5"/>
    <path d="M-122 54 L-80 -48 H83 L121 54Z" fill="#d7826e" stroke="#75495a" strokeWidth="6"/>
    <path d="M-80 -48 L-36 -79 H127 L83 -48Z" fill="#ea9a76"/>
    <path d="M83 -48 L127 -79 159 19 121 54Z" fill="#a45159"/>
    <path d="M-47 79 H8 V126 H-47Z M32 79 H74 V126 H32Z" fill="#fbe79d" stroke="#42717a" strokeWidth="7"/>
    <path d="M-47 79 H8 V126 H-47Z M32 79 H74 V126 H32Z" fill="#fff4bd" opacity={lit*.9}/>
    <path d="M-20 81v44m73-44v44" stroke="#42717a" strokeWidth="4"/>
    <path d="M12 180 V139 h46v41" fill="#3c6575" stroke="#355365" strokeWidth="6"/>
    <circle cx="49" cy="161" r="3.5" fill={amber}/>
  </g>;
}

function Car({x,y,glass}:{x:number;y:number;glass:number}){
  return <g transform={`translate(${x} ${y})`}>
    <ellipse cx="0" cy="71" rx="145" ry="18" fill="#344256" opacity=".29"/>
    <path d="M-123 16 Q-118 1 -68 -4 L-40 -48 Q-25 -61 6 -60 H57 Q79 -59 98 -12 L128 4 137 44 Q137 59 116 60 H-113 Q-131 57 -130 38Z" fill="#0e6f7a" stroke="#234d5c" strokeWidth="6"/>
    <path d="M-48 -9 L-27 -45 H7 V-9Z M22 -9 V-45 H53 Q69 -42 82 -9Z" fill="#98d2cc" stroke="#163e4e" strokeWidth="5"/>
    <path d="M-48 -9 L-27 -45 H7 V-9Z M22 -9 V-45 H53 Q69 -42 82 -9Z" fill="#bafdee" opacity={glass*.74}/>
    <path d="M-109 23 H-87 M108 21 H128" stroke="#ffdfaa" strokeWidth="10" strokeLinecap="round"/>
    {[-73,82].map(u=><g key={u}><circle cx={u} cy="57" r="27" fill="#122c41"/><circle cx={u} cy="57" r="12" fill="#a6b4b1"/></g>)}
  </g>;
}

export function Route({local,carAt}:{local:number;carAt:number}){
  const p=smoothStep((local-1.15)/3.1);
  const towardCar=smoothStep((local-carAt)/.65);
  const dismiss=smoothStep((local-7.6)/.5)*(1-smoothStep((local-9.3)/1.1));
  const q=1-p;
  const x=q**3*392+3*q*q*p*632+3*q*p*p*654+p**3*782;
  const y=q**3*1192+3*q*q*p*1143+3*q*p*p*935+p**3*861;
  const walk=Math.sin(local*12)*18*Math.sin(Math.PI*p);
  const route='M392 1192 C632 1143 654 935 782 861';
  const card=(x:number,y:number,text:string,color:string)=><g transform={`translate(${x} ${y})`}>
    <rect width="275" height="55" rx="13" fill="#193844" stroke={color} strokeWidth="2"/>
    <text x="137" y="37" fill={color} fontWeight="800" fontSize="27" textAnchor="middle">{text}</text>
  </g>;
  return <>
    <path d={route} fill="none" stroke="#fff0bd" strokeWidth="13" opacity=".45"/>
    <path d={route} pathLength="1" strokeDasharray={`${p} 1`} fill="none" stroke="#ffcc82" strokeWidth="8" strokeLinecap="round"/>
    <path d="M1040 999 Q809 965 780 1078 T496 1324" fill="none" stroke="#745f60" strokeWidth="57" opacity=".48"/>
    <path d="M1040 999 Q809 965 780 1078 T496 1324" fill="none" stroke="#f2dbb6" strokeWidth="3" strokeDasharray="16 21" opacity=".75"/>
    <ShelterArt x={839} y={671} lit={p*(1-towardCar*.45)}/>
    <Car x={851} y={1074} glass={smoothStep((local-carAt-1.65)/1.05)}/>
    {card(686,877,'Nhà kiên cố, kín',p>.45?turquoise:white)}
    <g opacity={.55+.45*towardCar}>{card(704,1163,'Ô tô mui cứng',towardCar>.1?turquoise:white)}</g>
    {card(154,1237,'Rời mặt nước',amber)}
    <g transform={`translate(${x} ${y+Math.sin(local*12)*3})`} opacity={(1-smoothStep((p-.97)/.03))*.95}>
      <ellipse cy="5" rx="34" ry="10" fill="#173844" opacity=".32"/>
      <path d={`M0 -19 L${walk} 4 M0 -19 L${-walk} 3 M0 -40 L${-walk*.8-12} -21 M0 -40 L${walk*.8+12} -19`}
        fill="none" stroke="#efae85" strokeWidth="8" strokeLinecap="round"/>
      <path d="M0 -44v25" stroke="#146c7e" strokeWidth="16" strokeLinecap="round"/>
      <circle cy="-57" r="11" fill="#f2b487"/><path d="M-10 -59q10-13 20 0" fill="#ee9b55"/>
    </g>
    <g transform={`translate(210 ${823+35*(1-dismiss)})`} opacity={dismiss}>
      <rect width="315" height="170" rx="22" fill="#173a50" stroke="#d7ae95" strokeWidth="2.5"/>
      <path d="M39 75 Q75 26 112 75 M76 50v61" fill="none" stroke="#f7d9af" strokeWidth="7" strokeLinecap="round"/>
      <path d="M98 45l30 32m0-32L98 77" stroke="#ffab91" strokeWidth="7" strokeLinecap="round"/>
      <text x="40" y="143" fill={white} fontWeight="750" fontSize="28">Mái che hở</text>
    </g>
  </>;
}

export function Wait({local,clockAt,resetAt}:{local:number;clockAt:number;resetAt:number}){
  const reset=smoothStep((local-resetAt)/.42);
  const p=smoothStep((local-clockAt)/1.25)*(1-reset)+smoothStep((local-resetAt-.55)/1.3);
  const notice=reset*(1-smoothStep((local-resetAt-2.3)/.6));
  const lift=smoothStep(local/1.1);
  return <g transform={`translate(540 ${907+65*(1-lift)}) scale(${.86+.14*lift})`} opacity={.64+.36*lift}>
    <circle r="327" fill="#123349" stroke="#7196ad" strokeOpacity=".38" strokeWidth="2"/>
    <circle r="272" fill="#163a51" stroke="#709fb2" strokeWidth="3"/>
    {Array.from({length:30},(_,i)=><path key={i} d={i%5?'M0 -263v10':'M0 -264v22'} transform={`rotate(${i*12})`} stroke={i%5?'#799cab':'#d7e5df'} strokeWidth={i%5?3:5}/>)}
    <circle r="222" fill="none" stroke="#365b70" strokeWidth="15"/>
    <circle r="222" pathLength="1" strokeDasharray={`${p} 1`} fill="none" stroke={turquoise} strokeWidth="15" strokeLinecap="round" transform="rotate(-90)"/>
    <text y="-61" textAnchor="middle" fill={turquoise} fontSize="31" fontWeight="800" letterSpacing="3">ÍT NHẤT</text>
    <text y="45" textAnchor="middle" fill={white} fontSize="95" fontWeight="850">30 phút</text>
    <text y="120" textAnchor="middle" fill="#bfd3df" fontSize="30" fontWeight="700">sau tiếng sấm cuối</text>
    <g opacity={notice} transform={`translate(0 ${385+(1-notice)*30})`}>
      <rect x="-348" y="-30" width="696" height="67" rx="14" fill="#153750" stroke={amber} strokeWidth="2"/>
      <text y="14" textAnchor="middle" fill={amber} fontSize="29" fontWeight="800">Có tiếng sấm mới · Tính lại từ đầu</text>
    </g>
  </g>;
}
