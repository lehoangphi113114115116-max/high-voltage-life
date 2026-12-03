import {useFrame,useThree} from '@react-three/fiber';
import {useEffect,useMemo,useRef} from 'react';
import {BufferAttribute,BufferGeometry,CatmullRomCurve3,DoubleSide,Group,Shape,Vector3,type Texture} from 'three';
import {Bar,type Point} from '../breaker-500kv/model';

import {Bevel,engineeringMaterials} from '../../illustration/engineering-look';

const steel='#aab8bc';
export function Block({at,size,color}:{at:Point;size:Point;color:string}){
  return <Bevel at={at} size={size} radius={.035} color={color}/>;
}
export function Ball({at,open=0,color='#ff6b18',size=.37,grain}:{at:Point;open?:number;color?:string;size?:number;grain:Texture}){
  const distance=open*size*1.04;
  return <group position={at}>
    {[1,-1].map(side=><group key={side} position={[0,side*distance,0]}>
      <mesh castShadow receiveShadow>
        <sphereGeometry args={[size,48,24,0,Math.PI*2,side>0?0:Math.PI/2,Math.PI/2]}/>
        <meshStandardMaterial {...engineeringMaterials.composite} color={color} map={grain} side={DoubleSide}/>
      </mesh>
      <mesh rotation={[-Math.PI/2,0,0]}>
        <ringGeometry args={[size*.91,size,64]}/><meshStandardMaterial color={color} roughness={.51} side={DoubleSide}/>
      </mesh>
      {open<.025&&<mesh position={[0,side*.002,0]} rotation={[-Math.PI/2,0,0]}>
        <torusGeometry args={[size-.002,size*.011,6,64]}/>
        <meshStandardMaterial color="#a0482c" roughness={.7}/>
      </mesh>}
      {[-1,1].map(z=><group key={z}>
        <Bevel at={[0,side*size*.089,z*(size+.042)]} size={[size*.44,size*.16,size*.34]} radius={size*.046} material="aluminum"/>
        {[-1,1].map(x=><mesh key={x} position={[x*size*.147,side*size*.18,z*(size+.041)]} castShadow>
          <cylinderGeometry args={[size*.041,size*.041,size*.054,6]}/>
          <meshStandardMaterial {...engineeringMaterials.galvanizedSteel}/>
        </mesh>)}
      </group>)}
      {side<0&&[-1,1].map(x=>[-1,1].map(z=><mesh key={2*x+z} position={[x*size*.50,-size*.699+.002,z*size*.50]} rotation={[-Math.PI/2,0,0]}>
        <circleGeometry args={[size*.04,14]}/><meshStandardMaterial color="#593a30" side={DoubleSide}/>
      </mesh>))}
    </group>)}
    {open>0&&<Bar a={[0,0,-size*1.7]} b={[0,0,size*1.7]} color={steel} r={.029}/>}
  </group>;
}
// Rounded bulkheads define the nose, cabin, engine fairing and tapered tail boom.
const stations=[
  [-2.65,.045,.063,.24],[-2.44,.085,.090,.25],[-1.72,.11,.13,.19],[-1.03,.17,.20,.09],
  [-.61,.46,.52,.07],[-.22,.62,.57,.01],[.43,.65,.57,.015],[.83,.57,.50,.015],
  [1.19,.38,.35,-.02],[1.32,.21,.23,-.06],[1.38,.045,.05,-.09],
] as const;
function hull(glass:boolean){
  const curve=new CatmullRomCurve3(stations.map(([z,rx,ry])=>new Vector3(z,rx,ry)));
  const center=new CatmullRomCurve3(stations.map(([z,,,y])=>new Vector3(z,y,0)));
  const rows=glass?16:52,cols=32,positions=[],indices=[];
  for(let i=0;i<=rows;i++){
    const u=glass?.61+.35*i/rows:i/rows;
    const p=curve.getPoint(u), y=center.getPoint(u).y;
    for(let j=0;j<=cols;j++){
      const arc=glass?.19+(Math.PI-.38)*j/cols:Math.PI*2*j/cols;
      const offset=glass?.014:0;
      positions.push((p.y+offset)*Math.cos(arc), y+(p.z+offset)*Math.sin(arc),p.x);
      if(i<rows&&j<cols){
        const a=i*(cols+1)+j,b=a+cols+1;
        indices.push(a,b,a+1,b,b+1,a+1);
      }
    }
  }
  const result=new BufferGeometry();
  result.setAttribute('position',new BufferAttribute(new Float32Array(positions),3));
  result.setIndex(indices);result.computeVertexNormals();
  return result;
}
function Skid({side}:{side:number}){
  const geometry=useMemo(()=>{
    const x=side*.56;
    return new CatmullRomCurve3([[x,-.60,-.96],[x,-.62,-.73],[x,-.62,.47],[x,-.61,.63],[x,-.48,.98]]
      .map(([a,b,c])=>new Vector3(a,b,c)));
  },[side]);
  return <>
    <mesh castShadow><tubeGeometry args={[geometry,28,.049,9,false]}/><meshStandardMaterial {...engineeringMaterials.aluminum}/></mesh>
    {[-.51,.48].map(z=><Bar key={z} a={[side*.31,-.30,z]} b={[side*.56,-.62,z]} r={.044} color="#6f7f86"/>)}
  </>;
}
export function Helicopter({t,at}:{t:number;at:Point}){
  const body=useMemo(()=>hull(false),[]), glazing=useMemo(()=>hull(true),[]);
  const fin=useMemo(()=>{const s=new Shape();s.moveTo(-.25,-.23);s.lineTo(.22,-.20);s.lineTo(.01,.69);s.quadraticCurveTo(-.12,.73,-.19,.53);s.closePath();return s;},[]);
  useEffect(()=>()=>{body.dispose();glazing.dispose();},[body,glazing]);
  return <group position={at} rotation={[0,-.48,0]} scale={.82}>
    <mesh geometry={body} castShadow><meshStandardMaterial color="#c4d8dc" metalness={.28} roughness={.31} side={DoubleSide}/></mesh>
    <mesh geometry={glazing}><meshStandardMaterial color="#24485e" metalness={.34} roughness={.24} side={DoubleSide}/></mesh>
    <group position={[0,.22,-2.41]} rotation={[0,Math.PI/2,0]}>
      <mesh castShadow><extrudeGeometry args={[fin,{depth:.062,bevelEnabled:true,bevelThickness:.015,bevelSize:.014,bevelSegments:3}]}/>
        <meshStandardMaterial color="#a9c6cf" metalness={.26} roughness={.38}/></mesh>
      <group position={[0,.23,.11]} rotation={[0,0,t*46]}>
        <Bevel at={[0,0,0]} size={[.52,.041,.026]} radius={.012}/>
      </group>
    </group>
    <Bar a={[0,.49,-.23]} b={[0,.86,-.23]} r={.058} color="#56616d"/>
    <group position={[0,.89,-.23]} rotation={[0,t*19,0]}>
      <mesh><cylinderGeometry args={[.15,.135,.076,22]}/><meshStandardMaterial {...engineeringMaterials.aluminum}/></mesh>
      {[0,1,2].map(i=><group key={i} rotation={[0,i*2*Math.PI/3,0]}>
        <Bevel at={[1.01,0,0]} size={[1.89,.024,.121]} radius={.011} color="#303b43"/>
        <Bevel at={[1.88,0,0]} size={[.14,.025,.112]} radius={.009} color="#d2b067"/>
      </group>)}
    </group>
    {[-1,1].map(side=><Skid key={side} side={side}/>)}
  </group>;
}
export function Cockpit(){
  const ref=useRef<Group>(null),camera=useThree(s=>s.camera);
  useFrame(()=>{
    if(!ref.current)return;
    ref.current.position.copy(camera.position);
    ref.current.quaternion.copy(camera.quaternion);
    ref.current.updateMatrixWorld();
  });
  return <group ref={ref}>
    <Block at={[0,-.48,-1.64]} size={[.78,.20,.36]} color="#233546"/>
    {[-1,1].map(side=><group key={side}>
      <Bar a={[side*.27,-.48,-1.62]} b={[side*.295,.24,-1.69]} color="#334653" r={.027}/>
      <Bar a={[side*.295,.24,-1.69]} b={[side*.248,.53,-1.67]} color="#334653" r={.027}/>
    </group>)}
    <Bar a={[-.29,.53,-1.66]} b={[.29,.53,-1.66]} color="#33475b" r={.044}/>
    {[-.20,-.068,.068,.20].map((x,i)=><group key={x}>
      <mesh position={[x,-.383,-1.45]}>
        <circleGeometry args={[.065,24]}/><meshBasicMaterial color="#536b79"/>
      </mesh>
      <mesh position={[x,-.383,-1.44]}>
        <circleGeometry args={[.052,24]}/><meshBasicMaterial color="#16232d"/>
      </mesh>
      <Bar a={[x,-.383,-1.43]} b={[x+.03,-.355-i*.016,-1.43]} color="#86d4d1" r={.005} glow/>
    </group>)}
  </group>;
}
export function Beacon({at,t}:{at:Point;t:number}){
  return <group position={at}>
    <Bar a={[0,-.28,0]} b={[0,0,0]} r={.065} color={steel}/>
    <mesh scale={1+.35*Math.sin(t*3.8)**6}>
      <sphereGeometry args={[.13,24,16]}/><meshBasicMaterial color="#ff5344"/>
    </mesh>
    <pointLight color="#ff5344" intensity={1.1+1.5*Math.sin(t*3.8)**6} distance={3}/>
  </group>;
}
