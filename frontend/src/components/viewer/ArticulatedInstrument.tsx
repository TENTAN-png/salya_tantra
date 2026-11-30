import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { InstrumentMechanism } from '../../data/instrumentMechanisms';

type Point = [number, number];
type Side = 1 | -1;

interface Props {
  model: InstrumentMechanism;
  pressure: number;
  rotate: boolean;
  playing: boolean;
  color: string;
  roughness: number;
  wireframe: boolean;
}

function bevelProfile(points: Point[], depth: number) {
  const outline = new THREE.Shape(points.map(([x, y]) => new THREE.Vector2(x, y)));
  const bevel = depth * 0.15;
  const geometry = new THREE.ExtrudeGeometry(outline, {
    depth: depth - bevel * 2, steps: 1, bevelEnabled: true,
    bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2, curveSegments: 16,
  });
  geometry.translate(0, 0, -(depth - bevel * 2) / 2);
  return geometry;
}

function jawOutline(style: InstrumentMechanism['jawStyle'], side: Side): Point[] {
  switch (style) {
    case 'wolf':
      return side === 1
        ? [[0.13, 0.10], [-0.25, 0.23], [-0.34, 0.44], [-0.46, 0.28], [-0.61, 0.37], [-0.67, 0.23], [-0.86, 0.19], [-1, 0.08], [-0.98, 0.022], [-0.74, 0.015], [-0.45, 0.055], [0.12, -0.09]]
        : [[0.13, 0.11], [-0.23, 0.18], [-0.52, 0.18], [-0.88, 0.11], [-1, 0.033], [-0.78, 0.009], [-0.42, 0.035], [0.12, -0.09]];
    case 'toothed':
      return [[0.10, 0.11], [-0.38, 0.23], [-0.75, 0.21], [-1, 0.06], [-0.86, 0.015], [-0.72, 0.09], [-0.58, 0.02], [-0.43, 0.08], [-0.27, 0.05], [0.10, -0.10]];
    case 'curved':
      return [[0.12, 0.12], [-0.25, 0.17], [-0.68, 0.29], [-0.88, 0.20], [-1, 0.026], [-0.72, 0.123], [-0.42, 0.053], [0.12, -0.084]];
    case 'rounded':
      return [[0.10, 0.12], [-0.30, 0.19], [-0.60, 0.23], [-0.86, 0.18], [-1, 0.096], [-0.94, 0.024], [-0.72, 0.023], [-0.31, 0.049], [0.10, -0.10]];
    case 'offset':
      return [[0.10, 0.10], [-0.55, 0.11], [-0.77, 0.25], [-1, 0.23], [-0.98, 0.13], [-0.68, 0.035], [0.10, -0.085]];
    case 'straight':
      return [[0.10, 0.11], [-0.68, 0.124], [-0.95, 0.076], [-1, 0.014], [-0.54, 0.02], [0.10, -0.083]];
    default:
      return [[0.10, 0.12], [-0.35, 0.17], [-0.69, 0.13], [-1, 0.022], [-0.66, 0.022], [-0.31, 0.042], [0.10, -0.083]];
  }
}

function useArm(model: InstrumentMechanism, side: Side) {
  return useMemo(() => {
    const spring = model.kind === 'spring';
    const offset = spring ? -model.handleLength : 0;
    const grip = model.handleStyle === 'curved' ? 0.135 : 0.055;
    const length = model.handleLength;
    const armSide = model.kind === 'spread' ? side : -side;
    const handlePoints: Point[] = [[-0.12, -0.09], [0.14, -0.088], [length * 0.46, -0.023],
      [length * 0.82, grip - 0.085], [length, grip - 0.071], [length + 0.035, grip - 0.019],
      [length, grip + 0.042], [length * 0.83, grip + 0.044], [length * 0.45, 0.12], [0.12, 0.11], [-0.12, 0.105]];
    const jaw = jawOutline(model.jawStyle, side).map(([x, y]): Point => [x * model.jawLength + offset, y * side]);
    const handle = handlePoints.map(([x, y]): Point => [x + offset, (y + (model.kind === 'spread' ? Math.max(0, x) * 0.32 : 0)) * armSide]);
    return {
      jaw: bevelProfile(jaw, model.kind === 'shear' ? 0.075 : 0.14),
      handle: bevelProfile(handle, 0.106),
    };
  }, [model, side]);
}

function Arm({ model, side, color, roughness, wireframe, armRef, aperture }: Pick<Props, 'model' | 'color' | 'roughness' | 'wireframe'> & {
  side: Side; armRef: React.RefObject<THREE.Group | null>; aperture: React.RefObject<number>;
}) {
  const geometry = useArm(model, side);
  useEffect(() => () => {
    geometry.handle.dispose();
    geometry.jaw.dispose();
  }, [geometry]);
  const spring = model.kind === 'spring';
  const previousBend = useRef(-1);
  const restPositions = useMemo(() => [geometry.jaw, geometry.handle].map((part) => {
    const positions = part.getAttribute('position');
    return { part, positions, rest: Float32Array.from(positions.array) };
  }), [geometry]);

  useFrame(() => {
    if (!spring || Math.abs(aperture.current - previousBend.current) < 0.0001) return;
    previousBend.current = aperture.current;
    const span = model.handleLength + model.jawLength;
    for (const { part, positions, rest } of restPositions) {
      for (let i = 0; i < positions.count; i++) {
        const x = rest[i * 3];
        const distance = Math.max(0, -x);
        // The joined end stays fixed. The visible deflection increases toward the jaw.
        positions.setY(i, rest[i * 3 + 1] + side * aperture.current * distance * distance / span);
      }
      positions.needsUpdate = true;
      part.computeVertexNormals();
    }
  });

  const loop = model.handleStyle === 'ring';
  const jawLoop = model.jawStyle === 'loop';
  const z = spring ? 0 : side * (model.kind === 'shear' ? 0.045 : 0.065);
  const material = { color, metalness: 0.54, roughness, wireframe };

  return (
    <group ref={armRef} position={[spring ? model.handleLength : 0, 0, z]}>
      {jawLoop ? (
        <group>
          <mesh position={[-model.jawLength * 0.63, side * 0.12, 0]} scale={[1.38, 0.63, 1]}>
            <torusGeometry args={[0.155, 0.038, 10, 28]} />
            <meshStandardMaterial {...material} />
          </mesh>
          <mesh position={[-0.12, side * 0.064, 0]} rotation={[0, 0, -side * 0.33]}>
            <boxGeometry args={[0.25, 0.079, 0.09]} />
            <meshStandardMaterial {...material} />
          </mesh>
        </group>
      ) : <mesh geometry={geometry.jaw}><meshStandardMaterial {...material} /></mesh>}
      <mesh geometry={geometry.handle}><meshStandardMaterial {...material} /></mesh>
      {loop && (
        <mesh position={[model.handleLength * 0.98, -side * 0.16, 0]} scale={[1.16, 0.86, 1]}>
          <torusGeometry args={[0.137, 0.043, 10, 24]} />
          <meshStandardMaterial {...material} />
        </mesh>
      )}
    </group>
  );
}

export function ArticulatedInstrument({ model, pressure, rotate, playing, color, roughness, wireframe }: Props) {
  const display = useRef<THREE.Group>(null);
  const upper = useRef<THREE.Group>(null);
  const lower = useRef<THREE.Group>(null);
  const aperture = useRef(0.16);
  const phase = useRef(0);
  const spring = model.kind === 'spring';

  useFrame((_, delta) => {
    if (rotate && display.current) display.current.rotation.y += delta * 0.55;
    if (playing) phase.current += delta * 2.1;
    const force = playing ? (1 - Math.cos(phase.current)) / 2 : pressure;
    const travel = model.kind === 'spread' ? 0.04 + 0.22 * force : (spring ? 0.11 : 0.24) * (1 - force);
    aperture.current = THREE.MathUtils.damp(aperture.current, travel, 12, delta);
    const angle = spring ? 0 : -aperture.current;
    if (upper.current) upper.current.rotation.z = angle;
    if (lower.current) lower.current.rotation.z = -angle;
  });

  return (
    <group ref={display} rotation={[0.09, -0.17, 0.04]}>
      <group position={[(model.jawLength - model.handleLength) / 2, 0, 0]}>
        <Arm armRef={upper} aperture={aperture} model={model} side={1} color={color} roughness={roughness} wireframe={wireframe} />
        <Arm armRef={lower} aperture={aperture} model={model} side={-1} color={color} roughness={roughness} wireframe={wireframe} />
        {spring ? (
          <mesh position={[model.handleLength, 0, 0]} scale={[0.8, 1, 0.75]}>
            <sphereGeometry args={[0.12, 16, 12]} />
            <meshStandardMaterial color={color} metalness={0.54} roughness={roughness} wireframe={wireframe} />
          </mesh>
        ) : (
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.106, 0.106, 0.35, 24]} />
            <meshStandardMaterial color={color} metalness={0.66} roughness={0.26} wireframe={wireframe} />
          </mesh>
        )}
      </group>
    </group>
  );
}
