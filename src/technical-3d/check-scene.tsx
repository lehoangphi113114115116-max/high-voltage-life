import {AbsoluteFill, Composition, registerRoot, useCurrentFrame} from 'remotion';
import {TechnicalStage, easedFrame, equipmentModels, revealState} from './index';

export function EngineCheck({post = false}: {post?: boolean}) {
  const frame = useCurrentFrame();
  const orbit = easedFrame(frame, 10, 45);
  const state = revealState(frame, 16, 53);
  const Model = equipmentModels['aviation-marker'].component;
  return <AbsoluteFill>
    <TechnicalStage pose={{eye: [2.5 + orbit * 0.7, 1.4 + orbit * 0.3, 3.4 - orbit * 1.3],
      target: [0, 0, 0], fov: 37}} fogRange={[6, 18]} post={post}>
      <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.025, 0.025, 4.8, 16]}/>
        <meshStandardMaterial color="#486373" roughness={0.44} metalness={0.35}/>
      </mesh>
      {state.visible && <Model spread={state.spread}/>}
      <mesh position={[0, -1.25, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[40, 40]}/>
        <meshStandardMaterial color="#87a99e" roughness={0.9}/>
      </mesh>
    </TechnicalStage>
  </AbsoluteFill>;
}

registerRoot(() => <Composition id="HVL-Technical3D-Check" component={EngineCheck} defaultProps={{post: false}}
  fps={30} durationInFrames={75} width={540} height={960}/>);
