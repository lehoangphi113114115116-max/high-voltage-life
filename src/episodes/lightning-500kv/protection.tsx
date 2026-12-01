import React from 'react';
import {smoothStep} from '../../illustration/motion';
import {Bolt} from './landscape';

const cream='#eaf5ef', cyan='#8ee7d8', hot='#ffb475', faint='#7d9ba4';
const ramp=(t:number,start:number,duration=.36)=>smoothStep((t-start)/duration);
function Terminal({x,y,closed,trip}:{x:number;y:number;closed:number;trip:boolean}){
  return <g transform={`translate(${x} ${y})`}>
    <rect x="-65" y="-69" width="130" height="138" rx="22" fill="#173b4a" stroke={trip?hot:'#4c828e'} strokeWidth="4"/>
    <path d="M-83 0h42m82 0h42" fill="none" stroke={closed>.77?cyan:faint} strokeWidth="7"/>
    <path d={`M-41 0 L41 ${-42*(1-closed)}`} fill="none" stroke={closed>.77?cyan:cream} strokeWidth="8" strokeLinecap="round"/>
    <circle cx="-41" r="7" fill={cream}/><circle cx="41" r="7" fill={cream}/>
    <circle cx="45" cy="-48" r="6" fill={trip?hot:closed>.77?cyan:faint}/>
  </g>;
}
export function Protection({time,index,local,marks}:{time:number;index:number;local:number;marks:Record<string,number>}){
  const transient=index===5, persistent=index===6;
  const cut=ramp(time,marks.cut);
  const reconnect=ramp(time,marks.close,.6);
  const retry=ramp(time,marks.retry,.42);
  const fault= index===4?(1-cut):persistent?(1-retry)*ramp(time,marks.retry-.9,.25):0;
  const closed=index===4?1-cut:transient?reconnect:persistent?ramp(time,marks.retry-1.1,.42)*(1-retry):0;
  const trip=index===4?time>=marks.relay&&time<marks.cut+1:persistent&&time>=marks.retry;
  const phaseY=835, lineColor=fault>.1?hot:closed>.8?cyan:faint;
  const state=index===4?(time<marks.relay?'Chạm đất':time<marks.cut+.3?'Lệnh cắt':'Đã cô lập pha sự cố'):
    transient?(closed>.8?'Pha được cấp điện lại':'Khoảng chờ đóng lại'):
    time>=marks.retry?'Cắt lại · Chờ kiểm tra':'Sự cố còn tồn tại';
  return <>
    <defs><linearGradient id="p-bg" x2="0%" y2="100%"><stop stopColor="#142c46"/><stop offset="1" stopColor="#0d393e"/></linearGradient>
    <pattern id="p-grid" patternUnits="userSpaceOnUse" width="46" height="46"><circle cx="2" cy="2" r="1.9" fill="#6da9a8" opacity=".35"/></pattern></defs>
    <rect width="1080" height="1920" fill="url(#p-bg)"/><rect y="420" width="1080" height="1070" fill="url(#p-grid)"/>
    <g transform={`translate(0 ${14*(1-ramp(local,0,.5))})`}>
      <text x="74" y="570" fill="#b5cdce" fontSize="31" fontWeight="700">Sơ đồ nguyên lý · Pha sự cố</text>
      <g stroke="#356272" strokeWidth="5" fill="none">
        <path d="M157 678 V1014 M923 678 V1014 M255 668 H825" strokeDasharray="12 13" opacity=".45"/>
      </g>
      {[[236,1],[844,-1]].map(([x,s],i)=><g key={x}>
        <text x={x} y="671" fill={cream} textAnchor="middle" fontSize="41" fontWeight="700">Trạm {i?'B':'A'}</text>
        <path d={`M${x-105*s} ${phaseY} H${x-64*s}`} fill="none" stroke={cyan} strokeWidth="8"/>
        <path d={`M${x-105*s} ${phaseY-85} V${phaseY+85}`} stroke={cyan} strokeWidth="10"/>
        <Terminal x={x} y={phaseY} closed={closed} trip={trip}/>
        {index===4&&<g opacity={ramp(time,marks.relay-.35)*.9}>
          <path d={`M${x} ${phaseY+71} V1047`} stroke={trip?hot:'#598591'} strokeWidth="4" strokeDasharray="8 8" strokeDashoffset={-time*40}/>
          <rect x={x-86} y="1039" width="172" height="74" rx="13" fill={trip?'#573b35':'#183d4d'} stroke={trip?hot:'#4b7d8a'} strokeWidth="3"/>
          <text x={x} y="1087" fill={cream} textAnchor="middle" fontSize="31" fontWeight="700">Rơ le</text>
        </g>}
      </g>)}
      <path d={`M319 ${phaseY} H761`} fill="none" stroke={lineColor} strokeWidth="8"/>
      {fault>.03&&<g opacity={fault}><Bolt d={`M540 ${phaseY} l-18 36 35 14 -25 37 11 30`} warm/><path d="M543 952v25m-37 0h74m-57 14h40m-32 14h24" stroke={hot} strokeWidth="5" fill="none"/></g>}
      {fault>.1&&[0,1].map(i=><path key={i} d={`M319 ${phaseY} H761`} pathLength="442" stroke="#ffe1a2" strokeWidth="10" strokeDasharray="20 442" strokeDashoffset={-(i?430:0)+(i?1:-1)*((time*110)%200)} opacity={fault}/>)}
      {persistent&&<g opacity={ramp(time,marks.compare,.65)}>
        <path d="M131 750 V709 H949 V750" fill="none" stroke={cyan} strokeWidth="5" strokeLinejoin="round"/>
        <rect x="372" y="683" width="336" height="51" rx="11" fill="#163c49" stroke="#509a97" strokeWidth="2"/>
        <text x="540" y="719" textAnchor="middle" fill={cyan} fontSize="28" fontWeight="700">Tuyến khác trong lưới</text>
      </g>}
      <g transform="translate(540 1230)">
        <rect x="-394" y="-52" width="788" height="104" rx="23" fill="#143947" stroke={trip?'#af754f':'#528b94'} strokeWidth="3"/>
        <circle cx="-340" cy="0" r={10+Math.sin(time*4)*2} fill={trip||fault>.1?hot:cyan}/>
        <text x="16" y="14" textAnchor="middle" fill={cream} fontWeight="800" fontSize="39">{state}</text>
      </g>
      {index===5&&closed<.95&&<path d="M228 1316H852" pathLength="1" strokeDasharray={`${Math.min(.999,local/Math.max(.1,marks.close-marks.recover))} 1`} stroke={cyan} strokeWidth="6" strokeLinecap="round"/>}
    </g>
  </>;
}
