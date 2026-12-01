import React from 'react';
import {smoothStep} from '../../illustration/motion';
import {amber,Swimmer,turquoise,white} from './ocean';

export function Potential({t,local,labelsAt,currentAt}:{t:number;local:number;labelsAt:number;currentAt:number}){
  const dots=smoothStep((local-labelsAt)/.62);
  const current=smoothStep((local-currentAt)/.85);
  const compare=smoothStep((local-labelsAt-1.25)/.72);
  const contrast=smoothStep((local-currentAt-3.8)/1.35);
  const focus=smoothStep((local-2)/4)*(1-.8*smoothStep((local-14)/3));
  const zoom=1+focus*.11;
  const drift=6*Math.sin(t*3.7);
  const y=824+drift;
  const route=`M-40 831 Q125 826 292 ${y+23} T679 ${y+26} Q844 852 1135 862`;
  return <>
    <rect x="0" y="676" width="1080" height="704" rx="34" fill="#12526d" opacity=".5"/>
    <g transform={`translate(540 878) scale(${zoom}) translate(-540 -878)`}>
    <path d="M-35 758 Q104 733 212 752 T431 757 T655 754 T886 755 T1113 752" stroke="#b6ede0" strokeWidth="5" fill="none" opacity=".72"/>
    {Array.from({length:7},(_,i)=>{
      const height=904+i*54;
      const path=`M-67 ${height+46} Q197 ${height-58} 503 ${height} T1157 ${height+37}`;
      return <g key={i}>
        <path d={path} fill="none" stroke={turquoise} strokeWidth={i<3?4:2} opacity={.43-i*.04}/>
        <path d={path} pathLength="1" fill="none" stroke="#b9f9e9" strokeWidth={i<3?5:3}
          strokeDasharray=".045 .19" strokeDashoffset={-local*.32-i*.08} opacity={(.16+contrast*.32)*(1-i*.09)}/>
      </g>;
    })}
    <Swimmer x={302} y={829} scale={1} t={t} side/>
    <path d={route} fill="none" stroke="#e9b8ff" strokeWidth="21" opacity={current*.31}/>
    <path d={route} pathLength="1" fill="none" stroke="#fff4d1" strokeWidth="6" strokeLinecap="round"
      strokeDasharray=".11 .045" strokeDashoffset={-local*.31} opacity={current*.93}/>
    {[331,697].map((x,i)=>{
      const progress=i===0?dots:compare;
      const pointY=y+(i===0?68:60);
      return <g key={x} opacity={progress}>
        <path d={`M${x} ${pointY} V1100`} pathLength="1" strokeDasharray={`${progress} 1`} stroke={amber} strokeWidth="3"/>
        <circle cx={x} cy={pointY} r={16+5*Math.sin(t*3.5+i)} fill="none" stroke={amber} strokeWidth="2" opacity=".56"/>
        <circle cx={x} cy={pointY} r="10" fill={amber}/>
        <g transform={`translate(${x} ${1114+(1-progress)*27})`}>
          <circle r="31" fill="#102d42" stroke={amber} strokeWidth="4"/>
          <text y="11" textAnchor="middle" fill={amber} fontSize="34" fontWeight="800">{i===0?'A':'B'}</text>
        </g>
      </g>;
    })}
    </g>
    <g opacity={compare}>
      <rect x="204" y="1192" width="671" height="77" rx="20" fill="#113047" stroke="#70a7b5" strokeWidth="2"/>
      <text x="540" y="1241" textAnchor="middle" fill={white} fontSize="36" fontWeight="800">Hai điểm có thể khác điện thế</text>
    </g>
    <text x="76" y="1345" fill="#b7d9df" fontSize="26" fontWeight="650">Sơ đồ nguyên lý · đường dòng điện minh họa</text>
  </>;
}

export function Effects({t,local,heartAt,helpAt}:{t:number;local:number;heartAt:number;helpAt:number}){
  const icon=(x:number,stroke:string,path:string,title:string,opacity:number)=><g
    transform={`translate(${x} ${1078+38*(1-opacity)})`} opacity={opacity}>
    <rect width="380" height="246" rx="28" fill="#13374c" stroke="#578291" strokeWidth="3"/>
    <g transform={`translate(190 103) scale(${1+.07*Math.sin(local*(title==='Tim'?5:2.6))}) translate(-72 -75)`} fill="none" stroke={stroke} strokeWidth="7.5" strokeLinejoin="round" strokeLinecap="round"><path d={path}/></g>
    <text x="190" y="205" textAnchor="middle" fill={white} fontSize="36" fontWeight="800">{title}</text>
  </g>;
  const reveal=smoothStep((local-heartAt)/.6);
  const help=smoothStep((local-helpAt)/.7);
  const drop=smoothStep((local-1.5)/3.2);
  return <>
    <g transform={`translate(${-38*drop} ${drop*47}) rotate(${-7*drop} 524 820)`} opacity={1-help*.4}>
      <Swimmer x={524} y={802} scale={1.16} t={3*Math.log1p(local/3)}/>
    </g>
    {[0,1].map(i=><path key={i} d={`M-39 ${837+i*17} Q137 ${811+Math.sin(t*2.1+i)*14+i*17} 324 ${842+i*17} T652 ${843+i*17} T1112 ${848+i*17}`}
      stroke="#b2ede1" strokeWidth={i===0?6.5:3.5} fill="none" opacity={i===0?.82:.34}/>)}
    <g opacity={1-help}>
      {icon(135,'#a3eae5','M72 12 v57 m0-14l-31 25m31-25l31 25M61 61Q52 19 32 37Q5 62 11 111Q14 147 46 129L63 116M83 61Q92 19 112 37Q139 62 133 111Q130 147 98 129L81 116','Hô hấp',.4+.6*reveal)}
      {icon(565,'#f4a48e','M71 132 Q15 97 7 60 Q0 26 34 20 Q56 18 71 42 Q85 18 110 20 Q141 26 136 58 Q124 102 71 132Z M16 78h27l13-24 13 46 15-31h37','Tim',reveal)}
    </g>
    <g transform={`translate(155 ${1103+54*(1-help)})`} opacity={help}>
      <rect width="770" height="145" rx="26" fill="#153648" stroke={amber} strokeWidth="3"/>
      <path d="M61 72h49m-25-25v50" stroke={amber} strokeWidth="10" strokeLinecap="round"/>
      <text x="143" y="64" fill={amber} fontSize="39" fontWeight="800">Báo cứu hộ</text>
      <text x="144" y="111" fill={white} fontSize="32" fontWeight="700">Gọi cấp cứu</text>
    </g>
  </>;
}
