import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {useLayoutEffect, useMemo} from 'react';
import {
  BufferGeometry, CatmullRomCurve3, Color, DoubleSide, Float32BufferAttribute,
  OrthographicCamera, Quaternion, Vector3,
} from 'three';
import {loopPhase, smoothStep} from '../../illustration';

type Point = [number, number, number];
export type Mode = 'pump' | 'hold' | 'generate';
export type ModelState = {
  time: number;
  mode: Mode;
  close: number;
  viewSwing: number;
  focusUpper: number;
  night: number;
  charge: number;
  battery: number;
  batteryFlow: number;
  waterCapacity: number;
  highlight: number;
};

export const stageWidth = 976;
export const stageHeight = 1112;
const TAU = 2 * Math.PI;
const upper = {x: -4.2, z: -1.32, width: 2.50, depth: 1.30, level: 3.88};
const lower = {x: 4.1, z: .66, width: 2.45, depth: 1.48, level: .73};
const powerhouse: Point = [.55, .91, .94];
const scale = .52;

const point = (x: number, y: number, z: number) => new Vector3(x, y, z);
const curve = (points: Point[]) => new CatmullRomCurve3(points.map(p => point(...p)), false, 'centripetal');
const highRoute: Point[] = [
  [-3.44, 3.65, -.82], [-2.80, 3.67, -.64], [-2.24, 3.58, -.31], [-1.71, 3.25, .04],
  [-1.17, 2.69, .36], [-.60, 1.58, .69], [-.13, .69, .94],
];
const lowRoute: Point[] = [
  [.55, .20, .94], [.71, .09, .97], [1.15, .14, 1.03], [1.85, .39, 1.06], [3.38, .52, 1.35],
];
const high = curve(highRoute);
const low = curve(lowRoute);
const rotorConnector = curve([[-.13,.69,.94], [.26,.69,.94], [.55,.65,.94], [.55,.39,.94], [.55,.20,.94]]);
const externalLine = curve([
  [-.05, 1.5, 1.49], [-.35, 1.36, 1.88], [1.62, 1.29, 2.10], [2.82, 2.09, 2.84],
  [4.32, 1.94, 3.42], [6.43, 2.16, 3.61], [7.64, 2.31, 3.70],
]);
const batteryLine = curve([[4.01,1.20,3.36], [4.25,1.45,3.47], [4.71,1.59,3.65], [5.17,1.98,3.55]]);

function zone(x: number, z: number, lake: typeof upper) {
  return Math.hypot((x - lake.x) / lake.width, (z - lake.z) / lake.depth);
}
function hill(x: number, z: number) {
  const rockBase = .82 + 3.40 * smoothStep((.85 - x) / 6.33);
  const ripple = .16 * Math.sin(x * 2.26 + z * .42) + .13 * Math.cos(z * 2.25 - x * .8);
  const ridge = .55 * Math.exp(-((z + 2.69) ** 2) / .8) * (.48 + .52 * Math.sin(x * 1.95) ** 2);
  let height = rockBase + ripple + ridge;
  for (const lake of [upper, lower]) {
    const d = zone(x,z,lake);
    // Each reservoir is recessed into its basin and is surrounded by a rim.
    const basin = lake.level - .28 + .67 * smoothStep((d - .78) / .28);
    height += (basin - height) * (1 - smoothStep((d - 1.00) / .38));
  }
  const route = [...highRoute, ...lowRoute];
  for (const [px, py, pz] of route) {
    const near = Math.hypot((x - px) * .82, (z - pz) * 1.14);
    if (near < .92) height -= Math.max(0, height - py + .21) * (1 - smoothStep((near - .37) / .55));
  }
  return height;
}

const landColor = (x: number, y: number, z: number) => {
  const mix = .45 + .27 * Math.sin(x * 3.5 + z * 1.8) + .2 * Math.cos(z * 4 - x * 1.5);
  const nearReservoir = [upper, lower].some(lake => zone(x,z,lake) > .82 && zone(x,z,lake) < 1.19);
  return new Color(nearReservoir ? '#96805c' : y > 3.45 ? '#77884e' : '#386850')
    .lerp(new Color(nearReservoir ? '#d0b47b' : '#9abd77'), mix * .78);
};

function terrainGeometry() {
  const nx = 86;
  const nz = 48;
  const vertices: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];
  const put = (x: number, y: number, z: number, color: Color) => {
    vertices.push(x, y, z);
    colors.push(color.r, color.g, color.b);
  };
  const X = (i: number) => -7.7 + i / nx * 15.4;
  const Z = (j: number) => -3.65 + j / nz * 7.9;
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) {
    const x = X(i);
    const z = Z(j);
    const y = hill(x,z);
    const color = landColor(x,y,z);
    if (j === nz || j === 0 || i === nx || i === 0) color.multiplyScalar(.88);
    put(x,y,z,color);
    if (j < nz && i < nx) {
      const v = j * (nx + 1) + i;
      const below = v + nx + 1;
      indices.push(v, below, v + 1, v + 1, below, below + 1);
    }
  }
  const edges = [
    Array.from({length:nx+1}, (_, i) => [X(i), Z(nz)]),
    Array.from({length:nx+1}, (_, i) => [X(nx-i), Z(0)]),
    Array.from({length:nz+1}, (_, i) => [X(0), Z(i)]),
    Array.from({length:nz+1}, (_, i) => [X(nx), Z(nz-i)]),
  ];
  for (const edge of edges) {
    const first = vertices.length / 3;
    for (const [i,[x,z]] of edge.entries()) {
      const height = hill(x,z);
      const front = z > 3.9;
      const shadow = .90 + .08 * Math.sin(i * 1.28);
      put(x, height, z, landColor(x,height,z).multiplyScalar(.77));
      put(x, .62 * height - .42, z, new Color(front ? '#877668' : '#655c52').multiplyScalar(shadow));
      put(x, .25 * height - .90, z, new Color(front ? '#63575b' : '#514c50').multiplyScalar(shadow));
      put(x, -1.48, z, new Color('#3e5053').multiplyScalar(shadow));
      if (i < edge.length - 1) for (let band = 0; band < 3; band++) {
        const v = first + i * 4 + band;
        indices.push(v, v + 1, v + 4, v + 1, v + 5, v + 4);
      }
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(vertices,3));
  geometry.setAttribute('color', new Float32BufferAttribute(colors,3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

function Block({at, size, color, metal = 0}: {at:Point; size:Point; color:string; metal?:number}) {
  return <mesh position={at}><boxGeometry args={size}/><meshStandardMaterial color={color} metalness={metal} roughness={.68}/></mesh>;
}

function Tube({path, radius, color, opacity=1}: {path:CatmullRomCurve3;radius:number;color:string;opacity?:number}) {
  return <mesh>
    <tubeGeometry args={[path, 40, radius, 12, false]}/>
    <meshStandardMaterial color={color} side={DoubleSide} transparent={opacity < 1} opacity={opacity}
      depthWrite={opacity === 1} roughness={.43} metalness={.21}/>
  </mesh>;
}

function Trail({path, time, direction, water, count=15, rate=2.7, size=1, bias=0}: {
  path: CatmullRomCurve3; time:number; direction:number; water:boolean; count?:number; rate?:number; size?:number; bias?:number;
}) {
  const radius = (water ? .062 : .075) * size;
  const progress = loopPhase(time,rate,bias);
  return <group>
    {Array.from({length:count}, (_,i) => {
      const u = (progress + i/count) % 1;
      const f = direction > 0 ? u : 1-u;
      const p = path.getPointAt(f);
      const tangent = path.getTangentAt(f);
      const color = water ? (i % 3 ? '#7ce9ff' : '#d7fbff') : (i % 3 ? '#ffbd5d' : '#fff1a8');
      return <mesh key={i} position={p} quaternion={trailRotation(tangent)}
        scale={[1,water?2.4:1.5,1]}>
        <sphereGeometry args={[radius,8,6]}/><meshBasicMaterial color={color}/>
      </mesh>;
    })}
  </group>;
}

function trailRotation(direction: Vector3) {
  return new Quaternion().setFromUnitVectors(point(0,1,0), direction);
}

function DirectionMarkers({time, direction}: {time:number;direction:number}) {
  return <group>
    {[.26,.47,.67,.83].map((progress,i)=>{
      const f = progress + .026*Math.sin(time*3 + i);
      const position = high.getPointAt(f);
      position.z += .17;
      const tangent = high.getTangentAt(f).multiplyScalar(direction);
      return <mesh key={progress} position={position} quaternion={trailRotation(tangent)}>
        <coneGeometry args={[.105,.29,12]}/>
        <meshBasicMaterial color={i%2?'#b4feff':'#8cf0ff'}/>
      </mesh>;
    })}
  </group>;
}

function Lake({basin, time, value, night, active, capacity=0}: {
  basin:typeof upper;time:number;value:number;night:number;active:boolean;capacity?:number;
}) {
  const level = basin.level + .13 * value;
  const color = new Color('#579eb6').lerp(new Color('#23556e'),night * .83);
  return <group position={[basin.x, level, basin.z]} scale={[basin.width*.98,1,basin.depth*.98]}>
    <mesh rotation={[-Math.PI/2,0,0]}><circleGeometry args={[1,70]}/>
      <meshStandardMaterial color={color} roughness={.36} metalness={.12}
        emissive="#3590ad" emissiveIntensity={.11 + night * .11} side={DoubleSide}/></mesh>
    {capacity > .001 && <mesh rotation={[-Math.PI/2,0,0]} position={[0,.008,0]}>
      <circleGeometry args={[.85,64]}/>
      <meshBasicMaterial color="#74e3dc" opacity={capacity*.45} transparent depthWrite={false} side={DoubleSide}/>
    </mesh>}
    {Array.from({length:15},(_,i)=>{
      const z = -.77 + i * .108;
      const p = loopPhase(time,3.6,i*.135);
      return <mesh key={i} position={[.19*Math.sin(i*1.72)+p*.21-.10,.013,z]}
        scale={[(.25+Math.sin(i+1)**2*.50) * Math.sqrt(1-z*z),1,1]}>
        <boxGeometry args={[1,.014,.010 + (i%3)*.006]}/>
        <meshBasicMaterial color={i%4 ? '#a0e6dd' : '#ecffee'} opacity={.10+.24*Math.sin(p*Math.PI)} transparent depthWrite={false}/>
      </mesh>;
    })}
    {active && [0,.30,.60].map((offset,i)=>{
      const p=loopPhase(time,1.38,offset);
      return <mesh key={offset} position={[basin===upper?.64:-.48,.027,basin===upper?.21:.42]}
        rotation={[-Math.PI/2,0,0]}>
        <ringGeometry args={[.05+p*.30,.058+p*.32,28]}/>
        <meshBasicMaterial color={i%2?'#a5ffff':'#e5ffef'} opacity={(1-p)*.70} transparent depthWrite={false}
          side={DoubleSide}/>
      </mesh>;
    })}
  </group>;
}

const foliage = ['#255541','#467150','#548751','#3e7659','#777f4c'];
function Trees({state}: {state:ModelState}) {
  const coordinates = [
    [-7.1,-1.6],[-6.9,.35],[-6.25,1.5],[-5.75,1],[-5.15,1.32],[-4.55,2.45],[-3.92,2.82],
    [-3.43,1.84],[-2.82,2.52],[-2.32,3.55],[-6.75,2.85],[-5.96,3.26],[-4.91,-3.07],[-3.75,-3.1],
    [-2.68,-2.93],[-1.82,-2.52],[-1.11,-2.68],[-.50,-1.9],[.22,-2.75],[1.13,-1.63],[1.72,-2.21],
    [2.60,-2.54],[3.59,-2.52],[4.56,-2.66],[5.11,-1.94],[6.4,-2.21],[7.03,-1.71],
    [6.57,-.29],[7.16,1.28],[6.66,2.29],[4.65,3.01],[3.47,2.94],[-7.4,-2.79],
  ];
  return <group>
    {coordinates.map(([x,z],i)=>{
      const height = .58 + .43 * Math.sin(i*1.67+1)**2;
      return <group key={i} position={[x,hill(x,z),z]} scale={height}
        rotation={[.03*Math.sin(state.time*1.6+i),i*.4,.045*Math.sin(state.time*1.3+i)]}>
        <mesh position={[0,.23,0]}><cylinderGeometry args={[.024,.044,.46,6]}/><meshStandardMaterial color="#765545"/></mesh>
        {[.40,.59,.78].map((y,n)=><mesh key={y} position={[0,y,0]}>
          <coneGeometry args={[.26-n*.06,.46-n*.055,6]}/>
          <meshStandardMaterial color={foliage[(i+n)%foliage.length]} roughness={.91}/>
        </mesh>)}
      </group>;
    })}
  </group>;
}

function Tower({x,z,height}: {x:number;z:number;height:number}) {
  const h = hill(x,z);
  const leg: Point = [.11,height,.12];
  return <group position={[x,h,z]}>
    {[-1,1].map(side=><group key={side}>
      <mesh position={[side*.125,height*.5,0]} rotation={[0,0,side*.132]}>
        <boxGeometry args={[.05,height,.07]}/><meshStandardMaterial color="#657b77" roughness={.7}/>
      </mesh>
      <Block at={[side*.24,height*.82,0]} size={[.47,.05,.10]} color="#9cae9d"/>
      <Block at={[side*.38,height*.71,0]} size={[.045,.15,.051]} color="#e1dbac"/>
    </group>)}
    {[.25,.47,.68].map(p=><Block key={p} at={[0,height*p,.01]} size={[.32,.043,.071]} color="#93aa9d"/>)}
    <Block at={leg} size={[.28,.05,.08]} color="#859b92"/>
  </group>;
}

function SolarField({state}: {state:ModelState}) {
  return <group>
    {Array.from({length:10},(_,i)=>{
      const x=1.75+(i%5)*.56;
      const z=-2.66+Math.floor(i/5)*.57;
      const y=hill(x,z);
      return <group key={i} position={[x,y+.12,z]}>
        <Block at={[0,.04,0]} size={[.045,.24,.046]} color="#8b938b"/>
        <group position={[0,.17,0]} rotation={[-.92,0,0]}>
          <Block at={[0,0,0]} size={[.49,.34,.04]} color="#b3c5bd"/>
          {[0,1,2].map(row=><Block key={row} at={[0,(row-1)*.103,.026]}
            size={[.442,.086,.013]} color={state.night>.6?'#3a5968':'#2e6a9e'}/>)}
        </group>
      </group>;
    })}
  </group>;
}

function Town({state}: {state:ModelState}) {
  return <group>
    {Array.from({length:7},(_,i)=>{
      const x=4.67+(i%4)*.56;
      const z=-2.36+Math.floor(i/4)*.52;
      const y=hill(x,z)+.02;
      const lit = smoothStep((state.night-i*.057-.17)/.35);
      return <group key={i} position={[x,y,z]} scale={[1,1+ (i%3)*.13,1]}>
        <Block at={[0,.15,0]} size={[.41,.30,.34]} color={i%2?'#c9cfc0':'#e0c6a8'}/>
        <mesh position={[0,.39,0]} rotation={[0,Math.PI/4,0]}><coneGeometry args={[.30,.21,4]}/>
          <meshStandardMaterial color={i%3?'#9b634b':'#64797e'}/></mesh>
        <mesh position={[.07,.18,.175]}><boxGeometry args={[.07,.102,.013]}/>
          <meshStandardMaterial color="#805e47" emissive="#ffbd5d" emissiveIntensity={lit*2.2}/></mesh>
        <Block at={[-.09,.08,.177]} size={[.08,.15,.013]} color="#56706a"/>
      </group>;
    })}
  </group>;
}

function RiverMachine({state}: {state:ModelState}) {
  const spin = state.time * (state.mode==='hold' ? 0 : state.mode==='pump' ? 4.5 : -4.3);
  const cut = smoothStep((state.close-.16)/.72);
  return <group position={powerhouse} scale={scale}>
    <Block at={[.09,-1.43,-.06]} size={[3.95,.20,2.73]} color="#bba489"/>
    <Block at={[.15,-.09,-1.35]} size={[3.85,2.73,.19]} color="#7e8e7d"/>
    {[-1.69,1.79].map(side=><Block key={side} at={[side,-.21,-.68]} size={[.15,2.41,1.30]} color="#97a58b"/>)}
    <mesh position={[0,1.15,0]}>
      <cylinderGeometry args={[.83,.89,.49,38,1,true,Math.PI*.46,Math.PI*1.42]}/>
      <meshStandardMaterial color="#7a9f9e" metalness={.38} roughness={.41} side={DoubleSide}/>
    </mesh>
    <mesh position={[0,1.41,0]} rotation={[-Math.PI/2,0,0]}>
      <ringGeometry args={[.58,.83,40,1,-Math.PI*.57,Math.PI*1.60]}/>
      <meshStandardMaterial color="#c3d8cb" metalness={.35} side={DoubleSide}/>
    </mesh>
    <mesh position={[0,1.14,0]}><cylinderGeometry args={[.43,.43,.46,30]}/>
      <meshStandardMaterial color="#e2af60" metalness={.29} roughness={.52}/></mesh>
    <group rotation={[0,spin,0]}>
      {Array.from({length:10},(_,i)=><group key={i} rotation={[0,i*TAU/10,0]}>
        <Block at={[.43,1.16,0]} size={[.13,.41,.11]} color={i%2?'#ffd18b':'#ab795a'}/>
        <Block at={[.35,-.38,.06]} size={[.40,.16,.16]} color={i%3?'#c6e2db':'#529da7'} metal={.24}/>
      </group>)}
      <mesh position={[0,.35,0]}><cylinderGeometry args={[.135,.135,1.44,22]}/>
        <meshStandardMaterial color="#c1d8d3" metalness={.59} roughness={.40}/></mesh>
      <mesh position={[0,-.40,0]}><cylinderGeometry args={[.27,.35,.30,26]}/>
        <meshStandardMaterial color="#77a4a9" metalness={.37}/></mesh>
    </group>
    <mesh rotation={[-Math.PI/2,0,Math.PI*.13]} position={[0,-.41,0]}>
      <torusGeometry args={[.67,.22,16,40,Math.PI*1.57]}/>
      <meshStandardMaterial color="#3b8997" metalness={.23} roughness={.49} transparent opacity={.88-.23*cut}/>
    </mesh>
    <mesh position={[0,-.91,0]}><cylinderGeometry args={[.29,.45,.63,22,1,true]}/>
      <meshStandardMaterial color="#5ba4b3" side={DoubleSide} transparent opacity={.49} depthWrite={false}/></mesh>
    {state.mode!=='hold' && <mesh position={[0,-.54,0]} rotation={[-Math.PI/2,0,0]}>
      <ringGeometry args={[.79,.83+state.highlight*.04,42]}/>
      <meshBasicMaterial color={state.mode==='pump'?'#83d9f2':'#84e4d2'} opacity={.43+.16*Math.sin(spin)} transparent side={DoubleSide}/>
    </mesh>}
    <Block at={[.78,-.01,-.69]} size={[.55,.83,.48]} color="#e9b678"/>
    <Block at={[.79,.19,-.43]} size={[.25,.17,.025]} color="#526d65"/>
    <Block at={[-1.06,-.08,-.66]} size={[.57,.80,.46]} color="#527e80"/>
    <Block at={[-1.04,.07,-.407]} size={[.21,.10,.026]} color="#9ee0b9"/>
    <mesh position={[-1.57*cut,1.72+cut*.22,-cut*.46]}>
      <boxGeometry args={[3.78,.19,2.80]}/>
      <meshStandardMaterial color="#aeb8a3" transparent opacity={1-cut*.78} depthWrite={cut<.25}/>
    </mesh>
    {[-1.8,1.80].map(x=><Block at={[x,1.29,-.21]} size={[.13,.12,2.29]} color="#607c78" key={x}/>)}
  </group>;
}

function Batteries({state}: {state:ModelState}) {
  return <group position={[3.96,-.11 + state.battery*.95,2.90]} scale={.45+.55*state.battery}>
    <Block at={[.35,-.25,-.12]} size={[2.7,.17,1.31]} color="#a6bbad"/>
    {[0,1,2].map(i=><group key={i} position={[-.62+i*.89,0,0]}>
      <Block at={[0,.35,0]} size={[.80,.94,.74]} color={i%2?'#c5d9d1':'#d4e2d5'}/>
      <Block at={[0,.87,0]} size={[.81,.08,.79]} color="#628c88"/>
      <Block at={[.17,.36,.386]} size={[.32,.70,.035]} color="#6c9290"/>
      {[0,1,2,3].map(j=><Block at={[.15,.18+j*.10,.408]} size={[.22,.029,.016]} color="#466c6b" key={j}/>)}
      <mesh position={[-.19,.62,.383]}><sphereGeometry args={[.047,8,6]}/>
        <meshBasicMaterial color={Math.sin(state.time*3+i)>.07?'#e7d16c':'#61bb9b'}/></mesh>
    </group>)}
  </group>;
}

export function stageCamera(state:ModelState) {
  const close = state.close;
  const width = 17.25 - close*11.95 - state.focusUpper*1.3;
  const height = width*stageHeight/stageWidth;
  const target = point(.09+close*.42-state.focusUpper*1.25,.95+close*.21+state.focusUpper*.78,.07+close*.82);
  const camera = new OrthographicCamera(-width/2,width/2,height/2,-height/2,.1,100);
  camera.position.copy(target).add(point(4.2 - close*2.25 + state.viewSwing*4.1, 8.6-close*2.55, 18.7));
  camera.lookAt(target);
  camera.updateMatrixWorld();
  return camera;
}

export function screenPosition(camera:OrthographicCamera, location:Point) {
  const p = point(...location).project(camera);
  return {x:(p.x*.5+.5)*stageWidth, y:(.5-p.y*.5)*stageHeight};
}

export const anchors = {
  upper: [-4.20,3.93,-1.36] as Point, lower:[4.42,.73,1.26] as Point,
  motor:[.55,1.56,.95] as Point, axle:[.55,1.12,.95] as Point, runner:[.55,.68,.95] as Point,
  battery:[4.27,1.35,2.9] as Point, plant:[.55,1.46,.95] as Point,
};

function SyncCamera({view}: {view:OrthographicCamera}) {
  const camera = useThree(s => s.camera) as OrthographicCamera;
  useLayoutEffect(()=>{
    camera.copy(view);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
  },[camera,view]);
  return null;
}

export function HydroModel({state, view}: {state:ModelState;view:OrthographicCamera}) {
  const geometry = useMemo(terrainGeometry,[]);
  const centerReveal = state.close>.35;
  const waterDirection = state.mode==='pump' ? -1:1;
  return <ThreeCanvas width={stageWidth} height={stageHeight} orthographic gl={{alpha:true,antialias:true}}>
    <SyncCamera view={view}/>
    <ambientLight intensity={1.18 - state.night*.37} color={new Color('#f0f4dc').lerp(new Color('#abcdf1'),state.night)}/>
    <directionalLight position={[-6,10,9]} intensity={2.0-state.night*.84}
      color={new Color('#ffe7b6').lerp(new Color('#b4d8ff'),state.night)}/>
    <directionalLight position={[8,2,-8]} intensity={1.0} color="#b6eada"/>
    <mesh position={[0,-1.52,.29]}>
      <boxGeometry args={[15.55,.18,8.06]}/><meshStandardMaterial color="#334f56" roughness={.76}/>
    </mesh>
    <mesh geometry={geometry}><meshStandardMaterial vertexColors side={DoubleSide} roughness={.86}/></mesh>
    <Lake basin={upper} time={state.time} value={state.charge-.50} night={state.night} active={state.mode==='pump'}
      capacity={state.waterCapacity}/>
    <Lake basin={lower} time={state.time+.27} value={.50-state.charge} night={state.night} active={state.mode==='generate'}/>
    <Trees state={state}/>
    <SolarField state={state}/>
    <Town state={state}/>
    <Tower x={2.82} z={2.84} height={1.30}/>
    <Tower x={6.43} z={3.61} height={1.41}/>
    <Tube path={externalLine} radius={.021} color="#d4bc89"/>
    <Tube path={high} radius={.182} color="#3b6474" opacity={.62}/>
    <Tube path={low} radius={.162} color="#3b6474" opacity={.62}/>
    {[highRoute[0],lowRoute.at(-1)!].map(([x,y,z],i)=><Block key={i} at={[x+(i?-1:1)*.12,y-.13,z]}
      size={[.36,.52,.64]} color="#c5c5a7"/>)}
    <RiverMachine state={state}/>
    {state.battery>.015 && <Batteries state={state}/>}
    {state.battery>.88 && <>
      <Tube path={batteryLine} radius={.025} color="#ecd2a3"/>
      {state.batteryFlow!==0 && <Trail path={batteryLine} time={state.time} direction={state.batteryFlow}
        water={false} rate={1.6} count={7} size={.7}/>}
    </>}
    {state.mode!=='hold' && <>
      <Trail path={high} time={state.time} direction={waterDirection} water rate={2.55}/>
      <DirectionMarkers time={state.time} direction={waterDirection}/>
      <Trail path={low} time={state.time} direction={waterDirection} water rate={1.64} count={9}/>
      {centerReveal && <Trail path={rotorConnector} time={state.time} direction={waterDirection} water rate={1.14} count={7} size={.61}/>}
      <Trail path={externalLine} time={state.time} direction={state.mode==='pump'?-1:1} water={false}
        rate={3.05} count={16}/>
    </>}
  </ThreeCanvas>;
}
