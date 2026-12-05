import {useThree} from '@react-three/fiber';
import {useEffect,useLayoutEffect,useMemo} from 'react';
import {CanvasTexture,PMREMGenerator,SRGBColorSpace,type Vector3Tuple} from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';

export const engineeringMaterials={
  galvanizedSteel:{color:'#a7b3b7',metalness:.72,roughness:.38},
  aluminum:{color:'#bcc7cb',metalness:.64,roughness:.34},
  rubber:{color:'#243139',metalness:.02,roughness:.84},
  porcelain:{color:'#eeeae0',metalness:.0,roughness:.23},
  glass:{color:'#8cbcc1',metalness:.07,roughness:.22},
  composite:{color:'#ed651e',metalness:.03,roughness:.46},
  concrete:{color:'#98998e',metalness:.0,roughness:.87},
} as const;

export function Bevel({size,radius,at,color,material='rubber'}:{
  size:Vector3Tuple;radius:number;at:Vector3Tuple;color?:string;material?:keyof typeof engineeringMaterials;
}){
  const [w,h,d]=size;
  const geometry=useMemo(()=>new RoundedBoxGeometry(w,h,d,3,Math.min(radius,w*.48,h*.48,d*.48)),[w,h,d,radius]);
  useEffect(()=>()=>geometry.dispose(),[geometry]);
  return <mesh geometry={geometry} position={at} castShadow receiveShadow>
    <meshStandardMaterial {...engineeringMaterials[material]} color={color??engineeringMaterials[material].color}/>
  </mesh>;
}

export function EngineeringLighting({night=0}:{night?:number}){
  const {gl,scene}=useThree();
  useLayoutEffect(()=>{
    const previous=scene.environment;
    const generator=new PMREMGenerator(gl);
    const room=new RoomEnvironment();
    const target=generator.fromScene(room,.037);
    room.dispose();generator.dispose();
    scene.environment=target.texture;
    return ()=>{scene.environment=previous;target.dispose();};
  },[gl,scene]);
  useLayoutEffect(()=>{scene.environmentIntensity=.63-night*.38;},[night,scene]);
  return <>
    <hemisphereLight args={['#d1e8f5','#77795f',1.10-night*.71]}/>
    <directionalLight position={[-13,18,12]} color={night>.65?'#a7bbde':'#fff1d9'}
      intensity={2.1-night*1.76} castShadow shadow-bias={-.0003} shadow-normalBias={.015}
      shadow-mapSize={[1024,1024]} shadow-camera-left={-25} shadow-camera-right={25}
      shadow-camera-top={22} shadow-camera-bottom={-23} shadow-camera-far={90} shadow-radius={3}/>
    <directionalLight position={[10,8,-15]} color="#aacaf1" intensity={.53-night*.13}/>
  </>;
}

export function surfaceTexture(kind:'land'|'composite'|'cloud'){
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=128;
  const ctx=canvas.getContext('2d');
  if(!ctx)throw new Error('Canvas 2D unavailable');
  const pixels=ctx.createImageData(128,128);
  for(let y=0;y<128;y++)for(let x=0;x<128;x++){
    const i=(y*128+x)*4;
    const grain=((237*x+149*y+89*x*y)%251)/250;
    const band=(Math.sin(x*.37+y*.17)+Math.sin(x*.95-y*.69))*.5;
    if(kind==='cloud'){
      const r=Math.hypot((x-63.5)/64,(y-63.5)/64);
      pixels.data.set([243,248,255,Math.round(199*Math.max(0,1-r)**1.8)],i);
      continue;
    }
    const light=kind==='land'?209+grain*40+band*7:230+grain*19+band*4;
    pixels.data.set([light,light,light,255],i);
  }
  ctx.putImageData(pixels,0,0);
  const texture=new CanvasTexture(canvas);
  texture.colorSpace=SRGBColorSpace;
  return texture;
}
