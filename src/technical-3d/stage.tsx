import {useThree} from '@react-three/fiber';
import {EffectComposer, Vignette} from '@react-three/postprocessing';
import {ThreeCanvas} from '@remotion/three';
import {useLayoutEffect, type ReactNode} from 'react';
import {useVideoConfig} from 'remotion';
import {PerspectiveCamera} from 'three';
import preset from '../../agent/video/stylized-technical-3d.json';

export type Point3 = [number, number, number];
export type CameraPose = {eye: Point3; target: Point3; fov: number};

function ShotCamera({pose}: {pose: CameraPose}) {
  const camera = useThree((state) => state.camera) as PerspectiveCamera;
  useLayoutEffect(() => {
    camera.position.set(...pose.eye);
    camera.lookAt(...pose.target);
    camera.fov = pose.fov;
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld(true);
  }, [camera, pose]);
  return null;
}

export function TechnicalStage({pose, children, shadows = true, post = preset.render.postprocessing.enabled,
  backdrop = '#b7d4df', fogRange}: {
  pose: CameraPose; children: ReactNode; shadows?: boolean; post?: boolean; backdrop?: string;
  fogRange?: [number, number];
}) {
  const {width, height} = useVideoConfig();
  const {render} = preset;
  const map = render.shadowMapSize;
  return <ThreeCanvas width={width} height={height} dpr={render.dpr} shadows={shadows}
    gl={{antialias: render.antialias, alpha: false}} camera={{near: 0.05, far: 120, fov: pose.fov}}>
    <color attach="background" args={[backdrop]}/>
    {fogRange && <fog attach="fog" args={[backdrop, ...fogRange]}/>}
    <ShotCamera pose={pose}/>
    <hemisphereLight args={['#dbeeff', '#756853', render.ambientIntensity]}/>
    <directionalLight position={[3.4, 6, 4.8]} color="#fff0db" intensity={render.keyIntensity} castShadow={shadows}
      shadow-mapSize={[map, map]} shadow-camera-left={-5} shadow-camera-right={5}
      shadow-camera-top={5} shadow-camera-bottom={-5} shadow-normalBias={0.018} shadow-radius={3}/>
    <directionalLight position={[-4, 2.6, -3]} color="#d0e7ff" intensity={render.fillIntensity}/>
    {children}
    {post && <EffectComposer multisampling={render.postprocessing.multisampling}>
      <Vignette {...render.postprocessing.vignette}/>
    </EffectComposer>}
  </ThreeCanvas>;
}
