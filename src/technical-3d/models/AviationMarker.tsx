import {DoubleSide} from 'three';
import {MachinedPart} from '../geometry';
import type {Point3} from '../stage';

/** Display scale: radius 0.48 scene units. Cable axis Z. Split view is explanatory, not an installation sequence. */
export function AviationMarker({position, spread = 0}: {position?: Point3; spread?: number}) {
  const radius = 0.48;
  const opening = Math.asin(0.038 / radius);
  const separation = Math.max(0, Math.min(1, spread)) * 0.6;
  return <group name="aviation-marker" position={position}>
    {[1,-1].map(side => <group key={side} name={side > 0 ? 'upper-shell' : 'lower-shell'}
      position={[0, side * separation, 0]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} castShadow>
        <sphereGeometry args={[radius, 40, 20, side > 0 ? 0 : Math.PI, Math.PI, opening, Math.PI - 2 * opening]}/>
        <meshStandardMaterial color="#f86b23" roughness={0.42} side={DoubleSide}/>
      </mesh>
      {[-1,1].map(z => <group key={z} position={[0, side * 0.047, z * 0.478]}>
        {[-0.09,0.09].map(x => <group key={x} position={[x,0,0]}>
          <MachinedPart size={[0.115, 0.085, 0.17]} radius={0.019} color="#cf592a" metalness={0}/>
          {side > 0 && <mesh position={[0, 0.055, 0.035]} castShadow>
            <cylinderGeometry args={[0.023, 0.023, 0.027, 6]}/>
            <meshStandardMaterial color="#59656b" roughness={0.36} metalness={0.55}/>
          </mesh>}
        </group>)}
      </group>)}
    </group>)}
  </group>;
}
