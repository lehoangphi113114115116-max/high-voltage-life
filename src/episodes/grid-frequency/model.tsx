import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {useLayoutEffect, useMemo, useRef} from 'react';
import {
  BoxGeometry, BufferGeometry, CatmullRomCurve3, Color, CylinderGeometry, DoubleSide,
  Float32BufferAttribute, InstancedMesh, Matrix4, MeshStandardMaterial, Object3D, OrthographicCamera, PerspectiveCamera,
  TubeGeometry, Vector3,
} from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {smoothStep} from '../../illustration';
import {stageHeight, stageWidth} from '../pumped-storage/hydro-model';

export type Point = [number, number, number];
export const places = {
  dam: [-5.05,2.35,-.48], hydro: [-2.7,1.66,0],
  rotor: [-2.7,2.06,0], gate: [-2.7,.88,0], governor: [-1.45,1.15,.3],
  stepUp: [-.62,.65,3.1], line: [2.15,2.0,3.08], station: [5.25,.62,3.1],
  city: [8.3,1.0,.68], industry: [5.95,.97,-2.8], control: [.48,.94,-1.75],
  reserve: [2.22,.88,-3.94], lost: [-.54,.99,-4.1], battery: [4.33,.72,-1.6],
  feeder: [6.15,.58,1.89], cut: [8.84,.65,2.84],
} satisfies Record<string,Point>;
export type Place = keyof typeof places;
type Route = CatmullRomCurve3;
type GridCamera = OrthographicCamera | PerspectiveCamera;
type Viewport = {width:number;height:number};
const standardViewport:Viewport = {width:stageWidth,height:stageHeight};
const V = (p:Point) => new Vector3(...p);
const route = (p:Point[]):Route => new CatmullRomCurve3(p.map(V),false,'centripetal');
const paths = {
  intake:route([[-7,2.06,-.55],[-5.35,2.1,-.60],[-4.35,1.39,-.47],[-3.30,.9,-.12],[-2.7,.88,0]]),
  tail:route([[-2.7,.88,0],[-2.70,.39,0],[-2.15,.15,-.38],[-1.1,.12,-.63],[.35,.1,-.65],[2.5,.10,-.81],[5.8,.09,-.62],[9.55,.07,-.65],[11.6,.07,-.43]]),
  up:route([[-2.30,1.40,.63],[-1.40,1.03,1.56],[-.62,1.08,3.1]]),
  trunk:route([[-.62,1.09,3.1],[1.10,2.23,3.1],[2.24,1.93,3.1],[3.24,2.19,3.1],[4.38,1.79,3.1],[5.25,1.12,3.1]]),
  distribution:route([[5.25,1.1,3.1],[6.15,.72,1.89],[7.3,.68,.68],[8.3,.73,.68],[10.4,.67,.62]]),
  feeder:route([[6.15,.65,1.89],[7.1,.66,2.87],[8.84,.62,2.84],[10.0,.61,2.85]]),
  industry:route([[5.22,.68,3.12],[5.67,.64,.04],[5.95,.87,-2.8]]),
  lost:route([[-.54,.96,-4.1],[-.38,.75,-2.7],[-.4,.19,.2],[-.62,.94,3.1]]),
  reserve:route([[2.22,.92,-3.94],[2.1,.52,-1.21],[.84,.29,1.13],[-.62,.94,3.1]]),
  battery:route([[4.33,.75,-1.6],[3.95,.44,-.15],[2.83,.46,1.55],[3.24,2.1,3.1]]),
  sensor:route([[-2.7,2.36,0],[-2.15,2.22,.12],[-1.75,1.64,.25],[-1.45,1.22,.30]]),
  governor:route([[-1.45,1.18,.30],[-1.7,1.01,.38],[-2.12,1.01,.37]]),
  control:route([[.48,1.05,-1.75],[-.36,1.66,-1.18],[-1.45,1.18,.30]]),
  controlOther:route([[.48,1.05,-1.75],[1.34,1.33,-2.78],[2.22,1.01,-3.94]]),
};

const PALETTE = {
  ivory:'#e4dcc5', cream:'#eee5ce', slate:'#3b6069', blue:'#4c8291',
  steel:'#809b9b', dark:'#254d5a', gold:'#e9ae58', roof:'#b46d54',
  roof2:'#4c7781', glass:'#8fc9c6', window:'#527b83', road:'#54736b',
  line:'#a7baad', white:'#fbebcb', green:'#507f53', leaf:'#80a36e',
};
type Maker = ReturnType<typeof makeGeometry>;
function makeGeometry() {
  const groups = new Map<string,BufferGeometry[]>();
  const place = (geo:BufferGeometry,p:Point,color:string,rot:Point) => {
    geo.rotateX(rot[0]).rotateY(rot[1]).rotateZ(rot[2]).translate(...p);
    if (!groups.has(color)) groups.set(color,[]);
    groups.get(color)!.push(geo);
  };
  return {
    box(p:Point,s:Point,color:string,rot:Point=[0,0,0]) {place(new BoxGeometry(...s),p,color,rot);},
    cyl(p:Point,r1:number,r2:number,h:number,color:string,rot:Point=[0,0,0],segments=12) {
      place(new CylinderGeometry(r1,r2,h,segments),p,color,rot);
    },
    tube(points:Point[],r:number,color:string,s=16) {
      place(new TubeGeometry(route(points),s,r,5,false),[0,0,0],color,[0,0,0]);
    },
    strut(a:Point,b:Point,thickness:number,color:string) {
      const u=V(a), v=V(b), mid=u.clone().lerp(v,.5);
      const geo=new BoxGeometry(thickness,u.distanceTo(v),thickness);
      geo.applyMatrix4(new Matrix4().makeRotationFromQuaternion(new Object3D().quaternion.setFromUnitVectors(
        new Vector3(0,1,0),v.sub(u).normalize())));
      place(geo,mid.toArray() as Point,color,[0,0,0]);
    },
    finish() {
      return [...groups].flatMap(([color,geo])=>{
        // Tubes and solids have the same indexed attributes.
        const merged=mergeGeometries(geo);
        for(const shape of geo) shape.dispose();
        return merged ? [{color,geometry:merged}] : [];
      });
    },
  };
}

function landHeight(x:number,z:number) {
  const bank = Math.exp(-((x+7.9)**2/12 + (z+3.4)**2/14));
  const foothill = Math.exp(-((x+4.0)**2/3 + (z+4.7)**2/6));
  const base = .035 + .075*Math.sin(.7*x+z)*Math.cos(z*.7-x*.2);
  return base + 2.96*bank*smoothStep((-.95-z)/2) + 1.85*foothill + .15*smoothStep((x-5)/5)*Math.sin(z*1.38)**2;
}

function ground() {
  const geo=new BufferGeometry();
  const v:number[]=[], c:number[]=[], ix:number[]=[];
  for(let row=0;row<=36;row++)for(let col=0;col<=64;col++){
    const x=-11.2+col*.38,z=-6.9+row*.36;
    const y=landHeight(x,z);
    const shade=.48+.29*Math.sin(x*1.91-z*.53)+.14*Math.cos(z*2.43-x*.2);
    const color=new Color('#4e7e56').lerp(new Color(y>1.4?'#a2ac6d':'#95b271'),shade);
    v.push(x,y,z);c.push(color.r,color.g,color.b);
    if(row<36&&col<64){
      const k=row*65+col;
      ix.push(k,k+65,k+1,k+1,k+65,k+66);
    }
  }
  geo.setAttribute('position',new Float32BufferAttribute(v,3));
  geo.setAttribute('color',new Float32BufferAttribute(c,3));
  geo.setIndex(ix);
  geo.computeVertexNormals();
  return geo;
}

function tower(m:Maker,x:number,z:number,h:number) {
  for (const u of [-1,1]) for (const w of [-1,1]) {
    m.strut([x+u*.37,.12,z+w*.33],[x+u*.13,h,z+w*.13],.059,PALETTE.steel);
    m.strut([x+u*.35,.22,z+w*.34],[x-u*.25,h*.44,z+w*.26],.029,PALETTE.slate);
    m.strut([x+u*.27,h*.43,z+w*.25],[x-u*.18,h*.72,z+w*.18],.027,PALETTE.slate);
    m.box([x+u*.37,.10,z+w*.33],[.18,.15,.18],PALETTE.ivory);
  }
  for(let row=0;row<3;row++){
    const y=h-.17-row*.32;
    m.box([x,y,z],[.45,.055,1.72-row*.20],PALETTE.steel);
    for(const s of [-1,1]){
      m.strut([x,y+.20,z],[x,y,z+s*(.78-row*.10)],.032,PALETTE.steel);
      m.cyl([x,y-.095,z+s*(.72-row*.10)],.038,.048,.18,PALETTE.white);
    }
  }
}

function transformer(m:Maker,x:number,z:number,scale:number) {
  m.box([x,.17,z],[1.30*scale,.17,1.0*scale],PALETTE.ivory);
  m.box([x,.49*scale+.16,z],[.94*scale,.65*scale,.69*scale],PALETTE.slate);
  for(const s of [-1,1])for(let i=0;i<7;i++)
    m.box([x+(i-3)*.111*scale,.49*scale+.16,z+s*.39*scale],[.058*scale,.55*scale,.125*scale],PALETTE.steel);
  m.cyl([x,.83*scale+.16,z-.33*scale],.12*scale,.12*scale,.85*scale,PALETTE.steel,[0,0,Math.PI/2]);
  for(let i=-1;i<=1;i++){
    m.cyl([x+i*.27*scale,.99*scale+.16,z+.13*scale],.046*scale,.066*scale,.33*scale,PALETTE.dark);
    for(let j=0;j<4;j++)m.cyl([x+i*.27*scale,(.87+j*.065)*scale+.16,z+.13*scale],.083*scale,.083*scale,.029*scale,PALETTE.white);
  }
}

function city(m:Maker) {
  m.box([8.85,.135,.76],[5.0,.13,5.3],PALETTE.road);
  for(const z of [-1.44,.21,1.95,3.22]){
    m.box([8.63,.214,z],[4.72,.045,.095],PALETTE.ivory);
    for(let i=0;i<8;i++)m.box([6.63+i*.53,.24,z],[.19,.014,.028],PALETTE.white);
  }
  for(let i=0;i<20;i++){
    const row=Math.floor(i/5), col=i%5;
    const x=6.88+col*.89, z=-1.04+row*1.28, height=.57+(i*7%9)*.12;
    const wall=[PALETTE.ivory,'#d3a684','#c9d1bc','#dcc39f'][i%4];
    m.box([x,.23+height/2,z],[.63,height,.69],wall);
    m.box([x,.25+height,z],[.74,.12,.77],i%4===0?PALETTE.roof:PALETTE.roof2);
    m.box([x,.30+height,z-.29],[.64,.135,.06],PALETTE.steel);
    for(let j=0;j<Math.floor(height/.22);j++)for(const w of [-1,1]){
      m.box([x+w*.15,.39+j*.205,z+.351],[.12,.092,.018],PALETTE.window);
      m.box([x+.321,.39+j*.205,z+w*.16],[.018,.094,.12],PALETTE.glass);
    }
    m.box([x-.14,.31,z+.356],[.14,.17,.023],PALETTE.dark);
    m.box([x+.15,.37+height*.49,z+.371],[.19,.126,.11],PALETTE.white);
    m.cyl([x+.15,.37+height*.49,z+.428],.047,.047,.014,PALETTE.dark,[Math.PI/2,0,0]);
  }
}

function industry(m:Maker) {
  for (const [x,z,roof] of [[5.75,-3,PALETTE.roof2],[2.17,-4.14,PALETTE.roof],[-.72,-4.34,PALETTE.slate]] as const) {
    m.box([x,.15,z],[2.05,.21,1.53],PALETTE.ivory);
    m.box([x,.56,z],[1.82,.69,1.33],'#b8c9bc');
    m.box([x,.94,z],[1.94,.10,1.44],roof);
    m.box([x+.24,.97,z],[.44,.13,1.19],PALETTE.glass);
    for(let i=0;i<6;i++){
      m.box([x+(i-2.5)*.25,.68,z+.68],[.16,.15,.028],PALETTE.dark);
      m.box([x+(i-2.5)*.25,.52,z+.695],[.17,.035,.07],PALETTE.steel);
    }
    for(const off of [-.55,.51]){
      m.cyl([x+off,1.09,z-.25],.112,.14,.34,PALETTE.steel);
      m.cyl([x+off,1.26,z-.25],.13,.13,.049,PALETTE.dark);
    }
  }
}

function siteGeometry() {
  const m=makeGeometry();
  m.box([.3,-.38,.15],[24.35,.58,13.05],PALETTE.slate);
  m.box([.30,-.69,.15],[23.95,.16,12.64],PALETTE.dark);
  const damX=-5.10, damZ=-.82;
  m.box([damX,1.10,damZ],[.79,2.29,4.42],PALETTE.ivory,[0,0,-.13]);
  m.box([damX-.13,2.28,damZ],[1.08,.165,4.59],PALETTE.cream);
  for(let i=0;i<8;i++){
    const z=damZ+(i-3.5)*.53;
    m.box([damX+.39,.84,z],[.25,1.48,.17],PALETTE.steel,[0,0,.09]);
    m.box([damX-.04,2.43,z],[.62,.035,.018],PALETTE.slate);
  }
  m.box([-6.67,1.32,-.73],[2.62,1.38,4.1],PALETTE.steel);
  m.box([-5.77,2.05,-.55],[.49,.27,.62],PALETTE.dark);
  m.box([-2.67,.27,.04],[2.58,.32,2.05],PALETTE.ivory);
  m.box([-2.67,1.46,-.86],[2.58,2.14,.16],PALETTE.blue);
  for(const x of [-3.82,-1.52]) m.box([x,1.14,-.48],[.18,1.64,.68],PALETTE.ivory);
  for(let i=0;i<3;i++)m.box([-3.72+i*.37,1.67,-.755],[.24,.51,.035],PALETTE.glass);
  m.tube([[-7,2.06,-.55],[-5.35,2.1,-.60],[-4.35,1.39,-.47],[-3.30,.9,-.12]],.17,PALETTE.blue,24);
  m.tube([[-2.6,.31,0],[-2.1,.17,-.32],[-1.38,.13,-.55]],.20,PALETTE.blue,16);
  for(let i=0;i<6;i++){
    const x=-4.88+i*.265;
    const y=1.79-i*.16;
    m.cyl([x,y,-.57+i*.09],.20,.20,.067,PALETTE.steel,[0,0,Math.PI/2]);
  }
  transformer(m,-.62,3.1,1);
  transformer(m,5.25,3.1,1.04);
  transformer(m,5.90,3.3,.69);
  for(const [x,z] of [[-.62,3.1],[5.25,3.1]]){
    m.box([x,.106,z],[2.03,.09,1.82],PALETTE.ivory);
    for(let k=0;k<8;k++){
      const xx=x+(k%4-1.5)*.52, zz=z+(k<4?-.82:.82);
      m.cyl([xx,.36,zz],.030,.038,.52,PALETTE.steel);
      if(k%3===0)m.box([xx,.47,zz],[.15,.11,.14],PALETTE.dark);
    }
    for(const side of [-1,1]) m.box([x,.54,z+side*.82],[1.58,.028,.027],PALETTE.steel);
  }
  tower(m,1.10,3.1,2.40);tower(m,3.24,3.1,2.36);
  for(let bank=-1;bank<=1;bank++)for(const side of [-1,1]){
    const z=3.1+side*(.70-.1*(bank+1)),lineY=2.11-.32*(bank+1);
    m.tube([[1.10,lineY,z],[2.12,lineY-.20,z],[3.24,lineY-.04,z]],.015,PALETTE.slate);
  }
  for(const p of [paths.up,paths.trunk,paths.distribution,paths.feeder,paths.industry,paths.battery,paths.lost,paths.reserve]){
    m.tube(p.getPoints(12).map(point=>point.toArray() as Point),.017,'#b9bc9a',22);
  }
  city(m);industry(m);
  m.box([.48,.22,-1.75],[1.80,.16,1.43],PALETTE.white);
  m.box([.48,.63,-1.75],[1.54,.71,1.22],PALETTE.slate);
  m.box([.48,1.0,-1.75],[1.66,.08,1.29],PALETTE.ivory);
  for(let i=0;i<5;i++)m.box([.48+(i-2)*.28,.66,-1.128],[.22,.24,.041],PALETTE.glass);
  m.cyl([.98,1.21,-1.83],.027,.037,.50,PALETTE.steel);
  for(let row=0;row<2;row++){
    const z=-1.74+row*.54;
    m.box([4.29,.30,z],[1.34,.36,.43],PALETTE.ivory);
    m.box([4.29,.49,z],[1.38,.07,.46],PALETTE.roof2);
    for(let j=0;j<7;j++)m.box([4.29+(j-3)*.148,.29,z+.227],[.055,.17,.026],PALETTE.slate);
  }
  m.box([4.75,.27,-.83],[.58,.37,.38],PALETTE.steel);
  for(let i=0;i<95;i++){
    const x=-10.4+(i*133%229)*.1,z=-6.1+(i*109%121)*.1;
    if((z>-2.1&&z<4.5&&x>-6) || (x<-5&&z>-2.8&&z<1.3) || (x>=-2&&x<6&&z>=-5&&z<-1))continue;
    const y=landHeight(x,z), h=.26+(i*11%13)*.032;
    m.cyl([x,y+h*.18,z],.025,.036,h*.58,PALETTE.roof,[0,0,0],5);
    m.cyl([x,y+h*.60,z],.018,h*.39,h, i%3===0?PALETTE.leaf:PALETTE.green,[0,i,0],6);
  }
  return m.finish();
}

const marker = new Object3D();
const pos = new Vector3();
function Beads({path,time,speed=1,amount=13,color,scale=1,active=true,opacity=1}:{
  path:Route;time:number;speed?:number;amount?:number;color:string;scale?:number;active?:boolean;opacity?:number;
}) {
  const ref=useRef<InstancedMesh>(null);
  useLayoutEffect(()=>{
    if(!ref.current||!active)return;
    for(let i=0;i<amount;i++){
      path.getPointAt((i/amount+(time*speed/path.getLength())%1+1)%1,pos);
      marker.position.copy(pos);
      marker.scale.setScalar(scale*(.82+.18*Math.sin(i*2.1+time*2.7)**2));
      marker.updateMatrix();
      ref.current.setMatrixAt(i,marker.matrix);
    }
    ref.current.instanceMatrix.needsUpdate=true;
  },[time,speed,amount,path,scale,active]);
  return <instancedMesh ref={ref} args={[undefined,undefined,amount]} frustumCulled={false} visible={active}>
    <sphereGeometry args={[.043,5,4]}/><meshBasicMaterial color={color} transparent={opacity<1} opacity={opacity} depthWrite={opacity>=1}/>
  </instancedMesh>;
}

function TankWater({time,shortfall}:{time:number;shortfall:number}) {
  const surface = useMemo(()=>new MeshStandardMaterial({color:'#378eac',metalness:.11,roughness:.42}),[]);
  return <>
    <mesh position={[-7.51,2.037,-.69]} material={surface}><boxGeometry args={[4.62,.09,4.13]}/></mesh>
    {Array.from({length:7},(_,i)=><mesh key={i} position={[-7.55+Math.sin(time*.52+i)*.72,2.09,-2.40+i*.50]}
        rotation={[0,.04*Math.sin(time+i),0]}>
      <boxGeometry args={[.60+i%3*.31,.010,.025]}/>
      <meshBasicMaterial color={i%2?'#8bdde4':'#67bacf'}/>
    </mesh>)}
    <mesh geometry={useMemo(()=>new TubeGeometry(paths.tail,38,.17,7,false),[])} material={surface} position={[0,-.065,0]}/>
    <Beads path={paths.tail} time={time} color="#b2f7f5" speed={1.46+shortfall*.5} amount={22} scale={.67}/>
  </>;
}

const tau = Math.PI*2;
function Metal({color,metalness=.22,opacity=1}:{color:string;metalness?:number;opacity?:number}) {
  return <meshStandardMaterial color={color} roughness={.47} metalness={metalness} opacity={opacity}
    transparent={opacity<1} side={DoubleSide} depthWrite={opacity>=1}/>;
}
function Unit({time,angle,open,reveal,energy,signal,field}:{
  time:number;angle:number;open:number;reveal:number;energy:number;signal:number;field:number;
}) {
  const paint = open>.15?'#70b5b1':'#799394';
  return <group position={[-2.7,.81,0]}>
    <mesh position={[0,1.27,0]}><cylinderGeometry args={[.71,.71,.39,36,1,true,Math.PI*.47,Math.PI*1.35]}/><Metal color={PALETTE.slate}/></mesh>
    <mesh position={[0,1.47,0]} rotation={[-Math.PI/2,0,0]}>
      <ringGeometry args={[.50,.73,42,1,-.63,4.85]}/><Metal color="#acc2b9"/>
    </mesh>
    <mesh position={[0,1.25,0]} rotation={[Math.PI/2,0,0]}>
      <torusGeometry args={[.585,.034,6,38,4.94]}/><Metal color="#bb754b"/>
    </mesh>
    {Array.from({length:12},(_,i)=><group key={i} rotation={[0,i*tau/12,0]}>
      <mesh position={[.615,1.27,0]}><boxGeometry args={[.17,.35,.085]}/><Metal color={i%2?'#a0563a':'#d29c66'}/></mesh>
      <group position={[.59,.08,0]} rotation={[0,.21-open*.61,0]}>
        <mesh rotation={[0,.21,0]}><boxGeometry args={[.075,.19,.25]}/><Metal color={paint}/></mesh>
        <mesh><cylinderGeometry args={[.028,.028,.31,6]}/><Metal color={PALETTE.ivory}/></mesh>
      </group>
    </group>)}
    <group rotation={[0,angle,0]}>
      <mesh position={[0,.72,0]}><cylinderGeometry args={[.09,.09,1.31,16]}/><Metal color="#c2d7d4" metalness={.65}/></mesh>
      <mesh position={[0,1.26,0]}><cylinderGeometry args={[.42,.42,.32,24]}/><Metal color="#c3975d"/></mesh>
      {Array.from({length:10},(_,i)=><group key={i} rotation={[0,i*tau/10,0]}>
        <mesh position={[.426,1.25,0]}><boxGeometry args={[.137,.32,.10]}/><Metal color={i%2?'#ecbd73':'#cf8b61'}/></mesh>
        <mesh position={[.43,.055,0]} rotation={[.31,.38,.14]}>
          <boxGeometry args={[.24,.07,.14]}/><Metal color="#9ed2d3"/>
        </mesh>
      </group>)}
      <mesh position={[.31,1.432,0]}><boxGeometry args={[.15,.019,.06]}/><meshBasicMaterial color="#fff2bc"/></mesh>
      <mesh position={[0,.04,0]}><cylinderGeometry args={[.31,.41,.21,24]}/><Metal color="#477d88"/></mesh>
    </group>
    <mesh rotation={[-Math.PI/2,0,.65]} position={[0,.05,0]}>
      <torusGeometry args={[.65,.16,8,31,4.75]}/><Metal color="#3f7887" opacity={.63-.20*reveal}/>
    </mesh>
    <mesh position={[0,-.23,.02]}>
      <cylinderGeometry args={[.28,.39,.38,19,1,true]}/><Metal color="#5599a7" opacity={.57}/>
    </mesh>
    <group rotation={[0,angle,0]} position={[0,1.49,0]} visible={field>.02}>
      {[0,1,2].map(i=><mesh key={i} rotation={[Math.PI/2,0,i*tau/3]}>
        <torusGeometry args={[.51,.015,5,23,Math.PI*.43]}/>
        <meshBasicMaterial color="#66e5da" transparent opacity={field*.92} depthWrite={false}/>
      </mesh>)}
    </group>
    <mesh rotation={[Math.PI/2,0,0]} position={[0,1.49,0]} visible={energy>.02}>
      <torusGeometry args={[.45,.018+energy*.027,5,32]}/>
      <meshBasicMaterial color="#ffd672" transparent opacity={Math.min(.97,energy+.14)} depthWrite={false}/>
    </mesh>
    <mesh position={[1.245,.42,.30]}><boxGeometry args={[.43,.63,.36]}/><Metal color={PALETTE.dark}/></mesh>
    <mesh position={[1.245,.51,.489]}><boxGeometry args={[.30,.20,.018]}/>
      <meshStandardMaterial color="#3c7575" emissive="#6af1d7" emissiveIntensity={signal*(.5+.3*Math.sin(time*8))}/>
    </mesh>
    <group position={[0,reveal*1.39,-reveal*1.30]} visible={reveal<.999}>
      <mesh position={[0,1.63,0]}><boxGeometry args={[2.56,.17,1.81]}/><Metal color={PALETTE.roof2}/></mesh>
      <mesh position={[0,1.01,.83]}><boxGeometry args={[2.57,1.17,.12]}/><Metal color={PALETTE.ivory}/></mesh>
      <mesh position={[0,1.08,.896]}><boxGeometry args={[1.87,.35,.036]}/><Metal color={PALETTE.glass}/></mesh>
    </group>
  </group>;
}

function DistrictActions({time,load,cut,tripped,battery,reserve,switchOpen,leadFanAngle}:{
  time:number;load:number;cut:number;tripped:number;battery:number;reserve:number;switchOpen:number;
  leadFanAngle?:number;
}) {
  return <>
    {Array.from({length:15},(_,i)=>{
      const row=Math.floor(i/5), height=.57+(i*7%9)*.12;
      const x=6.88+i%5*.89+.15,z=-1.04+row*1.28;
      const on=smoothStep((load*1.4-i*.033)/.8)*(1-(i>=10?cut:0));
      return <group key={i} position={[x,.37+height*.49,z+.441]}>
        <group rotation={[0,0,i===12&&leadFanAngle!==undefined?leadFanAngle:time*(2.4+21*on)+i]}>
          <mesh><boxGeometry args={[.074,.016,.012]}/><meshBasicMaterial color={on>.25?'#4daeae':'#89a5a3'}/></mesh>
          <mesh rotation={[0,0,Math.PI/2]}><boxGeometry args={[.071,.016,.012]}/><meshBasicMaterial color="#518388"/></mesh>
        </group>
        <mesh position={[.081,.027,.01]}><sphereGeometry args={[.011+on*.008,6,5]}/>
          <meshBasicMaterial color={on>.2?'#ffdc70':'#7d8d88'}/>
        </mesh>
        <mesh position={[-.30,.07,.005]}>
          <boxGeometry args={[.10,.073,.008]}/>
          <meshBasicMaterial color={i>=10&&cut>.51?'#344d54':'#d7c88d'}/>
        </mesh>
      </group>;
    })}
    {Array.from({length:6},(_,i)=>{
      const x=6.87+(i*.95+(time*.47)%4.08)%4.08;
      const z=i%2===0?1.96:-1.44;
      return <group key={i} position={[x,.29,z]}>
        <mesh><boxGeometry args={[.20,.11,.103]}/><meshStandardMaterial color={['#e8895a','#d9ca6e','#5d9ca9'][i%3]}/></mesh>
        <mesh position={[.007,.064,0]}><boxGeometry args={[.1,.046,.075]}/><Metal color="#8dbfc8"/></mesh>
      </group>;
    })}
    {[
      [places.lost,1-tripped,'#ffc375'],[places.reserve,.42+.58*reserve,'#7eeec7'],[places.battery,.22+.78*battery,'#86e5f2'],[places.industry,.42+.58*load,'#ffcc68'],
    ].map(([p,power,color],i)=>{
      const [x,y,z]=p as Point;
      return <mesh key={i} position={[x,y+.15,z+.60]} visible={Number(power)>.05}>
        <sphereGeometry args={[.044+Number(power)*.027,7,6]}/>
        <meshBasicMaterial color={color as string}/>
      </mesh>;
    })}
    <group position={places.feeder}>
      <mesh position={[-.22,0,0]}><cylinderGeometry args={[.060,.064,.52,10]}/><Metal color="#abb8ab"/></mesh>
      <mesh position={[.22,0,0]}><cylinderGeometry args={[.060,.064,.52,10]}/><Metal color="#abb8ab"/></mesh>
      <group position={[-.22,.27,0]} rotation={[0,0,switchOpen*.92]}>
        <mesh position={[.23,0,0]}><boxGeometry args={[.49,.045,.046]}/><Metal color="#dc9f59"/></mesh>
      </group>
      <mesh position={[.22,.27,0]}><boxGeometry args={[.13,.048,.072]}/><Metal color="#b0ccc3"/></mesh>
    </group>
  </>;
}

export function cameraFor(target:Point,width:number,azimuth:number,elevation:number) {
  const h=width*stageHeight/stageWidth;
  const cam=new OrthographicCamera(-width/2,width/2,h/2,-h/2,.1,90);
  const x=20*Math.cos(elevation)*Math.sin(azimuth);
  const y=20*Math.sin(elevation);
  const z=20*Math.cos(elevation)*Math.cos(azimuth);
  cam.position.set(target[0]+x,target[1]+y,target[2]+z);
  cam.lookAt(...target);
  cam.updateMatrixWorld();
  return cam;
}

export function screenPoint(camera:GridCamera,location:Point,viewport=standardViewport) {
  const p=V(location).project(camera);
  return {x:(p.x*.5+.5)*viewport.width,y:(.5-p.y*.5)*viewport.height};
}

function ActiveCamera({view}:{view:GridCamera}) {
  const camera=useThree(s=>s.camera) as GridCamera;
  useLayoutEffect(()=>{
    if (camera instanceof PerspectiveCamera && view instanceof PerspectiveCamera) camera.copy(view);
    if (camera instanceof OrthographicCamera && view instanceof OrthographicCamera) camera.copy(view);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
  },[camera,view]);
  return null;
}

export type WorldState = {
  time:number;load:number;cut:number;tripped:number;battery:number;reserve:number;
  gate:number;energy:number;field:number;angle:number;reveal:number;governor:number;agc:number;switchOpen:number;leadFanAngle?:number;
};
export function GridWorld({state,view,viewport=standardViewport,focus='grid'}:{
  state:WorldState;view:GridCamera;viewport?:Viewport;focus?:'grid'|'unit'|'control'|'switch';
}) {
  const fixed=useMemo(siteGeometry,[]);
  const terrain=useMemo(ground,[]);
  const {time,load,cut,tripped,battery,reserve,gate,energy,field,angle,reveal,governor,agc,switchOpen,leadFanAngle}=state;
  const quiet=focus!=='grid';
  const conductorOpacity=quiet?.32:1;
  return <ThreeCanvas width={viewport.width} height={viewport.height} orthographic={view instanceof OrthographicCamera}
    dpr={viewport.height>stageHeight?.61:.77} gl={{alpha:true,antialias:true}}>
    <ActiveCamera view={view}/>
    <ambientLight intensity={1.26} color="#e7f3e3"/>
    <directionalLight position={[-6,8,7]} intensity={2.2} color="#ffecd0"/>
    <directionalLight position={[5,3,-8]} intensity={1.0} color="#a6dbe5"/>
    {fixed.map(({geometry,color})=><mesh key={color} geometry={geometry}><Metal color={color}/></mesh>)}
    <mesh geometry={terrain}><meshStandardMaterial vertexColors roughness={.95}/></mesh>
    <TankWater time={time} shortfall={gate}/>
    <Beads path={paths.intake} time={time} speed={1.05+gate*.98} amount={18} scale={.68+gate*.22} color="#9beef5"/>
    <Unit time={time} angle={angle} open={gate} reveal={reveal} energy={energy} signal={governor} field={field}/>
    <DistrictActions {...{time,load,cut,tripped,battery,reserve,switchOpen,leadFanAngle}}/>
    {([paths.up,paths.trunk,paths.distribution,paths.industry] as const).map((path,i)=>
      <Beads key={i} path={path} time={time} speed={1.6+load*.60} amount={i===1?20:10} color="#ffdb84" opacity={conductorOpacity}/>)}
    <Beads path={paths.feeder} time={time} speed={1.84} active={cut<.7} amount={11} color="#ffdb84" opacity={focus==='switch'?1:conductorOpacity}/>
    <Beads path={paths.lost} time={time} speed={1.45} active={tripped<.55} amount={11} color="#ffcc83" opacity={conductorOpacity}/>
    <Beads path={paths.reserve} time={time} speed={1.03+reserve*1.10} amount={10} opacity={conductorOpacity} color={reserve>.4?'#ffe79b':'#c6b37b'}/>
    <Beads path={paths.battery} time={time} speed={2.8} amount={13} active={battery>.20} color="#ffe99d"/>
    <Beads path={paths.sensor} time={time} speed={1.7} amount={5} active={governor>.13} color="#73ffe7" scale={.86}/>
    <Beads path={paths.governor} time={time} speed={1.5} amount={4} active={governor>.13&&gate>.03} color="#92ffd2" scale={.96}/>
    <Beads path={paths.control} time={time} speed={2.2} amount={9} active={agc>.13} color="#73ffe7" scale={.81}/>
    <Beads path={paths.controlOther} time={time} speed={2.2} amount={8} active={agc>.13} color="#71f3db" scale={.81}/>
  </ThreeCanvas>;
}
