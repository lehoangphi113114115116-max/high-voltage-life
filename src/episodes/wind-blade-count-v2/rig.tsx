import {ThreeCanvas} from '@remotion/three';
import {useMemo} from 'react';
import {CylinderGeometry, Shape} from 'three';
import {loopPhase} from '../../illustration';

type XYZ = [number,number,number];
export type Rig = {
  blades:number; radius:number; angle:number; yaw:number; insertion:number; revealed:number;
  cutaway:number; loaded:number; arrows:number; scale:number; height:number;
};

function Box({at, size, color}: {at:XYZ;size:XYZ;color:string}) {
  return <mesh position={at}><boxGeometry args={size}/><meshStandardMaterial color={color} roughness={.65}/></mesh>;
}

function Blade({angle, radius, gap, index}: {angle:number;radius:number;gap:number;index:number}) {
  const blade=useMemo(()=>{
    const s=new Shape();
    s.moveTo(-.048,.115);
    s.bezierCurveTo(-.078,.22,-.14,.41,-.106,.65);
    s.bezierCurveTo(-.09,.8,-.035,.967,-.005,1);
    s.bezierCurveTo(.018,.95,.038,.58,.069,.32);
    s.bezierCurveTo(.078,.24,.052,.16,.037,.115);
    s.closePath();
    return s;
  },[]);
  return <group rotation={[0,0,angle]}>
    <group position={[0,gap,0]} scale={[radius,radius,radius]}>
      <mesh>
        <extrudeGeometry args={[blade,{depth:.035,bevelEnabled:true,bevelThickness:.008,bevelSize:.008,bevelSegments:2,steps:1,curveSegments:13}]}/>
        <meshStandardMaterial color={index===0?'#f7f6e8':'#def1ef'} metalness={.16} roughness={.46}/>
      </mesh>
      <mesh position={[-.011,.842,.042]} rotation={[0,0,-.18]}><boxGeometry args={[.050,.075,.004]}/>
        <meshStandardMaterial color="#dc7255" roughness={.61}/></mesh>
    </group>
  </group>;
}

export function WindRig({rig,time}: {rig:Rig;time:number}) {
  const {blades,radius,angle,yaw,insertion,revealed,cutaway,loaded,arrows,scale,height}=rig;
  const cylinder=useMemo(()=>new CylinderGeometry(.25,.49,4.15,36),[]);
  return <ThreeCanvas width={1080} height={1200} orthographic camera={{position:[4.8,3.2,14],zoom:132}}>
    <ambientLight intensity={1.58}/>
    <directionalLight intensity={2.6} color="#ffe6bd" position={[-5,7,10]}/>
    <directionalLight intensity={.9} color="#b6e9f4" position={[6,2,-7]}/>
    <group position={[0,height,0]} scale={scale} rotation={[0,.035*Math.sin(time*.65),0]}>
      <group position={[0,-4.05,-.62]}>
        <mesh position={[0,-.15,0]}><cylinderGeometry args={[1.28,1.40,.28,8]}/><meshStandardMaterial color="#688983"/></mesh>
        <mesh><cylinderGeometry args={[.65,.75,.29,32]}/><meshStandardMaterial color="#d7ddc8"/></mesh>
      </group>
      <mesh position={[0,-1.98,-.62]} geometry={cylinder}><meshStandardMaterial color="#dce8e2" roughness={.63}/></mesh>
      <mesh position={[0,.1,-.62]}><cylinderGeometry args={[.34,.31,.17,28]}/>
        <meshStandardMaterial color="#466e73"/></mesh>
      <group position={[0,.23,-.62]} rotation={[0,yaw,0]}>
        <mesh position={[0,0,-.33]} rotation={[Math.PI/2,0,0]}>
          <capsuleGeometry args={[.47,1.21,12,32]}/>
          <meshStandardMaterial color="#77a8ad" roughness={.6} transparent opacity={1-.85*cutaway} depthWrite={cutaway<.2}/>
        </mesh>
        <Box at={[0,.51,-.74]} size={[.36,.085,.40]} color="#bed9d2"/>
        <Box at={[.19,.62,-1]} size={[.035,.21,.035]} color="#3a646d"/>
        {cutaway>.03 && <group>
          <mesh position={[0,0,.02]} rotation={[0,0,angle]}>
            <torusGeometry args={[.31,.078,12,44]}/><meshStandardMaterial color="#c58853"/>
          </mesh>
          <mesh position={[0,0,.16]} rotation={[Math.PI/2,0,0]}>
            <cylinderGeometry args={[.114,.114,.94,26]}/><meshStandardMaterial color="#adc0bc" metalness={.57}/>
          </mesh>
          {[0,.22,.47,.72].map((shift,i)=><mesh key={shift} position={[.27*Math.cos(angle+shift*6.283),.27*Math.sin(angle+shift*6.283),.16]}>
            <sphereGeometry args={[.049,8,8]}/><meshBasicMaterial color={i%2?'#ffa16b':'#ffdb89'}/>
          </mesh>)}
        </group>}
        <group position={[0,0,.73]} rotation={[0,0,angle]}>
          {Array.from({length:blades},(_,index)=><Blade key={index} angle={index*2*Math.PI/blades} radius={radius}
            index={index} gap={index===0 ? insertion : Math.max(0,insertion-index*.16)}/>)}
          {blades===1 && <group position={[0,-.44,0]}>
            <Box at={[0,.18,.04]} size={[.19,.51,.20]} color="#54686b"/>
            <mesh position={[0,-.10,.08]}><boxGeometry args={[.46,.34,.29]}/>
              <meshStandardMaterial color={revealed>.3?'#ea9c4e':'#7f8174'} emissive="#f19938" emissiveIntensity={revealed*.34}/></mesh>
            <Box at={[0,-.10,.234]} size={[.26,.045,.01]} color="#ffdea0"/>
          </group>}
          <mesh position={[0,0,.13]}><sphereGeometry args={[.33,28,20]}/>
            <meshStandardMaterial color="#e2f3ee" roughness={.45}/></mesh>
          {Array.from({length:blades},(_,i)=><group rotation={[0,0,i*2*Math.PI/blades]} key={i}>
            <mesh position={[0,.30,.13]}><sphereGeometry args={[.063,10,10]}/><meshBasicMaterial color="#f9ba73"/></mesh>
          </group>)}
        </group>
        {arrows>.02 && <group position={[0,-.63,.6]}>
          {[0,1,2].map(i=>{
            const strength=arrows*(.59+.37*Math.sin(time*(blades===2?8:4.7)+i*.66));
            return <group key={i} position={[0,-i*.36,0]} scale={.62+strength*.48}>
              <Box at={[0,-.09,0]} size={[.053,.21,.04]} color="#f7ad64"/>
              <mesh position={[0,-.23,0]} rotation={[0,0,Math.PI]}>
                <coneGeometry args={[.11,.15,4]}/><meshBasicMaterial color="#f7ad64"/>
              </mesh>
            </group>;
          })}
        </group>}
      </group>
      <Box at={[2.36,-3.20,-.55]} size={[.61,1.28,.30]} color="#4a7378"/>
      <Box at={[2.36,-3.90,-.54]} size={[.85,.15,.55]} color="#597f75"/>
      <Box at={[1.20,-3.91,-.49]} size={[2.12,.058,.073]} color="#43656d"/>
      {loaded>.03 && [0,1,2,3].map(i=><mesh key={i} position={[.26+2.03*loopPhase(time,1.05,i*.25),-3.87,-.49]}>
        <sphereGeometry args={[.03,9,7]}/><meshBasicMaterial color="#f7d691"/>
      </mesh>)}
      {[0,1,2].map(i=>{
        const progress=loopPhase(time,2.7,i*.30);
        return <mesh key={i} position={[2.36,-3.57+ i*.36,-.27]}>
          <sphereGeometry args={[.16+loaded*.05,14,12]}/>
          <meshStandardMaterial color={loaded>.06?'#f8bd62':'#82a6a5'} emissive="#ffc079" emissiveIntensity={loaded*(.7+.2*progress)}/>
        </mesh>;
      })}
    </group>
  </ThreeCanvas>;
}
