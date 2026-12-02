import {RoundedBox, useGLTF} from '@react-three/drei';
import {useMemo} from 'react';
import {staticFile} from 'remotion';
import {clone} from 'three/addons/utils/SkeletonUtils.js';
import type {Point3} from './stage';

export function MachinedPart({size, position, radius = 0.04, color = '#8399a1', metalness = 0.35}: {
  size: Point3; position?: Point3; radius?: number; color?: string; metalness?: number;
}) {
  return <RoundedBox args={size} position={position} radius={Math.max(0, Math.min(radius, ...size.map(v => v * 0.49)))}
    smoothness={2} castShadow receiveShadow>
    <meshStandardMaterial color={color} metalness={metalness} roughness={0.48}/>
  </RoundedBox>;
}

/** Model paths are repository assets under public/, not network URLs. */
export function LocalEquipmentGltf({asset}: {asset: string}) {
  const {scene} = useGLTF(staticFile(asset), false, false);
  const copy = useMemo(() => clone(scene), [scene]);
  // Cached glTF textures, materials and geometry remain owned by the loader.
  return <primitive object={copy} dispose={null}/>;
}
