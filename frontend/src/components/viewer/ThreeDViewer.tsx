import {
  Component,
  Suspense,
  useMemo,
  useRef,
  useState,
  type ComponentRef,
  type ReactNode,
} from 'react';
import {
  Center,
  ContactShadows,
  Html,
  OrbitControls,
  useGLTF,
} from '@react-three/drei';
import { Canvas, useFrame } from '@react-three/fiber';
import {
  Eye,
  EyeOff,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import * as THREE from 'three';
import type {
  InstrumentAnnotation,
  ProceduralInstrumentModel,
} from '../../types';

import { ArticulatedInstrument } from './ArticulatedInstrument';
import type { InstrumentMechanism } from '../../data/instrumentMechanisms';

export type MaterialFinish = 'tamra' | 'steel' | 'loha';

// Each part has an outer ring followed by any interior rings.
export type InstrumentRelief = readonly (readonly (readonly (readonly number[])[])[])[];

export interface ThreeDViewerProps {
  modelUrl?: string | null;
  relief?: InstrumentRelief;
  mechanism?: InstrumentMechanism;
  instrumentType?: ProceduralInstrumentModel | string | null;
  procedureType?: string | null;
  instrumentName?: string;
  sanskritName?: string;
  annotations?: InstrumentAnnotation[];
  initialFinish?: MaterialFinish;
  heightClassName?: string;
  className?: string;
}

const FINISH_MATERIALS: Record<
  MaterialFinish,
  { label: string; color: string; metalness: number; roughness: number; accent: string }
> = {
  tamra: {
    label: 'Tamra (Bronze)',
    color: '#C8956C',
    metalness: 0.85,
    roughness: 0.28,
    accent: '#8D5B34',
  },
  steel: {
    label: 'Polished Steel',
    color: '#D5DCE0',
    metalness: 0.92,
    roughness: 0.16,
    accent: '#64748B',
  },
  loha: {
    label: 'Loha (Tempered Iron)',
    color: '#5C646D',
    metalness: 0.78,
    roughness: 0.36,
    accent: '#3E2723',
  },
};

interface ModelErrorBoundaryProps {
  fallback: ReactNode;
  children: ReactNode;
}

interface ModelErrorBoundaryState {
  hasError: boolean;
}

class ModelErrorBoundary extends Component<
  ModelErrorBoundaryProps,
  ModelErrorBoundaryState
> {
  state: ModelErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ModelErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

function GltfInstrument({
  url,
  autoRotate,
}: {
  url: string;
  autoRotate: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const gltf = useGLTF(url);
  const clonedScene = useMemo(() => gltf.scene.clone(true), [gltf.scene]);

  useFrame((_, delta) => {
    if (autoRotate && groupRef.current) {
      groupRef.current.rotation.y += delta * 0.45;
    }
  });

  return (
    <group ref={groupRef}>
      <Center>
        <primitive object={clonedScene} scale={1.5} />
      </Center>
    </group>
  );
}

function ProceduralInstrument({
  kind,
  finish,
  wireframe,
  autoRotate,
}: {
  kind: string;
  finish: MaterialFinish;
  wireframe: boolean;
  autoRotate: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const mat = FINISH_MATERIALS[finish];

  const primaryMaterialProps = {
    color: mat.color,
    metalness: mat.metalness,
    roughness: mat.roughness,
    wireframe,
  };

  const accentMaterialProps = {
    color: mat.accent,
    metalness: 0.65,
    roughness: 0.4,
    wireframe,
  };

  useFrame((_, delta) => {
    if (autoRotate && groupRef.current) {
      groupRef.current.rotation.y += delta * 0.45;
    }
  });

  const normalized = kind.toLowerCase();

  return (
    <group ref={groupRef}>
      <Center>
        {normalized.includes('svastika') ? (
          /* Cruciform Svastika Yantra (Forceps) */
          <group rotation={[0.15, 0, Math.PI / 6]}>
            {/* Arm A */}
            <group rotation={[0, 0, 0.18]}>
              <mesh position={[0, -0.7, 0.03]} castShadow>
                <cylinderGeometry args={[0.045, 0.045, 1.5, 16]} />
                <meshStandardMaterial {...primaryMaterialProps} />
              </mesh>
              <mesh position={[0, -1.55, 0.03]} rotation={[Math.PI / 2, 0, 0]} castShadow>
                <torusGeometry args={[0.22, 0.045, 14, 28]} />
                <meshStandardMaterial {...accentMaterialProps} />
              </mesh>
              {/* Curved Jaw A */}
              <mesh position={[0.06, 0.55, 0.03]} rotation={[0, 0, -0.14]} castShadow>
                <boxGeometry args={[0.09, 0.95, 0.06]} />
                <meshStandardMaterial {...primaryMaterialProps} />
              </mesh>
              <mesh position={[0.14, 1.05, 0.03]} rotation={[0, 0, -0.45]} castShadow>
                <coneGeometry args={[0.055, 0.26, 8]} />
                <meshStandardMaterial {...primaryMaterialProps} />
              </mesh>
            </group>

            {/* Arm B */}
            <group rotation={[0, 0, -0.18]}>
              <mesh position={[0, -0.7, -0.03]} castShadow>
                <cylinderGeometry args={[0.045, 0.045, 1.5, 16]} />
                <meshStandardMaterial {...primaryMaterialProps} />
              </mesh>
              <mesh position={[0, -1.55, -0.03]} rotation={[Math.PI / 2, 0, 0]} castShadow>
                <torusGeometry args={[0.22, 0.045, 14, 28]} />
                <meshStandardMaterial {...accentMaterialProps} />
              </mesh>
              {/* Curved Jaw B */}
              <mesh position={[-0.06, 0.55, -0.03]} rotation={[0, 0, 0.14]} castShadow>
                <boxGeometry args={[0.09, 0.95, 0.06]} />
                <meshStandardMaterial {...primaryMaterialProps} />
              </mesh>
              <mesh position={[-0.14, 1.05, -0.03]} rotation={[0, 0, 0.45]} castShadow>
                <coneGeometry args={[0.055, 0.26, 8]} />
                <meshStandardMaterial {...primaryMaterialProps} />
              </mesh>
            </group>

            {/* Central Kilaka (Pivot Pin) */}
            <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
              <cylinderGeometry args={[0.09, 0.09, 0.16, 20]} />
              <meshStandardMaterial color="#FF9933" metalness={0.85} roughness={0.25} wireframe={wireframe} />
            </mesh>
          </group>
        ) : normalized.includes('sandamsha') ? (
          /* Sandamsha Yantra (Spring Dissecting Forceps) */
          <group rotation={[0.1, 0.3, 0]}>
            {/* Joined spring heel */}
            <mesh position={[0, -1.3, 0]} castShadow>
              <cylinderGeometry args={[0.1, 0.08, 0.35, 16]} />
              <meshStandardMaterial {...accentMaterialProps} />
            </mesh>
            {/* Left blade */}
            <mesh position={[-0.14, 0, 0]} rotation={[0, 0, -0.06]} castShadow>
              <boxGeometry args={[0.05, 2.4, 0.16]} />
              <meshStandardMaterial {...primaryMaterialProps} />
            </mesh>
            {/* Right blade */}
            <mesh position={[0.14, 0, 0]} rotation={[0, 0, 0.06]} castShadow>
              <boxGeometry args={[0.05, 2.4, 0.16]} />
              <meshStandardMaterial {...primaryMaterialProps} />
            </mesh>
            {/* Serrated tips */}
            <mesh position={[-0.06, 1.25, 0]} rotation={[0, 0, -0.18]} castShadow>
              <coneGeometry args={[0.05, 0.25, 4]} />
              <meshStandardMaterial {...primaryMaterialProps} />
            </mesh>
            <mesh position={[0.06, 1.25, 0]} rotation={[0, 0, 0.18]} castShadow>
              <coneGeometry args={[0.05, 0.25, 4]} />
              <meshStandardMaterial {...primaryMaterialProps} />
            </mesh>
          </group>
        ) : normalized.includes('mandalagra') ? (
          /* Mandalagra Shastra (Circular-headed Scalpel) */
          <group rotation={[0.15, 0.2, -0.15]}>
            {/* Fluted Handle */}
            <mesh position={[0, -0.7, 0]} castShadow>
              <cylinderGeometry args={[0.09, 0.11, 1.7, 16]} />
              <meshStandardMaterial {...accentMaterialProps} />
            </mesh>
            {/* Pommel cap */}
            <mesh position={[0, -1.6, 0]} castShadow>
              <sphereGeometry args={[0.12, 16, 16]} />
              <meshStandardMaterial color="#FF9933" metalness={0.8} roughness={0.25} wireframe={wireframe} />
            </mesh>
            {/* Neck */}
            <mesh position={[0, 0.45, 0]} castShadow>
              <cylinderGeometry args={[0.04, 0.07, 0.7, 16]} />
              <meshStandardMaterial {...primaryMaterialProps} />
            </mesh>
            {/* Circular Disc Blade */}
            <mesh position={[0, 0.98, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
              <cylinderGeometry args={[0.32, 0.32, 0.03, 32]} />
              <meshStandardMaterial {...primaryMaterialProps} />
            </mesh>
          </group>
        ) : normalized.includes('nadi') ? (
          /* Nadi Yantra (Tubular Speculum / Cannula) */
          <group rotation={[0.25, 0.4, 0]}>
            <mesh position={[0, 0, 0]} castShadow>
              <cylinderGeometry args={[0.22, 0.22, 2.2, 28, 1, true]} />
              <meshStandardMaterial
                {...primaryMaterialProps}
                side={THREE.DoubleSide}
              />
            </mesh>
            {/* Proximal flared collar */}
            <mesh position={[0, -1.1, 0]} castShadow>
              <cylinderGeometry args={[0.36, 0.22, 0.25, 28, 1, true]} />
              <meshStandardMaterial
                {...accentMaterialProps}
                side={THREE.DoubleSide}
              />
            </mesh>
            <mesh position={[0, -1.22, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
              <torusGeometry args={[0.36, 0.035, 12, 32]} />
              <meshStandardMaterial {...accentMaterialProps} />
            </mesh>
          </group>
        ) : normalized.includes('shalaka') ? (
          /* Shalaka Yantra (Surgical Probe / Director) */
          <group rotation={[0.12, 0, -0.2]}>
            <mesh position={[0, 0, 0]} castShadow>
              <cylinderGeometry args={[0.04, 0.04, 2.6, 16]} />
              <meshStandardMaterial {...primaryMaterialProps} />
            </mesh>
            {/* Mid grip rings */}
            <mesh position={[0, -0.35, 0]} castShadow>
              <cylinderGeometry args={[0.075, 0.075, 0.45, 16]} />
              <meshStandardMaterial {...accentMaterialProps} />
            </mesh>
            {/* Bulbous probe tip */}
            <mesh position={[0, 1.32, 0]} castShadow>
              <sphereGeometry args={[0.085, 16, 16]} />
              <meshStandardMaterial {...primaryMaterialProps} />
            </mesh>
            {/* Flat spatula tail */}
            <mesh position={[0, -1.35, 0]} castShadow>
              <boxGeometry args={[0.18, 0.28, 0.03]} />
              <meshStandardMaterial {...primaryMaterialProps} />
            </mesh>
          </group>
        ) : normalized.includes('karapatra') ? (
          /* Karapatra Shastra (Surgical Saw) */
          <group rotation={[0.1, 0.25, -0.2]}>
            <mesh position={[0, -1.0, 0]} castShadow>
              <cylinderGeometry args={[0.1, 0.12, 1.1, 14]} />
              <meshStandardMaterial {...accentMaterialProps} />
            </mesh>
            <mesh position={[0, 0.35, 0]} castShadow>
              <boxGeometry args={[0.26, 1.65, 0.035]} />
              <meshStandardMaterial {...primaryMaterialProps} />
            </mesh>
            {Array.from({ length: 8 }).map((_, idx) => (
              <mesh
                key={idx}
                position={[0.16, -0.3 + idx * 0.19, 0]}
                rotation={[0, 0, -Math.PI / 2]}
                castShadow
              >
                <coneGeometry args={[0.06, 0.1, 3]} />
                <meshStandardMaterial {...primaryMaterialProps} />
              </mesh>
            ))}
          </group>
        ) : (
          /* Default: Vriddhipatra Shastra (Classical Leaf-Bladed Lancet) */
          <group rotation={[0.12, 0.2, -0.15]}>
            {/* Handle */}
            <mesh position={[0, -0.85, 0]} castShadow>
              <cylinderGeometry args={[0.085, 0.105, 1.5, 16]} />
              <meshStandardMaterial {...accentMaterialProps} />
            </mesh>
            {/* Bolster ring */}
            <mesh position={[0, -0.05, 0]} castShadow>
              <cylinderGeometry args={[0.12, 0.12, 0.14, 20]} />
              <meshStandardMaterial color="#FF9933" metalness={0.85} roughness={0.22} wireframe={wireframe} />
            </mesh>
            {/* Tang / Neck */}
            <mesh position={[0, 0.2, 0]} castShadow>
              <boxGeometry args={[0.09, 0.4, 0.04]} />
              <meshStandardMaterial {...primaryMaterialProps} />
            </mesh>
            {/* Curved Leaf Blade */}
            <mesh position={[0.04, 0.85, 0]} rotation={[0, 0, -0.08]} castShadow>
              <boxGeometry args={[0.22, 0.95, 0.025]} />
              <meshStandardMaterial {...primaryMaterialProps} />
            </mesh>
            <mesh position={[0.09, 1.45, 0]} rotation={[0, 0, -0.22]} castShadow>
              <coneGeometry args={[0.11, 0.34, 4]} />
              <meshStandardMaterial {...primaryMaterialProps} />
            </mesh>
          </group>
        )}
      </Center>
    </group>
  );
}

function ProceduralProcedureDemo({
  procedureType,
  finish,
  wireframe,
  autoRotate,
}: {
  procedureType: string;
  finish: MaterialFinish;
  wireframe: boolean;
  autoRotate: boolean;
}) {
  const rootRef = useRef<THREE.Group>(null);
  const toolRef = useRef<THREE.Group>(null);
  const targetRef = useRef<THREE.Mesh>(null);
  const mat = FINISH_MATERIALS[finish];
  const mode = procedureType.toLowerCase();

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    if (autoRotate && rootRef.current) {
      rootRef.current.rotation.y += delta * 0.25;
    }
    if (!toolRef.current) return;

    if (mode.includes('chedana')) {
      // Sweeping excision arc
      toolRef.current.position.set(Math.sin(t * 2) * 0.65, 0.45 + Math.abs(Math.cos(t * 2)) * 0.15, 0);
      toolRef.current.rotation.z = -0.35 + Math.sin(t * 2) * 0.25;
      if (targetRef.current) {
        targetRef.current.scale.setScalar(0.85 + 0.15 * Math.cos(t * 2));
      }
    } else if (mode.includes('bhedana')) {
      // Vertical incision plunge
      toolRef.current.position.set(Math.sin(t * 1.5) * 0.4, 0.35 + Math.sin(t * 3) * 0.28, 0);
      toolRef.current.rotation.z = 0;
    } else if (mode.includes('lekhana')) {
      // Back-and-forth scraping motion
      toolRef.current.position.set(Math.sin(t * 3.5) * 0.7, 0.28, 0);
      toolRef.current.rotation.z = -0.5;
    } else if (mode.includes('vedhana')) {
      // Puncturing thrust along axis
      toolRef.current.position.set(0, 0.4 + Math.sin(t * 2.5) * 0.45, 0);
    } else if (mode.includes('eshana')) {
      // Probing into sinus tract
      toolRef.current.position.set(Math.sin(t * 1.5) * 0.08, 0.35 + Math.sin(t * 2) * 0.38, 0);
    } else if (mode.includes('aharana')) {
      // Grasping and upward extraction
      const lift = (Math.sin(t * 2) + 1) * 0.3;
      toolRef.current.position.set(0, 0.25 + lift, 0);
      if (targetRef.current) {
        targetRef.current.position.y = -0.15 + lift;
      }
    } else if (mode.includes('visravana')) {
      // Drainage along inclined cannula
      toolRef.current.position.set(0, 0.3 + Math.sin(t * 2) * 0.1, 0);
      toolRef.current.rotation.z = 0.4;
    } else if (mode.includes('sivana')) {
      // Curved suturing arc
      toolRef.current.position.set(Math.sin(t * 2.2) * 0.55, 0.35 + Math.cos(t * 2.2) * 0.25, 0);
      toolRef.current.rotation.z = Math.cos(t * 2.2) * 0.6;
    } else {
      // Para-surgical (Kshara / Agni / Jalauka)
      toolRef.current.position.set(Math.sin(t * 1.8) * 0.35, 0.35 + Math.sin(t * 3.6) * 0.12, 0);
    }
  });

  return (
    <group ref={rootRef}>
      <Center>
        <group>
          {/* Anatomical tissue / surgical bed */}
          <mesh position={[0, -0.55, 0]} receiveShadow castShadow>
            <boxGeometry args={[2.2, 0.45, 1.4]} />
            <meshStandardMaterial color="#C8956C" roughness={0.65} metalness={0.08} wireframe={wireframe} />
          </mesh>

          {/* Target lesion / Shalya / tract */}
          <mesh ref={targetRef} position={[0, -0.22, 0]} castShadow>
            {mode.includes('eshana') || mode.includes('visravana') ? (
              <cylinderGeometry args={[0.18, 0.24, 0.55, 20, 1, true]} />
            ) : mode.includes('sivana') ? (
              <boxGeometry args={[1.3, 0.12, 0.08]} />
            ) : (
              <sphereGeometry args={[0.26, 20, 20]} />
            )}
            <meshStandardMaterial
              color={mode.includes('agni') ? '#FF6B35' : mode.includes('kshara') ? '#10B981' : '#D97706'}
              roughness={0.4}
              metalness={0.2}
              wireframe={wireframe}
            />
          </mesh>

          {/* Animated Surgical Instrument */}
          <group ref={toolRef} position={[0, 0.5, 0]}>
            <mesh position={[0, 0.65, 0]} castShadow>
              <cylinderGeometry args={[0.06, 0.075, 1.1, 16]} />
              <meshStandardMaterial color={mat.accent} metalness={0.7} roughness={0.35} wireframe={wireframe} />
            </mesh>
            <mesh position={[0, -0.05, 0]} castShadow>
              {mode.includes('aharana') ? (
                <coneGeometry args={[0.14, 0.45, 6]} />
              ) : mode.includes('sivana') ? (
                <torusGeometry args={[0.2, 0.03, 12, 24, Math.PI]} />
              ) : (
                <boxGeometry args={[0.14, 0.55, 0.03]} />
              )}
              <meshStandardMaterial color={mat.color} metalness={mat.metalness} roughness={mat.roughness} wireframe={wireframe} />
            </mesh>
          </group>
        </group>
      </Center>
    </group>
  );
}

function InstrumentReliefModel({
  relief, rotate, finish, wireframe,
}: { relief: InstrumentRelief; rotate: boolean; finish: MaterialFinish; wireframe: boolean }) {
  const group = useRef<THREE.Group>(null);
  const shapes = useMemo(() => relief.map(([outline, ...holes]) => {
    const points = (ring: typeof outline) => ring.map(([x, y]) => new THREE.Vector2(x / 85, y / 85));
    const result = new THREE.Shape(points(outline));
    result.holes = holes.map((ring) => new THREE.Path(points(ring)));
    return result;
  }), [relief]);
  const material = FINISH_MATERIALS[finish];

  useFrame((_, delta) => {
    if (rotate && group.current) group.current.rotation.y += delta * 0.65;
  });

  return (
    <group ref={group} rotation={[0, -0.22, 0]}>
      <mesh position={[0, 0, -0.038]}>
        <extrudeGeometry args={[shapes, { depth: 0.076, bevelEnabled: false, steps: 1 }]} />
        <meshStandardMaterial color={material.color} metalness={0.48} roughness={material.roughness} wireframe={wireframe} />
      </mesh>
    </group>
  );
}

export function ThreeDViewer({
  modelUrl,
  relief,
  mechanism,
  instrumentType = 'default',
  procedureType,
  instrumentName = 'Classical Surgical Instrument',
  sanskritName,
  annotations = [],
  initialFinish = 'tamra',
  heightClassName = 'h-[420px]',
  className = '',
}: ThreeDViewerProps) {
  const controlsRef = useRef<ComponentRef<typeof OrbitControls>>(null);
  const [autoRotate, setAutoRotate] = useState(!mechanism);
  const [wireframe, setWireframe] = useState(false);
  const [showAnnotations, setShowAnnotations] = useState(true);
  const [finish, setFinish] = useState<MaterialFinish>(initialFinish);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [plateReset, setPlateReset] = useState(0);
  const [pressure, setPressure] = useState(0);
  const [playingMotion, setPlayingMotion] = useState(false);
  const finishMaterial = FINISH_MATERIALS[finish];

  const fallbackModel = procedureType ? (
    <ProceduralProcedureDemo
      procedureType={procedureType}
      finish={finish}
      wireframe={wireframe}
      autoRotate={autoRotate}
    />
  ) : (
    <ProceduralInstrument
      kind={instrumentType ?? 'default'}
      finish={finish}
      wireframe={wireframe}
      autoRotate={autoRotate}
    />
  );

  function handleResetCamera() {
    controlsRef.current?.reset();
    if (relief || mechanism) setPlateReset((revision) => revision + 1);
    if (mechanism) {
      setPressure(0);
      setPlayingMotion(false);
      setAutoRotate(false);
    }
  }

  return (
    <div
      className={`relative flex flex-col overflow-hidden rounded-2xl border border-gold/50 bg-gradient-to-b from-dark-teal-dark via-[#0B3E3E] to-[#062929] shadow-md ${
        isFullscreen ? 'fixed inset-4 z-50 h-auto' : heightClassName
      } ${className}`}
    >
      {/* Top Info & Status Bar */}
      <div className="z-10 flex flex-wrap items-center justify-between gap-2 border-b border-cream/10 bg-dark-teal-dark/70 px-4 py-2.5 backdrop-blur-sm">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-saffron shrink-0" aria-hidden="true" />
            <span className="truncate text-sm font-semibold text-cream">
              {instrumentName}
            </span>
            {sanskritName && (
              <span className="sanskrit hidden sm:inline text-xs text-gold-light">
                ({sanskritName})
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <span className="rounded-full border border-gold/50 bg-cream/10 px-2 py-0.5 text-[11px] font-medium text-cream">
            {mechanism ? 'Articulated reconstruction' : relief ? 'Approximate 3D relief' : modelUrl ? '3D GLB Asset' : 'Procedural 3D Reconstruction'}
          </span>
          <button
            type="button"
            onClick={() => setIsFullscreen((prev) => !prev)}
            aria-label={isFullscreen ? 'Exit fullscreen' : 'Fullscreen 3D view'}
            className="rounded-lg border border-cream/20 bg-cream/10 p-1.5 text-cream hover:bg-cream/20 transition-colors"
          >
            {isFullscreen ? (
              <Minimize2 className="h-3.5 w-3.5" />
            ) : (
              <Maximize2 className="h-3.5 w-3.5" />
            )}
          </button>
        </div>
      </div>

      {/* 3D Canvas Viewport */}
      <div className="relative flex-1 w-full">
        <Canvas
          shadows
          dpr={[1, 2]}
          camera={{ position: [0, 0.6, 3.8], fov: 42 }}
          gl={{ antialias: true, alpha: true }}
        >
          {/* Studio Lighting Rig (offline-safe, no external HDRI fetches) */}
          <ambientLight intensity={0.65} color="#FFF8E7" />
          <hemisphereLight args={['#FFF8E7', '#0D4F4F', 0.7]} />
          <directionalLight
            position={[4, 6, 4]}
            intensity={1.9}
            color="#FFF5E0"
            castShadow
          />
          <directionalLight
            position={[-4, -2, -3]}
            intensity={0.75}
            color="#FF9933"
          />
          <pointLight position={[0, 3, -4]} intensity={0.9} color="#C8956C" />

          <Suspense fallback={fallbackModel}>
            {mechanism ? (
              <ArticulatedInstrument key={plateReset} model={mechanism} pressure={pressure} playing={playingMotion} rotate={autoRotate} color={finishMaterial.color} roughness={finishMaterial.roughness} wireframe={wireframe} />
            ) : relief ? (
              <InstrumentReliefModel key={plateReset} relief={relief} rotate={autoRotate} finish={finish} wireframe={wireframe} />
            ) : modelUrl ? (
              <ModelErrorBoundary fallback={fallbackModel}>
                <GltfInstrument url={modelUrl} autoRotate={autoRotate} />
              </ModelErrorBoundary>
            ) : (
              fallbackModel
            )}
          </Suspense>

          {/* Annotations */}
          {showAnnotations &&
            annotations.map((note, idx) => (
              <Html
                key={note.id ?? `${note.label}-${idx}`}
                position={note.position}
                center
                distanceFactor={6}
              >
                <div className="group relative">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full border border-cream bg-saffron text-[10px] font-bold text-dark-teal-dark shadow-md cursor-pointer">
                    {idx + 1}
                  </span>
                  <div className="pointer-events-none absolute left-1/2 bottom-full mb-2 w-44 -translate-x-1/2 rounded-lg border border-gold/50 bg-cream-light p-2 text-left text-[11px] text-warm-brown-dark opacity-0 shadow-lg transition-opacity group-hover:opacity-100">
                    <div className="font-semibold text-dark-teal">{note.label}</div>
                    <div className="mt-0.5 text-warm-brown leading-snug">
                      {note.description}
                    </div>
                  </div>
                </div>
              </Html>
            ))}

          <ContactShadows
            position={[0, -1.85, 0]}
            opacity={0.45}
            scale={6}
            blur={2.2}
            far={4}
            color="#041E1E"
          />

          <OrbitControls
            ref={controlsRef}
            enablePan={false}
            minDistance={1.8}
            maxDistance={7.5}
            dampingFactor={0.08}
            enableDamping
          />
        </Canvas>

        {/* Bottom Controls Bar */}
        <div className="pointer-events-none absolute inset-x-3 bottom-3 flex flex-wrap items-center justify-between gap-2">
          <div className="pointer-events-auto flex flex-wrap items-center gap-1.5 rounded-xl border border-cream/15 bg-dark-teal-dark/80 p-1.5 backdrop-blur-md">
            <button
              type="button"
              onClick={() => setAutoRotate((prev) => !prev)}
              className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium text-cream hover:bg-cream/15 transition-colors"
            >
              {autoRotate ? (
                <>
                  <Pause className="h-3.5 w-3.5 text-saffron" />
                  <span>Pause</span>
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5 text-saffron" />
                  <span>Rotate</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleResetCamera}
              className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium text-cream hover:bg-cream/15 transition-colors"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset</span>
            </button>

            <button
              type="button"
              onClick={() => setWireframe((prev) => !prev)}
              aria-pressed={wireframe}
              className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
                wireframe
                  ? 'bg-saffron text-dark-teal-dark'
                  : 'text-cream hover:bg-cream/15'
              }`}
            >
              <span>Wireframe</span>
            </button>

            {annotations.length > 0 && (
              <button
                type="button"
                onClick={() => setShowAnnotations((prev) => !prev)}
                className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium text-cream hover:bg-cream/15 transition-colors"
              >
                {showAnnotations ? (
                  <Eye className="h-3.5 w-3.5 text-saffron" />
                ) : (
                  <EyeOff className="h-3.5 w-3.5" />
                )}
                <span>Labels</span>
              </button>
            )}
          </div>

          {!modelUrl && (
            <div className="pointer-events-auto flex items-center gap-1 rounded-xl border border-cream/15 bg-dark-teal-dark/80 p-1 backdrop-blur-md">
              {(Object.keys(FINISH_MATERIALS) as MaterialFinish[]).map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setFinish(key)}
                  title={FINISH_MATERIALS[key].label}
                  aria-pressed={finish === key}
                  className={`rounded-lg px-2 py-1 text-[11px] font-medium transition-colors ${
                    finish === key
                      ? 'bg-saffron text-dark-teal-dark'
                      : 'text-cream/85 hover:bg-cream/15'
                  }`}
                >
                  {key === 'tamra' ? 'Tamra' : key === 'steel' ? 'Steel' : 'Loha'}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
      {mechanism && (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-cream/15 bg-dark-teal-dark px-4 py-3 text-xs text-cream">
          <label className="flex min-w-40 flex-1 items-center gap-2">
            <span>Handle squeeze</span>
            <input type="range" min="0" max="100" value={Math.round(pressure * 100)}
              onChange={(event) => { setPlayingMotion(false); setPressure(Number(event.target.value) / 100); }}
              className="min-w-12 flex-1 accent-saffron" />
          </label>
          <button type="button" aria-pressed={playingMotion} onClick={() => setPlayingMotion((value) => !value)}
            className="rounded-lg border border-cream/30 px-3 py-1.5 font-medium hover:bg-cream/15">
            {playingMotion ? 'Stop mechanism' : 'Animate mechanism'}
          </button>
        </div>
      )}
    </div>
  );
}
