import React from 'react';
import {OrthographicCamera, Vector3} from 'three';
import {loopPhase, smoothStep} from '../../illustration/motion';

export const turquoise='#86f6e3';
export const amber='#ffcf86';
export const white='#edf9f7';
const surface=740;
const seaPath=(t:number,y=surface)=>`M-120 ${y} Q78 ${y+26*Math.sin(t*1.4)} 208 ${y+12} T520 ${y+1} T811 ${y-12} T1210 ${y+10}`;

export function Bolt({x,y=surface,opacity=1}:{x:number;y?:number;opacity?:number}){
  const path=`M${x+150} 310 L${x+73} 432 L${x+124} 472 L${x+22} 560 L${x+64} 594 L${x-15} 673 L${x+12} 685 L${x} ${y}`;
  return <g opacity={opacity} fill="none" strokeLinecap="round" strokeLinejoin="round">
    <path d={path} stroke="#9e8bff" strokeWidth="48" opacity=".13"/>
    <path d={path} stroke="#c5b0ff" strokeWidth="20" opacity=".32"/>
    <path d={path} stroke="#dbbcff" strokeWidth="9"/>
    <path d={path} stroke="#f9f9ff" strokeWidth="4.5"/>
    <path d={`M${x+124} 472 l78 22 39 65 69 19 M${x+22} 560 l-84 15 -57 64`} stroke="#c3bcff" strokeWidth="4" opacity=".64"/>
    <ellipse cx={x} cy={y} rx="56" ry="15" fill="#d4bdfa" opacity=".36"/>
  </g>;
}

function Clouds({t}:{t:number}) {
  return <g>
    {[[23,410,1.2],[557,343,1.2],[975,499,.94],[-45,566,.81]].map(([x,y,s],i)=><g key={x} transform={`translate(${x+Math.sin(t*(.22+i*.055)+i)*(.38+i*.16)*100} ${y+Math.sin(t*.33+i)*13}) scale(${s})`} opacity={1-i*.12}>
      <path d="M-466 124 Q-441 63 -335 63 Q-339 12 -250 12 Q-174 -75 -100 -13 Q-37 -85 46 -23 Q97 -53 164 -2 Q227 -13 282 39 Q397 33 457 98 Q488 139 403 143 H-414Z" fill={i%2?'#263758':'#283f59'}/>
      <path d="M-401 91 Q-335 70 -268 69 Q-204 -22 -107 15 Q-46 -49 45 5 Q118 -25 199 29 Q300 47 358 79" fill="none" stroke="#8495b3" opacity=".26" strokeWidth="9"/>
    </g>)}
  </g>;
}

export function Background({t,shore=false}:{t:number;shore?:boolean}){
  return <>
    <defs>
      <linearGradient id="sea-sky" x2="0%" y2="100%"><stop stopColor="#101a37"/><stop offset=".58" stopColor="#52647f"/><stop offset="1" stopColor="#9fada9"/></linearGradient>
      <linearGradient id="sea-water" x2="0%" y2="100%"><stop stopColor="#287e91"/><stop offset=".43" stopColor="#165b73"/><stop offset="1" stopColor="#082f4c"/></linearGradient>
      <linearGradient id="sea-sand" x2="88%" y2="60%"><stop stopColor="#e5cca7"/><stop offset="1" stopColor="#ab886a"/></linearGradient>
      <radialGradient id="sea-airlight"><stop stopColor="#c7b0e1" stopOpacity=".49"/><stop offset="1" stopColor="#a591cb" stopOpacity="0"/></radialGradient>
    </defs>
    <rect width="1080" height="1920" fill="#103144"/>
    <rect width="1080" height="820" fill="url(#sea-sky)"/>
    <ellipse cx="698" cy="524" rx="610" ry="340" fill="url(#sea-airlight)"/>
    <Clouds t={t}/>
    <g opacity=".62"><path d="M0 764 Q86 648 184 643 Q253 625 324 714 Q398 752 467 759Z" fill="#394f62"/>
      <path d="M0 773 Q103 695 212 709 T419 773Z" fill="#4a6773"/><path d="M870 769 Q933 731 994 742 L1080 714V773Z" fill="#486271"/></g>
    <path d={seaPath(t)+' V1920H-120Z'} fill="url(#sea-water)"/>
    {Array.from({length:32},(_,i)=>{
      const progress=loopPhase(t,6.8+i%6*.74,i*.173);
      const x=(i*173.5)%1300-136+progress*(54+i%4*30);
      const y=780+(i*97)%720+progress*52;
      const w=(36+i%7*24)*(.65+progress*.7);
      return <path key={i} d={`M${x} ${y} q${w*.44} ${-11-i%8} ${w} -3`} fill="none" stroke={i%4?'#75c5c7':'#c4f4de'} opacity={(.18+(i%5)*.11)*Math.sin(Math.PI*progress)} strokeWidth={2+i%4} strokeLinecap="round"/>;
    })}
    {Array.from({length:5},(_,i)=>{
      const phase=loopPhase(t,5.8,i*.2);
      const y=939+phase*548;
      const lines=`M-145 ${y} Q117 ${y-88} 363 ${y} T883 ${y+14} T1233 ${y-20}`;
      return <g key={i} opacity={Math.sin(Math.PI*phase)*.56}>
        <path d={lines} stroke="#0a4b63" strokeWidth={15+phase*17} fill="none" transform="translate(0 11)"/>
        <path d={lines} stroke="#8cd4cf" strokeWidth={2.5+phase*3} strokeDasharray="63 20 14 21 77 22"
          strokeDashoffset={-t*23+i*25} fill="none" strokeLinecap="round"/>
      </g>;
    })}
    {shore&&<g>
      <path d="M1080 683 Q744 721 702 902 Q632 1137 528 1275 Q369 1433 -40 1510 V1920 H1080Z" fill="url(#sea-sand)"/>
      <path d="M1080 699 Q756 737 716 911 Q642 1146 539 1292 Q366 1448 -40 1528" stroke="#b4f4dc" strokeWidth="31" fill="none" opacity=".78"/>
      <path d="M1080 719 Q773 757 736 923 Q658 1165 548 1310 Q347 1464 -35 1549" stroke="#ffedcb" strokeWidth="11" strokeDasharray="32 17 5 14 86 9" strokeDashoffset={-t*23} fill="none"/>
    </g>}
  </>;
}

export function Swimmer({x,y,scale=1,t,side=false}:{x:number;y:number;scale?:number;t:number;side?:boolean}){
  const wave=6*Math.sin(t*3.7);
  return <g transform={`translate(${x} ${y+wave}) scale(${scale})`} strokeLinecap="round" strokeLinejoin="round">
    {side?<g transform={`rotate(${1.2*Math.sin(t*2.5)} 230 35)`}>
      <path d="M380 30q43 15 87 55m-88 -51q45 -4 97 24" stroke="#e39c79" strokeWidth="25"/>
      <path d="M104 18 Q197 2 265 25 L390 36" stroke="#e8915b" strokeWidth="63"/>
      <path d="M302 30l87 8" stroke="#154e6d" strokeWidth="56"/>
      <path d={`M171 15 Q113 ${-5+wave} 61 65 L-31 72`} stroke="#e9ab89" strokeWidth="27" fill="none"/>
      <path d="M154 -4 H113" stroke="#eab18e" strokeWidth="34"/>
      <ellipse cx="81" cy="-12" rx="41" ry="33" fill="#e9a884"/>
      <path d="M42 -19 Q40 -66 96 -68 Q128 -63 126 -14 Q77 -29 42 -19Z" fill="#efaa5e"/>
      <path d="M45 -16 Q78 -23 117 -17" fill="none" stroke="#1a4960" strokeWidth="8"/>
    </g>:<>
      {Array.from({length:3},(_,i)=>{
        const p=loopPhase(t,1.9,i/3);
        return <ellipse key={i} cx={-27-p*16} cy={41+p*35} rx={91+p*107} ry={12+p*20}
          fill="none" stroke="#a9edec" opacity={(1-p)*.59} strokeWidth={4-p*2}/>;
      })}
      {[-1,1].map(direction=>{
        const phase=loopPhase(t,1.55,direction===1?.5:0);
        const reach=79+89*Math.sin(Math.PI*phase);
        const lift=Math.sin(Math.PI*phase)*77;
        return <g key={direction} transform={`scale(${direction} 1)`}>
          <path d={`M32 6 Q73 ${8-lift} ${reach} ${12-48*Math.sin(phase*Math.PI*2)}`}
            stroke="#eba780" strokeWidth="21" fill="none"/>
          <path d={`M${reach-18} 30 q32 -16 52 2 m-44 9 q24 -8 48 2`}
            stroke="#e6ffff" strokeWidth="3.5" opacity={phase>.54?Math.sin((phase-.54)/.46*Math.PI)*.85:0} fill="none"/>
        </g>;
      })}
      <ellipse cx="-2" cy="-12" rx="53" ry="27" fill="#efab74"/>
      <path d="M-42 -14 Q-48 -67 -2 -69 Q42 -66 41 -11" fill="#ffa659" stroke="#d58052" strokeWidth="4"/>
      <path d="M-38 -13 Q1 -20 40 -13" fill="none" stroke="#173c54" strokeWidth="7"/>
      <path d="M-62 15 Q-1 31 58 13 M-168 30 Q-80 51 40 43 Q87 38 161 49" stroke="#c9f7eb" strokeWidth="5" fill="none" opacity=".73"/>
    </>}
  </g>;
}

export function WaterVolume({t,local}:{t:number;local:number}){
  const focus=smoothStep((local-2.4)/3.5);
  const orbit=smoothStep((local-9.3)/6);
  const extent=5.8-.38*focus+.17*orbit;
  const camera=new OrthographicCamera(-extent,extent,extent,-extent,.1,80);
  const angle=.46+.43*orbit+.10*focus;
  camera.position.set(Math.sin(angle)*12,8.3-3.05*orbit-.8*focus,Math.cos(angle)*12);
  camera.lookAt(0,-.72-.37*orbit,0);
  camera.updateMatrixWorld();
  type Point=[number,number,number];
  const project=([x,y,z]:Point)=>{
    const p=new Vector3(x,y,z).project(camera);
    return [(p.x+1)*540,(1-p.y)*540+355];
  };
  const points=(coords:Point[])=>coords.map(p=>project(p).map(x=>x.toFixed(1)).join(',')).join(' ');
  const x=3.95,z=2.42,base=-2.35;
  const [sx,sy]=project([0,0,0]);
  const traces=Array.from({length:15},(_,i)=>{
    const angle=i*Math.PI*2/15;
    const depth=i%3===0?.2:i%3===1?.85:1.45;
    const dist=.8+i%4*.21;
    const end=Math.min(x/Math.abs(Math.cos(angle)),z/Math.abs(Math.sin(angle)))*.94;
    const ray:Point[]=[];
    for(let j=0;j<=28;j++){
      const u=j/28;
      ray.push([Math.cos(angle)*end*u,-depth*Math.sin(u*1.46),Math.sin(angle)*end*u]);
    }
    const front=smoothStep((local-(i%3===0?2.65:5.1)-i%4*.12)/2.6);
    const progress=loopPhase(t,1.45+i%3*.32,i*.12)*front;
    const p=project([Math.cos(angle)*end*progress,-depth*Math.sin(progress*1.46),Math.sin(angle)*end*progress]);
    return {ray,p,dist,progress,front};
  });
  return <>
    <defs>
      <linearGradient id="volume-front" x2="0%" y2="100%"><stop stopColor="#176b8a"/><stop offset="1" stopColor="#092c4c"/></linearGradient>
      <linearGradient id="volume-side" x2="100%" y2="90%"><stop stopColor="#1e7593"/><stop offset="1" stopColor="#113752"/></linearGradient>
      <radialGradient id="strike-pool"><stop stopColor="#f5e1ff" stopOpacity=".84"/><stop offset="1" stopColor="#cfa7ff" stopOpacity="0"/></radialGradient>
    </defs>
    <rect width="1080" height="1920" fill="#102a42" opacity=".65"/>
    <polygon points={points([[-x,0,z],[x,0,z],[x,base,z],[-x,base,z]])} fill="url(#volume-front)" stroke="#70bfcf" strokeWidth="3"/>
    <polygon points={points([[x,0,z],[x,0,-z],[x,base,-z],[x,base,z]])} fill="url(#volume-side)" stroke="#5bb2c6" strokeWidth="3"/>
    <polygon points={points([[-x,0,-z],[x,0,-z],[x,0,z],[-x,0,z]])} fill="#318ba4" stroke="#b4ece8" strokeWidth="4"/>
    {[-1.3,0,1.3].map(r=><polyline key={r} points={points([[-x,.01,r],[-2,.01,r+.09],[0,.01,r],[2,.01,r-.1],[x,.01,r]])} fill="none" stroke="#78c4cf" opacity=".57" strokeWidth="2.5"/>)}
    <ellipse cx={sx} cy={sy} rx={108+42*focus} ry={50-16*orbit} fill="url(#strike-pool)" opacity={.58+.36*focus}/>
    {traces.map(({ray,p,dist,progress,front},i)=><g key={i} opacity={smoothStep(front*3)}>
      <polyline points={points(ray)} pathLength="1" strokeDasharray={`${front} 1`}
        fill="none" stroke={i%3===0?'#a9ffff':'#a2e6ed'} strokeWidth={i%3===0?4:3} opacity={.63-i*.022} strokeLinecap="round"/>
      <circle cx={p[0]} cy={p[1]} r={8*dist*(1-progress*.55)} fill="#d1ffff" opacity={.85-progress*.43}/>
    </g>)}
    <Bolt x={sx} y={sy} opacity={.91-.72*smoothStep((local-2.6)/3.1)}/>
    <g opacity={(1-smoothStep((local-2)/1.1))*.89}>
      <rect x="81" y="1099" width="393" height="115" rx="20" fill="#143752" stroke="#76cfcf" strokeWidth="2"/>
      <text x="108" y="1172" fill={white} fontSize="34" fontWeight="750">Ion hòa tan</text>
      {[0,1,2].map(i=><g key={i} transform={`translate(${331+i*43+Math.sin(local*2.5+i)*7} ${1156+Math.cos(local*3+i)*14})`}>
        <circle r="17" fill={i===1?'#a298e8':'#99efdb'}/>
        <text y="8" textAnchor="middle" fill="#163547" fontSize="23" fontWeight="800">{i===1?'−':'+'}</text>
      </g>)}
    </g>
    <path d={`M${sx+16} ${sy-10} l79 -65 h165`} fill="none" stroke="#ddc4f8" strokeWidth="3"/>
    <text x={sx+104} y={sy-88} fill="#efdafe" fontWeight="800" fontSize="34">Điểm sét chạm</text>
    <text x="76" y="1285" fill="#b1d9db" fontSize="32" fontWeight="700">Dòng điện lan trong nước</text>
    <text x="76" y="1341" fill="#87afbd" fontSize="26" fontWeight="650">Minh họa nguyên lý · không theo tỉ lệ</text>
  </>;
}
