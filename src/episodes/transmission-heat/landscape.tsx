import {Cloud, EnergyWire, GridTower, House, ParallaxLayer, PowerPlant, Transformer, Tree, smoothStep} from '../../illustration';

type Point = readonly [number, number];
const route: Point[] = [[231, 335], [380, 412], [585, 488], [526, 636], [754, 761]];
const boostedRoute: Point[] = [[288, 318], ...route.slice(1, -1), [729, 748]];
const trialFeeder: Point[] = [route[4], [818, 865], [794, 931]];
const trialBranches: Point[][] = [
  [[794, 931], [727, 934], [684, 940]],
  [[794, 931], [866, 949], [934, 973]],
];
const feeder: Point[] = [[770, 748], [823, 846], [820, 897]];
const service: Point[][] = [
  [[848, 897], [809, 948], [686, 958]],
  [[848, 897], [886, 959], [969, 990]],
];
const town = [[646, 936, .24], [756, 984, .25], [926, 1007, .25], [817, 1091, .32],
  [696, 1054, .28], [1013, 1081, .29], [546, 1016, .21], [625, 1150, .30]];
const trees = [[93, 822, .42], [155, 878, .46], [102, 956, .63], [280, 917, .48],
  [414, 913, .32], [334, 752, .32], [1052, 801, .33], [1016, 730, .27], [937, 780, .23],
  [191, 1012, .48], [429, 1118, .49], [41, 649, .35], [295, 635, .29]];
const to = (points: Point[]) => points.map(([x,y], i) => `${i ? 'L' : 'M'} ${x} ${y}`).join(' ');

function Line({points, energize}: {points: Point[]; energize: boolean}) {
  return <>{points.slice(1).map(([x, y], i) =>
    <EnergyWire key={i} x1={points[i][0]} y1={points[i][1]} x2={x} y2={y} sag={13} energized={energize}/>)}</>;
}

function Heat({amount, points}: {amount: number; points: Point[]}) {
  if (amount <= .01) return null;
  return <g fill="none" strokeLinejoin="round" strokeLinecap="round">
    {points.slice(1).map(([x, y], i) => {
      const [x0, y0] = points[i];
      const d = `M ${x0} ${y0+3} Q ${(x0+x)/2} ${(y0+y)/2+10} ${x} ${y+3}`;
      return <g key={i} opacity={amount}>
        <path d={d} stroke="#ef704b" strokeWidth="40" opacity=".36"/>
        <path d={d} stroke="#fdb95e" strokeWidth="24" opacity=".9"/>
      </g>;
    })}
  </g>;
}

export function Field({time, dark = 0}: {time: number; dark?: number}) {
  return <>
    <defs>
      <linearGradient id="hvl-sky" x2="0" y2="1" gradientUnits="objectBoundingBox">
        <stop stopColor="#15828f"/><stop offset=".68" stopColor="#81c0af"/><stop offset="1" stopColor="#eedba2"/>
      </linearGradient>
      <linearGradient id="hvl-field" x2="1" y2="1" gradientUnits="objectBoundingBox">
        <stop stopColor="#79ab84"/><stop offset="1" stopColor="#254a49"/>
      </linearGradient>
      <linearGradient id="hvl-river" x2="1" y2="1" gradientUnits="objectBoundingBox">
        <stop stopColor="#7dbfc2"/><stop offset="1" stopColor="#388a99"/>
      </linearGradient>
    </defs>
    <rect width="1080" height="1220" fill="url(#hvl-sky)"/>
    <circle cx="908" cy="133" r="100" fill="#f7dfa3" opacity=".86"/>
    <ParallaxLayer cameraX={8 * Math.sin(time * .37)} depth={.3}>
      <Cloud x={14} y={170} scale={1.25}/><Cloud x={503} y={112} scale={.63}/><Cloud x={939} y={219} scale={.56}/>
      <path d="M-160 439 Q42 344 121 395 Q274 224 386 368 Q494 296 576 389 Q767 236 870 370 Q973 322 1170 426 V638 H-160Z" fill="#558b7c"/>
      <path d="M-120 459 Q177 396 344 448 Q482 341 646 434 Q898 372 1200 448 V642 H-120Z" fill="#568875"/>
    </ParallaxLayer>
    <path d="M-150 502 Q106 438 307 461 Q502 414 683 469 Q865 419 1200 476 V1350 H-150Z" fill="url(#hvl-field)"/>
    <path d="M-170 627 Q240 502 428 522 Q616 537 757 524 L719 698 L293 779 L-170 914Z" fill="#7d9a6b"/>
    <path d="M-130 684 Q75 641 291 614 L405 684 L196 801 L-130 829Z" fill="#9fa866"/>
    <path d="M-140 930 Q277 725 626 779 Q944 799 1220 610 L1248 826 Q973 955 671 937 Q301 901 -134 1061Z" fill="#466f5f"/>
    <path d="M-140 917 Q260 732 623 804 Q960 860 1220 657 L1220 761 Q971 933 636 886 Q249 820 -140 1030Z" fill="url(#hvl-river)" stroke="#b3d2aa" strokeWidth="4"/>
    {[0, 1, 2, 3].map(i => <path key={i} d={`M-124 ${932+i*18} Q258 ${758+i*19} 622 ${823+i*16} Q955 ${871+i*15} 1210 ${677+i*19}`}
      fill="none" stroke="#daece0" strokeWidth="3" opacity=".34" strokeDasharray={`${29+i*11} ${41+i*15}`} strokeDashoffset={i*30-time*(7+i)}/>)}
    <path d="M-70 1221 Q390 1019 495 1022 Q672 959 783 989 Q977 1018 1197 884" fill="none" stroke="#b6bd9e" strokeWidth="26" opacity=".8"/>
    <path d="M-70 1221 Q390 1019 495 1022 Q672 959 783 989 Q977 1018 1197 884" fill="none" stroke="#e9e2bd" strokeWidth="2.5" strokeDasharray="23 16"/>
    <g fill="none" stroke="#c1cc89" strokeWidth="3" opacity=".65">
      {[0, 1, 2, 3, 4].map(i=><path key={i} d={`M-65 ${664+i*18} Q90 ${625+i*15} 260 ${620+i*20}`}/>)}
      {[0, 1, 2, 3].map(i=><path key={i} d={`M ${849+i*28} 495 L ${905+i*34} 687`}/>)}
    </g>
    <rect width="1080" height="1220" fill="#0d3650" opacity={dark * .26}/>
  </>;
}

type Props = {
  time: number; growth: number; load: number; heat: number; stepUp: number; district: number;
  localSet: number; homes: boolean; feederOn: boolean; localOn: boolean; zoom: number; focusX: number; focusY: number;
};

export function PowerLandscape({time,growth,load,heat,stepUp,district,localSet,homes,feederOn,localOn,zoom,focusX,focusY}: Props) {
  const view = `translate(540 620) scale(${zoom}) translate(${-focusX} ${-focusY})`;
  const sourceVisible = growth > .07;
  const isBoosted = stepUp > .5;
  const spans = isBoosted ? boostedRoute : route;
  return <svg width="1080" height="1220" viewBox="0 0 1080 1220" style={{display:'block'}}>
    <Field time={time} dark={load}/>
    <g transform={view}>
      <g fill="#223c3f" opacity=".26">
        <ellipse cx="204" cy="473" rx="172" ry="44"/><ellipse cx="794" cy="1037" rx="269" ry="83"/>
        <ellipse cx="754" cy="821" rx="106" ry="30"/>
      </g>
      <ParallaxLayer cameraX={(focusX-540)*.25} depth={.43}>
        {trees.map(([x,y,z],i)=><g key={i} transform={`translate(${x} ${y}) scale(${z})`}><Tree x={0} y={0}/></g>)}
      </ParallaxLayer>
      <g transform="translate(165 -12) scale(.57)" opacity={smoothStep(growth*3)}><PowerPlant x={0}/></g>
      <g transform="translate(274 88) scale(.39)" opacity={stepUp}><Transformer x={0} label=""/></g>
      <path d={to(route)} pathLength={1} stroke="#5b7567" strokeWidth="8" fill="none" strokeDasharray="1 1"
        strokeDashoffset={1-growth} opacity={growth < .99 ? .8 : 0}/>
      {route.slice(1,4).map(([x,y],i)=><g key={i} transform={`translate(${x} ${y-166}) scale(.37)`}
        opacity={smoothStep((growth-i*.2)*3)}><GridTower x={0}/></g>)}
      <Heat amount={heat} points={spans}/>
      {growth > .97 && <Line points={spans} energize={sourceVisible}/>}
      {growth > .97 && !isBoosted && <>
        <Line points={trialFeeder} energize={sourceVisible}/>
        {trialBranches.map((spans,i)=><Line points={spans} key={i} energize={sourceVisible}/>)}
      </>}
      {isBoosted && <Line points={[route[0], [252,318]]} energize={sourceVisible}/>}
      <g opacity={district}>
        <g transform="translate(754 477) scale(.46)"><Transformer x={0} label=""/></g>
        <Line points={feeder} energize={feederOn}/>
      </g>
      <g opacity={localSet}>
        <g transform="translate(837 714) scale(.31)"><Transformer x={0} label=""/></g>
        {service.map((spans,i)=><Line points={spans} key={i} energize={localOn}/>)}
      </g>
      {town.map(([x,y,s],i)=>{
        const light = homes ? (i<2 ? smoothStep(growth*2) : smoothStep(load*2.2-i*.16)) : 0;
        return <g key={i}>
          <ellipse cx={x-2} cy={y+8} rx={196*s} ry={26*s} fill="#243b3e" opacity=".32"/>
          <g transform={`translate(${x} ${y-805*s}) scale(${s})`}><House x={0} active={light}/></g>
        </g>;
      })}
    </g>
  </svg>;
}
