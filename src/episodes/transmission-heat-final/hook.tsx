import {AbsoluteFill} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useMemo} from 'react';
import {CatmullRomCurve3, Vector3} from 'three';
import {loopPhase, smoothStep} from '../../illustration';

type WorldPoint = [number, number, number];
const towers: WorldPoint[] = [[-4.8,0,-5.4],[-2.3,0,-2.5],[.45,0,.0],[3.2,0,2.9]];
const homes: WorldPoint[] = [[3.8,0,4.4],[5.3,0,4.1],[6.6,0,3.5],[4.35,0,6.0],[6.0,0,5.8],[7.5,0,5.2],[6.9,0,7.1]];
const woods: WorldPoint[] = [[-7,0,1],[-6,0,2.2],[-6.9,0,3.3],[-4.9,0,3.5],[-5.8,0,7],[-4,0,6.3],[-2.4,0,7.3],
  [-7,0,-3],[-8,0,-4.1],[4.8,0,-6],[6,0,-3.3],[5,0,-2.2],[7.7,0,-2.1],[7.2,0,.5], [1.1,0,6.5]];

function Block({position, size, color}: {position:WorldPoint; size:WorldPoint; color:string}) {
  return <mesh position={position}><boxGeometry args={size}/><meshStandardMaterial color={color} roughness={.78}/></mesh>;
}

function Tower({position, time}: {position:WorldPoint; time:number}) {
  return <group position={position}>
    <Block position={[0,.08,0]} size={[1.04,.16,.85]} color="#b8c4a9"/>
    {[-1,1].map(side=><group key={side}>
      <mesh position={[side*.24,1.27,0]} rotation={[0,0,side*.14]}>
        <boxGeometry args={[.078,2.44,.13]}/><meshStandardMaterial color="#627f87"/>
      </mesh>
      <mesh position={[0,1.08,side*.11]} rotation={[0,0,side*.34]}>
        <boxGeometry args={[.056,1.65,.06]}/><meshStandardMaterial color="#809695"/>
      </mesh>
    </group>)}
    {[1.12,1.62,2.26].map((y,i)=><Block key={i} position={[0,y,0]} size={[i===2?1.62:.61,.095,.14]} color="#879a96"/>)}
    {[-.55,0,.55].map((x,i)=><group key={x} position={[x,2.18,0]}>
      <Block position={[0,-.14,0]} size={[.112,.31,.115]} color="#8d5840"/>
      <mesh position={[0,-.32,0]}><sphereGeometry args={[.067,10,8]}/>
        <meshStandardMaterial color="#d3a16e" emissive="#ce955c" emissiveIntensity={.3+.2*Math.sin(time*5+i)}/>
      </mesh>
    </group>)}
  </group>;
}

function MiniHouse({position, windowLight, index}: {position:WorldPoint; windowLight:number; index:number}) {
  return <group position={position} rotation={[0,-.10 + (index%3)*.11,0]}>
    <Block position={[0,.17,0]} size={[1.13,.30,.83]} color="#57796c"/>
    <Block position={[0,.49,0]} size={[.90,.67,.65]} color={['#f2d7a2','#eecbac','#e2dfbe'][index%3]}/>
    <mesh position={[0,.91,0]} rotation={[0,Math.PI/4,0]}>
      <coneGeometry args={[.73,.57,4]}/><meshStandardMaterial color={['#bf614e','#b26c52','#ce7e55'][index%3]} roughness={.78}/>
    </mesh>
    {[-.22,.22].map(x=><mesh key={x} position={[x,.58,.331]}>
      <boxGeometry args={[.196,.20,.015]}/>
      <meshStandardMaterial color={windowLight>.12 ? '#ffbf66' : '#55898b'} emissive="#ffc276" emissiveIntensity={windowLight*3.25}/>
    </mesh>)}
    {windowLight>.015 && <mesh position={[0,.032,.63]} rotation={[-Math.PI/2,0,0]} scale={[1,.52,1]}>
      <circleGeometry args={[.55,24]}/><meshBasicMaterial color="#ffc157" transparent opacity={windowLight*.47} depthWrite={false}/>
    </mesh>}
  </group>;
}

function Plant({time}: {time:number}) {
  return <group position={[-7,0,-6.55]}>
    <Block position={[0,.14,0]} size={[3,.27,2.6]} color="#647d7b"/>
    <Block position={[-.47,.84,0]} size={[1.85,1.3,1.93]} color="#d49e72"/>
    <Block position={[-.37,1.53,0]} size={[2.14,.14,2.03]} color="#afc2af"/>
    <Block position={[.79,.66,-.25]} size={[.71,.9,1.35]} color="#64868a"/>
    {[-.93,-.57,-.20,.17].map((x,i)=><mesh key={x} position={[x,1.06,.974]}>
      <boxGeometry args={[.22,.37,.015]}/>
      <meshStandardMaterial color="#b4d2c4" emissive="#ffcc73" emissiveIntensity={.28+.13*Math.sin(time*3+i)}/>
    </mesh>)}
  </group>;
}

function Spans({time, assemblyEnd, load, heat, highlight}: {time:number; assemblyEnd:number; load:number; heat:number; highlight:number}) {
  const spans = useMemo(()=>towers.slice(1).flatMap(([x,,z],i)=>{
    const [left,,depth]=towers[i];
    return [-.55,0,.55].map((offset,line)=>{
      const points = new CatmullRomCurve3([
        new Vector3(left+offset,1.86,depth), new Vector3((x+left)/2+offset,1.55,(z+depth)/2), new Vector3(x+offset,1.86,z),
      ]);
      return {points, span:i, line};
    });
  }),[]);
  return <>{spans.map(({points,span,line})=>{
    const lowered = smoothStep((time+.08-span*.16)/Math.max(.2,assemblyEnd-.15));
    const amount = line === 1 ? heat * (span===1 ? 1:.7) : 0;
    return <group key={span*3+line} position={[0,(1-lowered)*.73,0]}>
      <mesh><tubeGeometry args={[points,22,.033,6,false]}/>
        <meshStandardMaterial color={amount>.15 ? '#ef662d' : '#536f76'} emissive="#f65724" emissiveIntensity={amount*1.1}/></mesh>
      {amount > .003 && <>
        <mesh><tubeGeometry args={[points,22,.12+.04*amount,9,false]}/>
          <meshBasicMaterial color="#ff853b" transparent depthWrite={false} opacity={.37*amount}/></mesh>
        <mesh><tubeGeometry args={[points,22,.053+.017*amount,7,false]}/>
          <meshBasicMaterial color="#ffd075" transparent depthWrite={false} opacity={.85*amount}/></mesh>
      </>}
      {span===1 && line===1 && highlight>.003 && <mesh position={points.getPoint(.5)} rotation={[-Math.PI/2,0,0]}>
        <ringGeometry args={[.98,1.03,42]}/><meshBasicMaterial color="#ffedac" transparent opacity={highlight} side={2}/>
      </mesh>}
      {load>.02 && [0,.5].map(shift=><mesh key={shift} position={points.getPoint(loopPhase(time,1.32,shift+span*.13))}>
        <sphereGeometry args={[.043,9,7]}/><meshBasicMaterial color="#ffc66c"/>
      </mesh>)}
    </group>;
  })}</>;
}

function EndLinks({time, progress, powered}: {time:number; progress:number; powered:boolean}) {
  const links = useMemo(() => [
    [[-5.98,.94,-6.52],[-5.38,1.19,-5.93],[-4.8,1.86,-5.4]],
    [[3.2,1.86,2.9],[3.36,.8,3.68],[3.72,.3,4.08],[4.9,.19,4.1],[5.30,.39,4.1]],
  ].map(points=>new CatmullRomCurve3(points.map(point=>new Vector3(...point)))),[]);
  return <group position={[0,(1-progress)*.52,0]}>{links.map((path,i)=><group key={i}>
    <mesh><tubeGeometry args={[path,22,.038,7,false]}/><meshStandardMaterial color="#58717a"/></mesh>
    {powered && [0,.5].map(phase=><mesh key={phase} position={path.getPoint(loopPhase(time,1.25,phase+i*.24))}>
      <sphereGeometry args={[.043,9,7]}/><meshBasicMaterial color="#ffc66c"/>
    </mesh>)}
  </group>)}</group>;
}

export function NetworkHook({time, assemblyEnd, load, showHomes, heat, pullback, highlight}: {
  time:number; assemblyEnd:number; load:number; showHomes:number; heat:number; pullback:number; highlight:number;
}) {
  const tilt = smoothStep(time/Math.max(1,assemblyEnd+1.8));
  const zone = Math.sin(time*.57);
  const driftToHomes = showHomes*(1-heat*.83)*(1-pullback);
  return <AbsoluteFill style={{background:'linear-gradient(155deg,#5ab3bd,#d0dfb8 78%,#8aba98)'}}>
    <ThreeCanvas width={1080} height={1620} orthographic camera={{position:[11.4,14.2,17.2],zoom:43}}>
      <ambientLight intensity={1.42}/>
      <directionalLight position={[4,11,6]} intensity={2.72} color="#ffefce"/>
      <directionalLight position={[-6,3,-7]} intensity={.7} color="#86d9de"/>
      <group position={[-.45*tilt+.4*pullback+.92*driftToHomes,.22+(tilt-.4*pullback)*.52+.82*driftToHomes,.50*tilt-.38*driftToHomes]}
        scale={1+.105*tilt-.075*pullback+.19*driftToHomes+.10*heat*(1-pullback)}
        rotation={[0,-.52+.25*tilt-.16*pullback-.10*heat+.014*zone,0]}>
        <Block position={[0,-.48,0]} size={[18,.86,19.0]} color="#426d68"/>
        <Block position={[0,-.035,0]} size={[18,.12,19.0]} color="#98b488"/>
        <group rotation={[0,-.33,0]} position={[-.8,.036,.11]}>
          <Block position={[0,0,0]} size={[17.2,.044,1.67]} color="#58a6ad"/>
          {[0,1,2,3].map(i=><Block key={i} position={[Math.sin(time*.9+i)*2+i*3.1-5,.035,i*.32-.49]}
            size={[1.55,.012,.033]} color="#acd8cb"/>)}
        </group>
        <group rotation={[0,.19,0]} position={[4.5,.054,5.1]}>
          <Block position={[0,0,0]} size={[7.7,.035,.61]} color="#bdc0a6"/>
          <Block position={[0,.023,0]} size={[6.9,.010,.027]} color="#eddfb8"/>
        </group>
        {[[-5,0,5],[-5.5,0,6.8],[-6,0,-1.8],[5.4,0,-4.9]].map(([x,y,z],i)=><group key={i} position={[x,y,z]} rotation={[0,-.32,0]}>
          <Block position={[0,.019,0]} size={[3.7,.033,1.32]} color={i%2?'#9dad63':'#b3bd72'}/>
          {[-.44,-.19,.06,.31].map(n=><Block key={n} position={[0,.039,n]} size={[3.47,.012,.032]} color="#789763"/>)}
        </group>)}
        {woods.map(([x,y,z],i)=><group key={i} position={[x,y,z]} rotation={[0,0,.034*Math.sin(time*1.8+i)]}>
          <mesh position={[0,.23,0]}><cylinderGeometry args={[.047,.073,.44,7]}/><meshStandardMaterial color="#826345"/></mesh>
          <mesh position={[0,.67,0]} scale={[.78,1,.78]}><icosahedronGeometry args={[i%3===0?.51:.38,1]}/>
            <meshStandardMaterial color={i%2?'#689568':'#548668'}/></mesh>
        </group>)}
        <Plant time={time}/>
        {towers.map((point,i)=><Tower key={i} position={point} time={time}/>)}
        <Spans time={time} assemblyEnd={assemblyEnd} load={load} heat={heat} highlight={highlight}/>
        <EndLinks time={time} progress={smoothStep((time+.07)/(assemblyEnd+.17))} powered={load>.15}/>
        {homes.map((position,index)=><MiniHouse key={index} position={position} index={index}
          windowLight={smoothStep(load*1.65-index*.135)}/>)}
      </group>
    </ThreeCanvas>
  </AbsoluteFill>;
}
