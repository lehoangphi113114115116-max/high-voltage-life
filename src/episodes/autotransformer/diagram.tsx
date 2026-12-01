import React from 'react';
import {smoothStep} from '../../illustration/motion';
export const ink='#173641', paper='#fffaeb', copper='#cb5837', teal='#087f77', gold='#ffd078';
const coil=(x:number,y:number,n:number,pitch:number)=>Array.from({length:n},()=>`c -50 0 -50 ${pitch} 0 ${pitch}`).join(' ');
import timeline from './timing.json';
const type={fontFamily:'Open Sans, Arial, sans-serif',fontWeight:700};
const T=({x,y,children,color=ink,size=31,anchor='middle'}:any)=><text x={x} y={y} fill={color} fontSize={size} textAnchor={anchor} style={type}>{children}</text>;
function sinus(x:number,y:number,w:number,a:number,phase:number,cycles=1.5){
  return Array.from({length:121},(_,i)=>`${i===0?'M':'L'} ${x+i*w/120} ${y-Math.sin((i/120*cycles-phase)*Math.PI*2)*a}`).join(' ');
}
export function Circuit({time,focus,local,progress}:{time:number;focus:number;local:number;progress:number}){
  const wave=focus===4, both=focus===5, safety=focus===6;
  const dim=focus===3 && progress<.4;
  const scale=wave?.78:both?.83:1;
  const offset=wave?24:both?18:95;
  const line={stroke:ink,strokeWidth:8,strokeLinejoin:'round' as const,strokeLinecap:'round' as const,fill:'none'};
  const tapPulse=1+Math.sin(time*4)*.13;
  return <g>
    <g transform={`translate(${540-540*scale} ${offset}) scale(${scale})`}>
      <path d="M185 346 V180 H525 M525 180 V216" {...line}/>
      <path d="M185 455 V655 H525 V600" {...line}/>
      <path d="M525 408 H860 V449 M860 562 V655 H525" {...line} opacity={dim?.65:1}/>
      <path d="M548 216 V600 M563 216 V600" stroke="#a5aea5" strokeWidth="5" />
      <path d={`M525 216 ${coil(525,216,8,24)}`} {...line} stroke={copper}/>
      <path d={`M525 408 ${coil(525,408,8,24)}`} {...line} stroke={teal}/>
      <circle cx="185" cy="400" r="54" fill={paper} stroke={ink} strokeWidth="8"/>
      <path d={sinus(151,400,68,19,time*.42,1)} fill="none" stroke={ink} strokeWidth="6"/>
      <rect x="828" y="449" width="64" height="113" rx="5" fill={paper} stroke={ink} strokeWidth="8"/>
      <T x={158} y={499} anchor="end">Nguồn</T><T x={943} y={516}>Tải</T>
      <circle cx="525" cy="408" r={24*tapPulse} fill="#f7b734" opacity=".36"/>
      <circle cx="525" cy="408" r="11" fill={gold} stroke={ink} strokeWidth="4"/>
      <circle cx="525" cy="655" r="10" fill={ink}/><circle cx="525" cy="180" r="9" fill={ink}/>
      {focus===3 && <><T x={624} y={300} size={32} color={copper} anchor="start">Nối tiếp</T><T x={624} y={531} size={32} color={teal} anchor="start">Cuộn chung</T></>}
      {wave && <><T x={266} y={307} size={45} color={copper}>200 V</T><T x={856} y={370} size={45} color={teal}>{time>=timeline.answer?'100 V':'? V'}</T></>}
      {safety && <path d="M185 655 H860" fill="none" stroke="#e5a82e" strokeWidth="12" strokeDasharray="675" strokeDashoffset={675*(1-smoothStep(local/1.2))}/>}
      {both && <><path d="M185 655 H860" fill="none" stroke="#1b9a91" strokeWidth="8" opacity=".75"/><path d={`M584 235 Q655 295 585 360 T585 506`} fill="none" stroke="#cf6947" strokeWidth="6" strokeDasharray="9 12" strokeDashoffset={16*Math.sin(time*4)}/></>}
    </g>
    {wave && <g transform="translate(0 10)">
      <text x="144" y="650" style={type} fontSize="26" fill={ink} letterSpacing="3">ĐIỆN ÁP XOAY CHIỀU</text>
      {[0,1,2,3,4].map(j=><path key={j} d={`M145 ${707+j*45}H935`} stroke="#bcc9bd" strokeWidth="2"/>)}
      <path d="M145 797 H935" stroke="#80949a" strokeWidth="3"/>
      <path d={sinus(145,797,790,87,time*.19,1.75)} fill="none" stroke={copper} strokeWidth="7"/>
      <path d={sinus(145,797,790,43.5,time*.19,1.75)} opacity={smoothStep((time-timeline.answer)/.4)} fill="none" stroke={teal} strokeWidth="8"/>
    </g>}
    {both && <g transform="translate(0 655)">
      <path d="M140 15 H940" stroke="#9aaea9" strokeWidth="2"/>
      <circle cx="170" cy="83" r="15" fill={teal}/><T x={215} y={94} anchor="start" size={39}>Liên kết điện trực tiếp</T>
      <circle cx="170" cy="166" r="15" fill={copper}/><T x={215} y={177} anchor="start" size={39}>Cảm ứng điện từ</T>
    </g>}
  </g>;
}
