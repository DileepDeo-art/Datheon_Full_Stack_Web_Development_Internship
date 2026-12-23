import React, { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Sparkles } from '@react-three/drei';
import * as THREE from 'three';

interface GameIntroSceneProps {
  /** 0 -> 100 boot progress drives lighting activation & camera dolly */
  progress: number;
  /** True once in the Main Menu phase */
  inMenu: boolean;
  /** True during hyperspace camera push into the citadel portal */
  launching: boolean;
  isMobile: boolean;
  onReady?: () => void;
}

const CORRIDOR_BAYS = 9;
const BAY_SPACING = 7.2;

/**
 * Brutalist sci-fi monolith pillars flanking the wet reflective causeway,
 * overhead gantry beams, and crisp recessed LED edge strips.
 */
const MonolithCorridor: React.FC<{ power: number; isMobile: boolean }> = ({
  power,
  isMobile,
}) => {
  const bays = useMemo(
    () => Array.from({ length: isMobile ? 6 : CORRIDOR_BAYS }, (_, i) => -i * BAY_SPACING),
    [isMobile]
  );

  const matConcrete = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#0B0F18',
        metalness: 0.42,
        roughness: 0.58,
      }),
    []
  );

  const matBrushedMetal = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#151B2B',
        metalness: 0.85,
        roughness: 0.26,
      }),
    []
  );

  useEffect(() => {
    return () => {
      matConcrete.dispose();
      matBrushedMetal.dispose();
    };
  }, [matConcrete, matBrushedMetal]);

  const cyanIntensity = 0.25 + power * 2.1;
  const violetIntensity = 0.18 + power * 1.4;

  return (
    <group>
      {bays.map((z, idx) => {
        const bayOn = power > idx * 0.085 ? Math.min(1, (power - idx * 0.085) * 4.5) : 0.06;
        const isCyanBay = idx % 2 === 0;
        const stripColor = isCyanBay ? '#22D3EE' : '#8B5CF6';
        const stripIntensity = (isCyanBay ? cyanIntensity : violetIntensity) * bayOn;

        return (
          <group key={z} position={[0, 0, z]}>
            {/* Left angled brutalist monolith pillar */}
            <mesh position={[-6.4, 3.8, 0]} rotation={[0, 0.12, -0.06]} material={matConcrete}>
              <boxGeometry args={[2.1, 10.6, 2.6]} />
            </mesh>
            {/* Left inner beveled titanium rib */}
            <mesh position={[-5.25, 3.6, 0.6]} rotation={[0, 0.12, -0.06]} material={matBrushedMetal}>
              <boxGeometry args={[0.35, 9.4, 0.48]} />
            </mesh>
            {/* Left vertical edge light strip */}
            <mesh position={[-5.02, 3.5, 0.72]} rotation={[0, 0.12, -0.06]}>
              <boxGeometry args={[0.075, 8.2, 0.075]} />
              <meshStandardMaterial
                color={stripColor}
                emissive={stripColor}
                emissiveIntensity={stripIntensity}
                toneMapped={false}
              />
            </mesh>
            {/* Floor mirror reflection twin (fake wet-floor bounce for crisp 60fps reflections) */}
            <mesh position={[-5.02, -3.4, 0.72]} rotation={[0, 0.12, 0.06]}>
              <boxGeometry args={[0.085, 6.2, 0.085]} />
              <meshBasicMaterial
                color={stripColor}
                transparent
                opacity={0.18 * bayOn}
                depthWrite={false}
                blending={THREE.AdditiveBlending}
              />
            </mesh>

            {/* Right angled brutalist monolith pillar */}
            <mesh position={[6.4, 3.8, 0]} rotation={[0, -0.12, 0.06]} material={matConcrete}>
              <boxGeometry args={[2.1, 10.6, 2.6]} />
            </mesh>
            {/* Right inner beveled titanium rib */}
            <mesh position={[5.25, 3.6, 0.6]} rotation={[0, -0.12, 0.06]} material={matBrushedMetal}>
              <boxGeometry args={[0.35, 9.4, 0.48]} />
            </mesh>
            {/* Right vertical edge light strip */}
            <mesh position={[5.02, 3.5, 0.72]} rotation={[0, -0.12, 0.06]}>
              <boxGeometry args={[0.075, 8.2, 0.075]} />
              <meshStandardMaterial
                color={stripColor}
                emissive={stripColor}
                emissiveIntensity={stripIntensity}
                toneMapped={false}
              />
            </mesh>
            {/* Right floor mirror reflection twin */}
            <mesh position={[5.02, -3.4, 0.72]} rotation={[0, -0.12, -0.06]}>
              <boxGeometry args={[0.085, 6.2, 0.085]} />
              <meshBasicMaterial
                color={stripColor}
                transparent
                opacity={0.18 * bayOn}
                depthWrite={false}
                blending={THREE.AdditiveBlending}
              />
            </mesh>

            {/* Overhead monumental gantry beam */}
            <mesh position={[0, 8.75, 0]} material={matConcrete}>
              <boxGeometry args={[14.5, 1.35, 1.9]} />
            </mesh>
            {/* Overhead light aperture */}
            <mesh position={[0, 8.0, 0]}>
              <boxGeometry args={[4.4, 0.09, 0.32]} />
              <meshStandardMaterial
                color={isCyanBay ? '#CCFBF1' : '#EDE9FE'}
                emissive={isCyanBay ? '#22D3EE' : '#8B5CF6'}
                emissiveIntensity={stripIntensity * 0.95}
                toneMapped={false}
              />
            </mesh>

            {/* Volumetric light beam descending from overhead bay */}
            {!isMobile && idx % 2 === 0 && (
              <mesh position={[0, 3.6, 0]} rotation={[0.06, 0, idx % 4 === 0 ? 0.14 : -0.14]}>
                <coneGeometry args={[3.4, 9.6, 20, 1, true]} />
                <meshBasicMaterial
                  color={isCyanBay ? '#22D3EE' : '#8B5CF6'}
                  transparent
                  opacity={0.042 * bayOn}
                  side={THREE.DoubleSide}
                  depthWrite={false}
                  blending={THREE.AdditiveBlending}
                />
              </mesh>
            )}

            {/* Low causeway recessed guide markers */}
            <mesh position={[-2.9, 0.025, 0]}>
              <boxGeometry args={[0.06, 0.03, 3.6]} />
              <meshStandardMaterial
                color={stripColor}
                emissive={stripColor}
                emissiveIntensity={stripIntensity * 0.7}
                toneMapped={false}
              />
            </mesh>
            <mesh position={[2.9, 0.025, 0]}>
              <boxGeometry args={[0.06, 0.03, 3.6]} />
              <meshStandardMaterial
                color={stripColor}
                emissive={stripColor}
                emissiveIntensity={stripIntensity * 0.7}
                toneMapped={false}
              />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};

/**
 * Towering brutalist citadel gate & spinning holographic AI core at the horizon
 */
const CitadelPortal: React.FC<{ power: number; isMobile: boolean }> = ({ power, isMobile }) => {
  const outerRingRef = useRef<THREE.Mesh>(null);
  const innerRingRef = useRef<THREE.Mesh>(null);
  const coreRef = useRef<THREE.Mesh>(null);
  const beamRef = useRef<THREE.Mesh>(null);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    if (outerRingRef.current) {
      outerRingRef.current.rotation.z += delta * 0.14;
      outerRingRef.current.rotation.x = Math.sin(t * 0.35) * 0.12;
    }
    if (innerRingRef.current) {
      innerRingRef.current.rotation.z -= delta * 0.24;
      innerRingRef.current.rotation.y = Math.cos(t * 0.28) * 0.18;
    }
    if (coreRef.current) {
      coreRef.current.rotation.y += delta * 0.22;
      coreRef.current.rotation.x += delta * 0.11;
      coreRef.current.scale.setScalar(1 + Math.sin(t * 1.9) * 0.045);
    }
    if (beamRef.current) {
      beamRef.current.rotation.y += delta * 0.08;
    }
  });

  const portalZ = isMobile ? -38 : -54;
  const glowScale = 0.2 + power * 1.85;

  return (
    <group position={[0, 3.2, portalZ]}>
      {/* Flanking colossal dark obelisks */}
      <mesh position={[-7.5, 5.5, 2]}>
        <boxGeometry args={[4.4, 24, 3.8]} />
        <meshStandardMaterial color="#070A12" metalness={0.55} roughness={0.5} />
      </mesh>
      <mesh position={[7.5, 5.5, 2]}>
        <boxGeometry args={[4.4, 24, 3.8]} />
        <meshStandardMaterial color="#070A12" metalness={0.55} roughness={0.5} />
      </mesh>
      {/* Distant skybridge arch */}
      <mesh position={[0, 12.2, 2]}>
        <boxGeometry args={[20, 2.8, 3.4]} />
        <meshStandardMaterial color="#070A12" metalness={0.6} roughness={0.45} />
      </mesh>

      {/* Luminous energy backdrop behind the core */}
      <mesh position={[0, 1.2, -2.5]}>
        <circleGeometry args={[9.5, 48]} />
        <meshBasicMaterial
          color="#22D3EE"
          transparent
          opacity={0.075 * glowScale}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
      <mesh position={[0, 1.2, -1.6]}>
        <circleGeometry args={[5.5, 48]} />
        <meshBasicMaterial
          color="#8B5CF6"
          transparent
          opacity={0.11 * glowScale}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* Rotating monumental gate rings */}
      <mesh ref={outerRingRef} position={[0, 1.2, 0]}>
        <torusGeometry args={[5.2, 0.09, 16, 100]} />
        <meshStandardMaterial
          color="#8B5CF6"
          emissive="#8B5CF6"
          emissiveIntensity={glowScale}
          toneMapped={false}
        />
      </mesh>

      <mesh ref={innerRingRef} position={[0, 1.2, 0.4]}>
        <torusGeometry args={[3.9, 0.065, 16, 90]} />
        <meshStandardMaterial
          color="#22D3EE"
          emissive="#22D3EE"
          emissiveIntensity={glowScale * 1.1}
          toneMapped={false}
        />
      </mesh>

      {/* Suspended monolithic icosahedral core */}
      <mesh ref={coreRef} position={[0, 1.2, 0.6]}>
        <icosahedronGeometry args={[1.65, 1]} />
        <meshStandardMaterial
          color="#090D18"
          emissive="#4F46E5"
          emissiveIntensity={0.6 + power * 1.6}
          metalness={0.9}
          roughness={0.14}
        />
      </mesh>

      {/* Subtle vertical horizon light column */}
      <mesh ref={beamRef} position={[0, 6.5, -1.8]}>
        <cylinderGeometry args={[0.35, 1.9, 26, 16, 1, true]} />
        <meshBasicMaterial
          color="#67E8F9"
          transparent
          opacity={0.07 * glowScale}
          depthWrite={false}
          side={THREE.DoubleSide}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
    </group>
  );
};

/**
 * Wet dark reflective obsidian causeway with subtle seam grid
 */
const WetFloor: React.FC = () => (
  <group>
    {/* Main wet obsidian slab */}
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -28]}>
      <planeGeometry args={[48, 92]} />
      <meshStandardMaterial
        color="#05080F"
        metalness={0.92}
        roughness={0.14}
      />
    </mesh>
    {/* Architectural seam lines */}
    <gridHelper
      args={[90, 36, '#1E293B', '#0B1220']}
      position={[0, 0.012, -28]}
    />
  </group>
);

/**
 * Smooth Unreal-Engine-style cinematic camera dolly:
 * - Progresses steadily forward during Loading (0 -> 100)
 * - Gently breathes & responds to pointer parallax on Main Menu
 * - Surges forward through the portal gate on Launch
 */
const CinematicCameraRig: React.FC<{
  progress: number;
  inMenu: boolean;
  launching: boolean;
  isMobile: boolean;
}> = ({ progress, inMenu, launching, isMobile }) => {
  const { camera, pointer } = useThree();
  const launchZRef = useRef<number | null>(null);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const p = Math.min(1, Math.max(0, progress / 100));

    if (launching) {
      if (launchZRef.current === null) launchZRef.current = camera.position.z;
      camera.position.z = THREE.MathUtils.lerp(camera.position.z, -48, Math.min(1, delta * 3.6));
      camera.position.y = THREE.MathUtils.lerp(camera.position.y, 3.3, Math.min(1, delta * 2.8));
      camera.position.x = THREE.MathUtils.lerp(camera.position.x, 0, Math.min(1, delta * 3));
      camera.lookAt(0, 3.8, -56);
      return;
    }

    launchZRef.current = null;
    const startZ = isMobile ? 16 : 22;
    const endZ = isMobile ? -4 : -10;
    const easedP = 1 - Math.pow(1 - p, 2);

    const driftZ = inMenu ? Math.sin(t * 0.28) * 1.1 : 0;
    const targetZ = THREE.MathUtils.lerp(startZ, endZ, easedP) + driftZ;
    const targetX = (inMenu ? pointer.x * 1.35 : Math.sin(t * 0.35) * 0.25) * (isMobile ? 0.5 : 1);
    const targetY =
      THREE.MathUtils.lerp(1.7, 2.35, easedP) +
      (inMenu ? pointer.y * 0.45 : Math.sin(t * 0.42) * 0.08);

    camera.position.x = THREE.MathUtils.lerp(camera.position.x, targetX, 0.045);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, targetY, 0.045);
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, targetZ, 0.055);
    camera.lookAt(targetX * 0.15, 3.65, -54);
  });

  return null;
};

const SceneContents: React.FC<GameIntroSceneProps> = ({
  progress,
  inMenu,
  launching,
  isMobile,
  onReady,
}) => {
  const power = Math.min(1, Math.max(0.08, progress / 100));

  useEffect(() => {
    onReady?.();
  }, [onReady]);

  return (
    <>
      <color attach="background" args={['#020306']} />
      <fogExp2 attach="fog" args={['#03050A', isMobile ? 0.026 : 0.021]} />

      {/* Dramatic atmospheric lighting rig */}
      <ambientLight intensity={0.14 + power * 0.22} color="#6366F1" />
      <directionalLight position={[0, 14, 12]} intensity={0.5 + power * 0.9} color="#E0F2FE" />
      <pointLight
        position={[0, 5, -18]}
        intensity={18 + power * 60}
        distance={48}
        color="#22D3EE"
      />
      <pointLight
        position={[0, 6, -42]}
        intensity={25 + power * 75}
        distance={56}
        color="#8B5CF6"
      />
      <pointLight
        position={[0, 2.5, 4]}
        intensity={8 + power * 18}
        distance={26}
        color="#3B82F6"
      />

      <MonolithCorridor power={power} isMobile={isMobile} />
      <CitadelPortal power={power} isMobile={isMobile} />
      <WetFloor />

      {/* Floating atmospheric embers & dust motes */}
      <Sparkles
        count={isMobile ? 48 : 115}
        scale={[18, 9, 64]}
        position={[0, 3.8, -22]}
        size={isMobile ? 1.5 : 2.1}
        speed={0.22}
        opacity={0.3 + power * 0.45}
        color="#67E8F9"
      />
      <Sparkles
        count={isMobile ? 28 : 65}
        scale={[16, 8, 56]}
        position={[0, 3.5, -24]}
        size={1.6}
        speed={0.18}
        opacity={0.22 + power * 0.4}
        color="#A78BFA"
      />

      <CinematicCameraRig
        progress={progress}
        inMenu={inMenu}
        launching={launching}
        isMobile={isMobile}
      />
    </>
  );
};

const GameIntroScene: React.FC<GameIntroSceneProps> = (props) => (
  <Canvas
    dpr={props.isMobile ? [1, 1.25] : [1, 1.75]}
    camera={{ position: [0, 1.7, props.isMobile ? 16 : 22], fov: 50, near: 0.1, far: 120 }}
    gl={{
      antialias: !props.isMobile,
      powerPreference: 'high-performance',
      toneMapping: THREE.ACESFilmicToneMapping,
      toneMappingExposure: 1.05,
    }}
    style={{ width: '100%', height: '100%' }}
  >
    <SceneContents {...props} />
  </Canvas>
);

export default GameIntroScene;
