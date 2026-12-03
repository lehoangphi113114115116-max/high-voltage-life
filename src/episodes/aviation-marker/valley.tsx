import {useEffect,useMemo} from 'react';
import {BufferAttribute,BufferGeometry,Color,DoubleSide,IcosahedronGeometry,RepeatWrapping,Shape} from 'three';
import {mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js';
import {surfaceTexture} from '../../illustration/engineering-look';

const center=(x:number)=>8.25+1.05*Math.sin(x*.088)+.38*Math.sin(x*.19);
const half=(x:number)=>4.3+.64*Math.cos(x*.063);
const bank=(x:number,z:number)=>Math.abs(z-center(x))-half(x);
function ground(x:number,z:number){
  const rise=Math.max(0,bank(x,z));
  const placement=Math.min(1,Math.hypot(x,z)*.23,Math.hypot(x,z-16.5)*.23);
  const rough=.23*Math.sin(.38*x+.19*z)+.21*Math.cos(.13*x-.55*z);
  const hillside=1.4*Math.exp(-((x+23)**2+(z-22)**2)/75)+3.3*Math.exp(-((x-24)**2+(z+16)**2)/149);
  return -.03-.61*Math.exp(-rise*.92)+placement*Math.min(1,rise*.39)*(.54+rough+hillside);
}
const water=-.43;
const river=(x:number,v:number)=>center(x)+v*half(x);
function strip(samples:number,rows:number,coords:(u:number,v:number)=>[number,number,number],color?:(x:number,y:number,z:number)=>Color){
  const positions=[],uv=[],colors=[],indices=[];
  for(let i=0;i<=samples;i++)for(let j=0;j<=rows;j++){
    const point=coords(i/samples,j/rows);
    positions.push(...point);uv.push(i/samples,j/rows);
    if(color){const c=color(...point);colors.push(c.r,c.g,c.b);}
    if(i<samples&&j<rows){
      const a=i*(rows+1)+j,b=a+rows+1;
      indices.push(a,a+1,b,b,a+1,b+1);
    }
  }
  const mesh=new BufferGeometry();
  mesh.setAttribute('position',new BufferAttribute(new Float32Array(positions),3));
  mesh.setAttribute('uv',new BufferAttribute(new Float32Array(uv),2));
  if(color)mesh.setAttribute('color',new BufferAttribute(new Float32Array(colors),3));
  mesh.setIndex(indices);mesh.computeVertexNormals();
  return mesh;
}
const sage=new Color('#5d7145'), deep=new Color('#425e48'), gravel=new Color('#948264');
const wet=new Color('#688e80'), blue=new Color('#2b697d');
const groundColor=(x:number,y:number,z:number)=>{
  const a=(Math.sin(x*.27+Math.cos(z*.44))+Math.sin(z*.29-x*.174)+2)/4;
  return deep.clone().lerp(sage,a).lerp(gravel,Math.max(0,1-bank(x,z)*.64)*.82)
    .lerp(gravel,Math.max(0,y-1)*.05);
};
const roofs=['#765a50','#856851','#596a6c'];
function Cabin({x,z,i}:{x:number;z:number;i:number}){
  const shape=useMemo(()=>{const s=new Shape();s.moveTo(-.5,0);s.lineTo(.5,0);s.lineTo(.5,.61);s.lineTo(0,.91);s.lineTo(-.5,.61);s.closePath();return s;},[]);
  return <group position={[x,ground(x,z),z]} rotation={[0,.14+i*.21,0]}>
    <mesh position={[0,0,-.36]} castShadow receiveShadow>
      <extrudeGeometry args={[shape,{depth:.73,bevelEnabled:true,bevelThickness:.014,bevelSize:.014,bevelSegments:2}]}/>
      <meshStandardMaterial color={i%2?'#d0bca3':'#b8b6a0'} roughness={.82}/>
    </mesh>
    {[-1,1].map(side=><mesh key={side} position={[side*.276,.79,0]} rotation={[0,0,-side*.50]} castShadow>
      <boxGeometry args={[.64,.075,.90]}/><meshStandardMaterial color={roofs[i%roofs.length]} roughness={.74}/>
    </mesh>)}
    {[-.26,.26].map(side=><mesh key={side} position={[side,.4,.388]}>
      <planeGeometry args={[.19,.21]}/><meshStandardMaterial color="#47565d" metalness={.25} roughness={.31}/>
    </mesh>)}
  </group>;
}
export function Valley({t,night}:{t:number;night:number}){
  const {terrain,waterway,road,landMap,cloud,crowns}=useMemo(()=>{
    const terrain=strip(130,100,(u,v)=>{
      const x=u*104-52,z=v*85-35;return [x,ground(x,z),z];
    },groundColor);
    const waterway=strip(100,14,(u,v)=>{
      const x=u*104-52;return [x,water,river(x,(v-.5)*2.13)];
    },(x,_y,z)=>blue.clone().lerp(wet,Math.abs((z-center(x))/half(x))*.56+.06*Math.sin(x*.84+z)));
    const road=strip(100,3,(u,v)=>{
      const x=u*62-31,z=18.8+.87*Math.sin(x*.17)+(v-.5)*.91;return [x,ground(x,z)+.035,z];
    });
    const landMap=surfaceTexture('land');landMap.wrapS=landMap.wrapT=RepeatWrapping;landMap.repeat.set(22,20);
    const crowns=[0,1,2].map(seed=>{
      const g=new IcosahedronGeometry(1,4), p=g.getAttribute('position');
      for(let i=0;i<p.count;i++){
        const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
        const wobble=1+.105*Math.cos(8*x+3*y+seed)*Math.sin(7*z-3*y)+.065*Math.sin(13*y+8*z+seed);
        p.setXYZ(i,x*wobble,y*wobble,z*wobble);
      }
      g.deleteAttribute('normal');
      g.deleteAttribute('uv');
      const smooth=mergeVertices(g);
      smooth.computeVertexNormals();
      g.dispose();
      return smooth;
    });
    return {terrain,waterway,road,landMap,cloud:surfaceTexture('cloud'),crowns};
  },[]);
  useEffect(()=>()=>{terrain.dispose();waterway.dispose();road.dispose();landMap.dispose();cloud.dispose();crowns.forEach(g=>g.dispose());},[terrain,waterway,road,landMap,cloud,crowns]);
  const trees=useMemo(()=>Array.from({length:86},(_,i)=>{
    const x=((i*151)%641)/10-32,side=i%2?-1:1;
    const z=center(x)+side*(half(x)+1.6+(i*113%139)/10);
    return [x,z,.58+(i*53%103)/100] as const;
  }).filter(([x,z])=>Math.abs(x)>2.8||Math.min(Math.abs(z),Math.abs(z-16.5))>2.8),[]);
  return <>
    <mesh geometry={terrain} receiveShadow><meshStandardMaterial vertexColors map={landMap} roughness={.91}/></mesh>
    <mesh geometry={waterway} receiveShadow><meshStandardMaterial vertexColors roughness={.34} metalness={.18} envMapIntensity={.72}/></mesh>
    <mesh geometry={road} receiveShadow><meshStandardMaterial color="#a68e71" roughness={.9} side={DoubleSide}/></mesh>
    {Array.from({length:63},(_,i)=>{
      const x=-39+((i*163)%800)*.102+.4*Math.sin(t*.33+i),z=river(x,((i*37)%181)/100-.91);
      return <mesh key={i} rotation={[-Math.PI/2,0,.13*Math.sin(i)]} position={[x,water+.006,z]}>
        <planeGeometry args={[.36+(i%7)*.21,.016+(i%3)*.012]}/>
        <meshBasicMaterial color={night>.7?'#92a7bb':'#c6e8e5'} opacity={(1-night*.63)*(.10+.065*Math.sin(t*.95+i))} transparent depthWrite={false}/>
      </mesh>;
    })}
    {trees.map(([x,z,s],i)=><group key={i} position={[x,ground(x,z),z]} scale={s} rotation={[0,i*.77,0]}>
      <mesh position={[0,.44,0]} castShadow><cylinderGeometry args={[.048,.10,.91,8]}/><meshStandardMaterial color="#6d5946" roughness={.94}/></mesh>
      {Array.from({length:i%3===0?4:5},(_,k)=><mesh key={k} geometry={crowns[(i+k)%3]}
        position={k===0?[0,1.35,0]:[Math.cos(k*2.4+i)*.32,1.03+k*.10,Math.sin(k*2.4+i)*.34]}
        scale={i%3===0?[.34,.54-k*.032,.32]:[.49-k*.039,.44-k*.027,.42-k*.026]} castShadow receiveShadow><meshStandardMaterial color={['#496744','#55764f','#697f4b','#3f604e'][(i+k)%4]} roughness={.92}/>
      </mesh>)}
    </group>)}
    {Array.from({length:28},(_,i)=>{
      const x=-27.8+(i*87%551)*.1, z=river(x,i%2?-1.1:1.1);
      return <mesh key={i} position={[x,ground(x,z)+.035,z]} rotation={[.14,i*.83,.21]}
        scale={[.18+(i%5)*.065,.11+(i%4)*.031,.16+(i%3)*.047]} castShadow receiveShadow>
        <dodecahedronGeometry args={[1,1]}/>
        <meshStandardMaterial color={['#847d6c','#9e957c','#776e5f'][i%3]} roughness={.91}/>
      </mesh>;
    })}
    {night<.65&&[0,1,2,3].map(i=><group key={i} position={[-12+i*.73+.24*t,11.9+i*.15,-15-i*.83]}>
      {[-1,1].map(side=><mesh key={side} position={[side*.095,0,0]} scale={[.12,.017,.046]} rotation={[0,0,side*.6*Math.sin(t*11+i)]}>
        <sphereGeometry args={[1,7,5]}/><meshStandardMaterial color="#657789"/>
      </mesh>)}
    </group>)}
    {[-20.7,-18.9,-16.6,13.7,15.1].map((x,i)=><Cabin key={x} x={x} z={20.6+i*.36} i={i}/>)}
    {[-1,1].flatMap(side=>[0,1,2,3].map(i=><sprite key={side*10+i}
      position={[side*(10+4*i)+.14*t,13.1+(i%2)*1.5,-12-4*i]} scale={[10+i*1.6,2.9+i*.4,1]}>
      <spriteMaterial map={cloud} transparent opacity={.72-night*.41} depthWrite={false} color={night>.6?'#8da0bd':'#ffffff'}/>
    </sprite>))}
  </>;
}
