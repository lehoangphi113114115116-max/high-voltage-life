import {ThreeCanvas} from '@remotion/three';
import {AbsoluteFill} from 'remotion';
import {CurrentFlow, smoothStep} from '../../illustration';
import {Field} from './landscape';

export const ink = '#122d35';
export const cream = '#f5f2df';
export const amber = '#ffd38a';

export function Gauges({voltage, current, after, showPower}: {voltage: number; current: number; after: boolean; showPower: boolean}) {
  return <svg width="1080" height="225" viewBox="0 0 1080 225" style={{position:'absolute',top:62}}>
    {showPower && <g><rect x="378" y="0" width="324" height="49" rx="24" fill={cream}/>
      <text x="540" y="33" fill={ink} fontSize="25" fontWeight="750" textAnchor="middle">Cùng công suất truyền</text></g>}
    <g transform={`translate(0 ${showPower ? 64 : 13})`}>
      {[{x:73,label:'Điện áp',value:voltage,color:'#6dc9d1'}, {x:563,label:'Dòng điện',value:current,color:after ? '#f8d879' : '#ffad71'}].map(gauge => <g key={gauge.label}>
        <rect x={gauge.x} y="0" width="444" height="128" rx="18" fill="#143541" fillOpacity=".93" stroke="#9bc4b6" strokeOpacity=".52" strokeWidth="2"/>
        <text x={gauge.x+26} y="46" fontSize="34" fill={cream} fontWeight="700">{gauge.label}</text>
        <rect x={gauge.x+26} y="78" width="392" height="19" rx="9" fill="#38616a"/>
        <rect x={gauge.x+26} y="78" width={392*gauge.value} height="19" rx="9" fill={gauge.color}/>
      </g>)}
    </g>
  </svg>;
}

function DiagramPaper() {
  return <>
    <defs>
      <linearGradient id="chart-bg" x2="0" y2="1"><stop stopColor="#e6eed5"/><stop offset="1" stopColor="#9fc6b6"/></linearGradient>
      <pattern id="chart-grid" width="39" height="39" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.5" fill="#426e63" opacity=".24"/></pattern>
    </defs>
    <rect width="1080" height="1220" fill="url(#chart-bg)"/>
    <rect width="1080" height="1220" fill="url(#chart-grid)"/>
  </>;
}

export function HeatPrinciple({time, heating, score, equation, showRatio}: {time: number; heating: number; score: number; equation: boolean; showRatio: boolean}) {
  return <svg width="1080" height="1220" viewBox="0 0 1080 1220">
    <DiagramPaper/>
    <defs><linearGradient id="conductor-metal" x2="0" y2="1"><stop stopColor="#abc6c8"/><stop offset=".47" stopColor="#739493"/><stop offset="1" stopColor="#345761"/></linearGradient></defs>
    <rect x="70" y="96" width="940" height="380" rx="36" fill="#163c44"/>
    <text x="112" y="165" fill={cream} fontSize="29" fontWeight="700" letterSpacing="1.4">PHÁT NHIỆT DO ĐIỆN TRỞ</text>
    <g opacity={heating * (.46+score*.45)}>
      <rect x="104" y="220" width="872" height="171" rx="84" fill="#f0874b" opacity=".22"/>
      <rect x="116" y="242" width="848" height="127" rx="58" fill="#f1a058" opacity=".40"/>
      {[0,1,2,3,4].map(i=><path key={i} d={`M ${242+i*147} 215 q-20 -21 1 -41 t0 -41`} fill="none" stroke="#e7ac66" strokeWidth="4"
        strokeLinecap="round" opacity={.4+.21*Math.sin(time*3-i)}/>)}
    </g>
    <rect x="139" y="272" width="802" height="69" rx="32" fill="url(#conductor-metal)" stroke="#b1cac4" strokeWidth="3"/>
    <CurrentFlow x1={173} x2={909} y={305} radius={5} count={8} speed={.6}/>
    <text x="112" y="432" fill="#cce2d6" fontSize="25">Màu nhiệt minh họa</text>
    {equation && <g>
      <rect x="70" y="513" width="940" height="184" rx="24" fill={cream}/>
      <text x="112" y="625" fill={ink} fontSize="79" fontWeight="800">P = <tspan fill="#ae592d">I²</tspan> × R</text>
      <path d="M 545 551 V 659" stroke="#bfd0bc" strokeWidth="3"/>
      <text x="582" y="593" fill={ink} fontSize="32" fontWeight="650">Tổn hao trên một dây</text>
      <text x="582" y="644" fill="#40635f" fontSize="28">I là dòng hiệu dụng</text>
    </g>}
    {!showRatio && <g transform={equation ? 'translate(0 179)' : undefined}>
      <rect x="70" y="551" width="940" height="343" rx="28" fill={cream}/>
      <circle cx="263" cy="686" r="75" fill="#2c6470"/>
      <path d="M273 629 L228 691 H256 L246 742 L298 678 H268Z" fill={amber}/>
      <path d="M385 686 H684" fill="none" stroke="#648d82" strokeWidth="4" strokeDasharray="10 14" strokeDashoffset={-time*34}/>
      <path d="M675 671 l19 15 -19 15" fill="none" stroke="#648d82" strokeWidth="5"/>
      <circle cx="818" cy="686" r="75" fill="#f6e2b7"/>
      <g opacity={.23+.77*heating}>
        <circle cx="818" cy="686" r="75" fill="#a65c3f"/>
        {[-25,0,25].map(x=><path key={x} d={`M${818+x} 718 q-14 -12 0 -24 t0 -24 t0 -24`} fill="none" stroke="#ffdfb0" strokeWidth="5" strokeLinecap="round"/>) }
      </g>
      <text x="263" y="824" textAnchor="middle" fill={ink} fontWeight="750" fontSize="38">Điện năng</text>
      <text x="818" y="824" textAnchor="middle" fill={ink} fontWeight="750" fontSize="38">Nhiệt</text>
    </g>}
    {showRatio && <g>
      <rect x="70" y="736" width="940" height="341" rx="24" fill={cream}/>
      <text x="477" y="802" textAnchor="middle" fontWeight="700" fontSize="30" fill={ink}>Ban đầu</text>
      <text x="783" y="802" textAnchor="middle" fontWeight="700" fontSize="30" fill={ink}>Khi dòng tăng</text>
      <text x="112" y="881" fontSize="31" fontWeight="700" fill={ink}>Dòng điện</text>
      <text x="112" y="992" fontSize="31" fontWeight="700" fill={ink}>Phát nhiệt</text>
      {[{x:400,y:848,n:1,c:'#4e9ba5'}, {x:653,y:848,n:2,c:'#4e9ba5'}, {x:400,y:959,n:1,c:'#db824b'}, {x:653,y:959,n:4,c:'#db824b'}].map((row,i)=><g key={i}>
        {Array.from({length:row.n},(_,j)=><rect key={j} x={row.x+j*57} y={row.y} width="45" height="51" rx="7" fill={row.c} opacity={j ? .52+.48*score : 1}/>)}
      </g>)}
    </g>}
  </svg>;
}

export function HeatComparison({time, progress}: {time: number; progress: number}) {
  return <svg width="1080" height="1220" viewBox="0 0 1080 1220">
    <DiagramPaper/>
    <rect x="348" y="75" width="384" height="64" rx="30" fill={ink}/>
    <text x="540" y="116" textAnchor="middle" fill={cream} fontSize="29" fontWeight="750">Cùng công suất truyền</text>
    {[{y:190,label:'Trước khi nâng áp',heat:.93,note:'Dòng lớn hơn',accent:'#ffa969'},
      {y:617,label:'Sau khi nâng áp',heat:.27,note:'Dòng nhỏ hơn',accent:'#a1e1d4'}].map((row,i)=><g key={row.label} transform={`translate(0 ${row.y})`} opacity={i ? smoothStep(progress*2.4) : 1}>
      <rect x="76" y="0" width="928" height="370" rx="32" fill={ink}/>
      <text x="121" y="79" fontSize="45" fontWeight="800" fill={cream}>{row.label}</text>
      <path d="M126 189 Q540 260 954 189" stroke="#ef8951" strokeWidth="75" opacity={row.heat * .58} fill="none"/>
      <path d="M126 189 Q540 260 954 189" stroke="#fde0ac" strokeWidth="15" opacity={row.heat} fill="none"/>
      <path d="M126 189 Q540 260 954 189" stroke="#c4d2ba" strokeWidth="6" fill="none"/>
      {[142,938].map(x=><path key={x} d={`M${x} 185 v88`} stroke="#9eaca4" strokeWidth="9"/>)}
      <path d="M126 189 Q540 260 954 189" stroke="#ffeea7" strokeWidth="7" fill="none" strokeLinecap="round" strokeDasharray="1 64" strokeDashoffset={-time*31}/>
      <rect x="121" y="303" width={i ? 136 : 280} height="16" rx="8" fill={row.accent}/>
      <text x={432} y="324" fontSize="29" fontWeight="700" fill={row.accent}>{row.note}</text>
    </g>)}
    <text x="540" y="1095" textAnchor="middle" fill={ink} fontSize="28" fontWeight="650">Cùng đoạn dây · Cùng thang màu</text>
  </svg>;
}

function TransformerModel({progress}: {progress: number}) {
  return <ThreeCanvas width={1080} height={895} camera={{position:[0,1.4,8.4],fov:39}}>
    <ambientLight intensity={1.65}/>
    <directionalLight position={[4,5,5]} intensity={3.1} color="#fff0be"/>
    <directionalLight position={[-4,2,-2]} intensity={1.2} color="#89dce5"/>
    <group position={[0,-.42,0]} rotation={[.06,-.56+progress*.76,0]}>
      <mesh position={[0,-1.05,0]}><boxGeometry args={[5.08,.20,2.67]}/><meshStandardMaterial color="#325855" roughness={.75}/></mesh>
      <mesh><boxGeometry args={[3.16,1.83,1.86]}/><meshStandardMaterial color="#5a8886" metalness={.36} roughness={.53}/></mesh>
      <mesh position={[0,.98,0]}><boxGeometry args={[3.35,.20,2.0]}/><meshStandardMaterial color="#b2cfba" metalness={.31} roughness={.43}/></mesh>
      {Array.from({length:11},(_,i)=><mesh key={i} position={[-1.39+i*.278,-.06,.99]}><boxGeometry args={[.115,1.44,.29]}/>
        <meshStandardMaterial color={i%2 ? '#72948a' : '#8da99a'} metalness={.25} roughness={.45}/></mesh>)}
      <mesh position={[1.71,.02,-.30]}><boxGeometry args={[.28,1.12,1.03]}/><meshStandardMaterial color="#839d8d" metalness={.37}/></mesh>
      {[-1,1].map(side=><group key={side} position={[side*.98,1.05,-.10]} scale={[1,side>0 ? 1.24:.85,1]}>
        <mesh position={[0,.39,0]}><cylinderGeometry args={[.145,.194,.86,30]}/><meshStandardMaterial color="#724d3a" roughness={.3}/></mesh>
        {[.13,.28,.43,.58,.73].map(h=><mesh key={h} position={[0,h,0]}><cylinderGeometry args={[.27,.24,.075,30]}/><meshStandardMaterial color="#a67758" roughness={.38}/></mesh>)}
        <mesh position={[0,.87,0]}><cylinderGeometry args={[.13,.14,.15,26]}/><meshStandardMaterial color="#ddbd79" metalness={.52} roughness={.28}/></mesh>
      </group>)}
    </group>
  </ThreeCanvas>;
}

export function TransformerShot({time, progress, reveal}: {time: number; progress: number; reveal: number}) {
  return <AbsoluteFill>
    <svg width="1080" height="1220">
      <Field time={time} dark={.28}/>
      <path d="M-180 858 Q474 637 1260 838 L1260 1230 H-180Z" fill="#b0bdae"/>
      <path d="M-160 885 Q505 674 1240 855 L1260 905 Q510 756 -160 955Z" fill="#7f9b92"/>
      <path d="M162 1030 L938 1030 L833 821 H267Z" fill="#ccd6b6" stroke="#e6e8cd" strokeWidth="4"/>
      <ellipse cx="540" cy="912" rx="394" ry="98" fill="#294740" opacity=".31"/>
      <rect x="350" y="138" width="380" height="63" rx="30" fill={ink}/>
      <text x="540" y="178" textAnchor="middle" fill={cream} fontSize="27" fontWeight="750">MÔ HÌNH NGUYÊN LÝ</text>
    </svg>
    <div style={{position:'absolute',left:0,top:120,opacity:reveal,translate:`0 ${(1-reveal)*44}px`}}>
      <TransformerModel progress={progress}/>
    </div>
    <svg width="1080" height="272" style={{position:'absolute',bottom:2}}>
      <path d="M77 103 H342 M741 103 H1003" stroke={ink} strokeWidth="11" fill="none"/>
      <CurrentFlow x1={77} x2={342} y={103} count={4} speed={.65}/>
      <CurrentFlow x1={741} x2={1003} y={103} count={4} speed={.65}/>
      <rect x="71" y="151" width="355" height="55" rx="27" fill={cream}/>
      <rect x="654" y="151" width="355" height="55" rx="27" fill={cream}/>
      <text x="249" y="188" textAnchor="middle" fill={ink} fontSize="30" fontWeight="750">Từ nhà máy</text>
      <text x="831" y="188" textAnchor="middle" fill={ink} fontSize="30" fontWeight="750">Ra tuyến dài</text>
    </svg>
  </AbsoluteFill>;
}

export function RouteLegend({final}: {final: boolean}) {
  const names = final ? ['Nâng áp','Truyền tải','Hạ áp','Nhà dân'] : ['Truyền tải','Trạm khu vực','Phân phối','Biến áp khu phố','Nhà dân'];
  const spacing = 944 / names.length;
  return <svg width="1080" height="175" style={{position:'absolute',top:59}}>
    <rect x="68" y="12" width="944" height="120" fill={ink} fillOpacity=".96" rx="22"/>
    {names.map((name,i)=>{
      const x = 68 + (i+.5)*spacing;
      return <g key={name}>
        <circle cx={x} cy="45" r="9" fill={i === 0 ? '#9ae0dd' : amber}/>
        {i < names.length-1 && <line x1={x+26} y1="45" x2={x+spacing-26} y2="45" stroke="#829f9b" strokeWidth="2" strokeDasharray="5 7"/>}
        <text x={x} y="96" textAnchor="middle" fontSize={final ? 28 : 22} fontWeight="700" fill={cream}>{name}</text>
      </g>;
    })}
  </svg>;
}
