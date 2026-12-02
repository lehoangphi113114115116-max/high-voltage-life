import {useThree} from '@react-three/fiber';
import {useFrame} from '@react-three/fiber';
import {useRef} from 'react';
import {DoubleSide,Group} from 'three';
import {Bar,type Point} from '../breaker-500kv/model';

const steel='#aab8bc';
export function Block({at,size,color}:{at:Point;size:Point;color:string}){
  return <mesh position={at}><boxGeometry args={size}/><meshStandardMaterial color={color} roughness={.68}/></mesh>;
}
export function Ball({at,open=0,color='#ff6b18',size=.37}:{at:Point;open?:number;color?:string;size?:number}){
  const distance=open*size*1.04;
  return <group position={at}>
    {[1,-1].map(side=><group key={side} position={[0,side*distance,0]}>
      <mesh>
        <sphereGeometry args={[size,48,24,0,Math.PI*2,side>0?0:Math.PI/2,Math.PI/2]}/>
        <meshStandardMaterial color={color} roughness={.44} side={DoubleSide}/>
      </mesh>
      <mesh rotation={[-Math.PI/2,0,0]}>
        <ringGeometry args={[size*.91,size,48]}/><meshStandardMaterial color={color} side={DoubleSide}/>
      </mesh>
      {[-1,1].map(z=><group key={z}>
        <Block at={[0,side*.027,z*(size+.042)]} size={[size*.44,size*.16,size*.34]} color={steel}/>
        <Block at={[size*.14,side*size*.115,z*(size+.04)]} size={[size*.073,size*.06,size*.073]} color="#5c6770"/>
      </group>)}
      {side<0&&[-1,1].map(x=>[-1,1].map(z=><mesh key={2*x+z} position={[x*size*.50,-size*.699+.002,z*size*.50]} rotation={[-Math.PI/2,0,0]}>
        <circleGeometry args={[size*.04,14]}/><meshStandardMaterial color="#593a30" side={DoubleSide}/>
      </mesh>))}
    </group>)}
    {open>0&&<Bar a={[0,0,-size*1.7]} b={[0,0,size*1.7]} color={steel} r={.029}/>}
  </group>;
}
export function Helicopter({t,at}:{t:number;at:Point}){
  return <group position={at} rotation={[0,.62,0]} scale={.82}>
    <mesh scale={[.67,.64,1.28]}><sphereGeometry args={[1,30,18]}/><meshStandardMaterial color="#d5dce1" roughness={.33}/></mesh>
    <mesh position={[0,.13,.66]} scale={[.58,.43,.72]}><sphereGeometry args={[1,25,16]}/>
      <meshStandardMaterial color="#244a67" roughness={.18} metalness={.36}/></mesh>
    <Bar a={[0,.05,-.55]} b={[0,.31,-2.43]} r={.18} color="#9bb8c6"/>
    <Block at={[0,.59,-2.13]} size={[.11,.63,.39]} color="#d8e1e4"/>
    <Bar a={[0,.54,0]} b={[0,.87,0]} r={.07} color="#3b4956"/>
    <group position={[0,.88,0]} rotation={[0,t*21,0]}>
      <Block at={[0,0,0]} size={[3.9,.029,.14]} color="#35434b"/>
      <Block at={[0,0,0]} size={[.14,.03,3.9]} color="#35434b"/>
    </group>
    {[-1,1].map(side=><group key={side}>
      <Bar a={[side*.57,-.62,-.79]} b={[side*.57,-.62,.96]} r={.061} color="#3b4956"/>
      {[-.57,.56].map(z=><Bar key={z} a={[side*.31,-.36,z]} b={[side*.57,-.62,z]} r={.054} color="#56636c"/>)}
    </group>)}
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
    <Bar a={[-.27,-.50,-1.65]} b={[-.29,.57,-1.66]} color="#33475b" r={.036}/>
    <Bar a={[.27,-.50,-1.65]} b={[.29,.57,-1.66]} color="#33475b" r={.036}/>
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
