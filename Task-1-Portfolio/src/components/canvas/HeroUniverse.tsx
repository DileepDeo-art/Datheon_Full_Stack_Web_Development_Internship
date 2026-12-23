import React, { useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Float, Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import { useTheme } from '../../lib/theme';

interface SceneProps {
  isMobile: boolean;
  isDark: boolean;
}

const NeuralNetworkField: React.FC<{ count: number }> = ({ count }) => {
  const groupRef = useRef<THREE.Group>(null);

  const { positions, colors, linePositions } = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const points: THREE.Vector3[] = [];
    const palette = [
      new THREE.Color('#8B5CF6'),
      new THREE.Color('#22D3EE'),
      new THREE.Color('#3B82F6'),
      new THREE.Color('#C4B5FD'),
    ];

    for (let i = 0; i < count; i++) {
      const r = 3.2 + Math.random() * 5.2;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const x = r * Math.sin(phi) * Math.cos(theta) * 1.45;
      const y = r * Math.sin(phi) * Math.sin(theta) * 0.9;
      const z = r * Math.cos(phi) - 1.5;

      pos[i * 3] = x;
      pos[i * 3 + 1] = y;
      pos[i * 3 + 2] = z;
      points.push(new THREE.Vector3(x, y, z));

      const c = palette[i % palette.length];
      col[i * 3] = c.r;
      col[i * 3 + 1] = c.g;
      col[i * 3 + 2] = c.b;
    }

    const segments: number[] = [];
    const maxDist = 2.35;
    for (let i = 0; i < points.length; i++) {
      let connections = 0;
      for (let j = i + 1; j < points.length; j++) {
        if (connections >= 3) break;
        if (points[i].distanceTo(points[j]) < maxDist) {
          segments.push(
            points[i].x,
            points[i].y,
            points[i].z,
            points[j].x,
            points[j].y,
            points[j].z
          );
          connections++;
        }
      }
    }

    return {
      positions: pos,
      colors: col,
      linePositions: new Float32Array(segments),
    };
  }, [count]);

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    groupRef.current.rotation.y += delta * 0.045;
    groupRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.14) * 0.06;
  });

  return (
    <group ref={groupRef}>
      <points>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={positions.length / 3}
            array={positions}
            itemSize={3}
          />
          <bufferAttribute
            attach="attributes-color"
            count={colors.length / 3}
            array={colors}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          size={0.075}
          vertexColors
          transparent
          opacity={0.85}
          sizeAttenuation
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>

      <lineSegments>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={linePositions.length / 3}
            array={linePositions}
            itemSize={3}
          />
        </bufferGeometry>
        <lineBasicMaterial
          color="#6366F1"
          transparent
          opacity={0.14}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </lineSegments>
    </group>
  );
};

const EnergyCore: React.FC = () => {
  const outerRingRef = useRef<THREE.Mesh>(null);
  const innerRingRef = useRef<THREE.Mesh>(null);
  const tiltedRingRef = useRef<THREE.Mesh>(null);
  const coreRef = useRef<THREE.Mesh>(null);
  const wireRef = useRef<THREE.Mesh>(null);
  const haloRef = useRef<THREE.Mesh>(null);
  const satellitesRef = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    if (outerRingRef.current) {
      outerRingRef.current.rotation.z += delta * 0.2;
      outerRingRef.current.rotation.x = Math.PI * 0.42 + Math.sin(t * 0.4) * 0.09;
    }
    if (innerRingRef.current) {
      innerRingRef.current.rotation.z -= delta * 0.3;
      innerRingRef.current.rotation.y = Math.cos(t * 0.35) * 0.26;
    }
    if (tiltedRingRef.current) {
      tiltedRingRef.current.rotation.x += delta * 0.13;
      tiltedRingRef.current.rotation.y -= delta * 0.24;
    }
    if (coreRef.current) {
      coreRef.current.rotation.y += delta * 0.26;
      coreRef.current.rotation.x += delta * 0.12;
      const pulse = 1 + Math.sin(t * 1.8) * 0.05;
      coreRef.current.scale.setScalar(pulse);
    }
    if (wireRef.current) {
      wireRef.current.rotation.y -= delta * 0.18;
      wireRef.current.rotation.z += delta * 0.1;
    }
    if (haloRef.current) {
      const hPulse = 1 + Math.sin(t * 1.2) * 0.08;
      haloRef.current.scale.setScalar(hPulse);
    }
    if (satellitesRef.current) {
      satellitesRef.current.rotation.y += delta * 0.32;
      satellitesRef.current.rotation.z = Math.sin(t * 0.35) * 0.18;
    }
  });

  return (
    <Float speed={1.7} rotationIntensity={0.24} floatIntensity={0.48}>
      <group position={[0.45, 0.1, -1.25]}>
        {/* Luminous plasma core halo */}
        <mesh ref={haloRef}>
          <sphereGeometry args={[0.76, 32, 32]} />
          <meshBasicMaterial
            color="#22D3EE"
            transparent
            opacity={0.14}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>

        {/* Crystalline obsidian inner neural core */}
        <mesh ref={coreRef}>
          <icosahedronGeometry args={[1.08, 1]} />
          <meshStandardMaterial
            color="#0A0E1A"
            emissive="#6D28D9"
            emissiveIntensity={0.85}
            metalness={0.88}
            roughness={0.18}
          />
        </mesh>

        {/* Counter-rotating geodesic cyan lattice */}
        <mesh ref={wireRef}>
          <icosahedronGeometry args={[1.46, 1]} />
          <meshBasicMaterial
            color="#22D3EE"
            wireframe
            transparent
            opacity={0.36}
            blending={THREE.AdditiveBlending}
          />
        </mesh>

        {/* Orbiting holographic data satellites */}
        <group ref={satellitesRef}>
          {[
            [2.1, 0.4, 0, '#22D3EE'],
            [-2.0, -0.5, 0.7, '#8B5CF6'],
            [0.3, 1.9, -0.9, '#3B82F6'],
            [-0.4, -1.85, 0.8, '#22D3EE'],
          ].map(([x, y, z, color], idx) => (
            <mesh key={idx} position={[x as number, y as number, z as number]}>
              <octahedronGeometry args={[0.09, 0]} />
              <meshBasicMaterial color={color as string} />
            </mesh>
          ))}
        </group>

        {/* Orbital Ring 1 */}
        <mesh ref={outerRingRef}>
          <torusGeometry args={[2.55, 0.017, 16, 128]} />
          <meshBasicMaterial
            color="#8B5CF6"
            transparent
            opacity={0.6}
            blending={THREE.AdditiveBlending}
          />
        </mesh>

        {/* Orbital Ring 2 */}
        <mesh ref={innerRingRef}>
          <torusGeometry args={[1.95, 0.013, 16, 100]} />
          <meshBasicMaterial
            color="#22D3EE"
            transparent
            opacity={0.55}
            blending={THREE.AdditiveBlending}
          />
        </mesh>

        {/* Orbital Ring 3 */}
        <mesh ref={tiltedRingRef} rotation={[Math.PI / 3, Math.PI / 4, 0]}>
          <torusGeometry args={[3.2, 0.01, 12, 120]} />
          <meshBasicMaterial
            color="#3B82F6"
            transparent
            opacity={0.3}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
      </group>
    </Float>
  );
};

const CameraRig: React.FC = () => {
  const { camera, pointer } = useThree();

  useFrame(() => {
    const targetX = pointer.x * 0.72;
    const targetY = pointer.y * 0.42;
    camera.position.x = THREE.MathUtils.lerp(camera.position.x, targetX, 0.04);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, targetY, 0.04);
    camera.lookAt(0, 0, -1.2);
  });

  return null;
};

const FloorGrid: React.FC = () => (
  <gridHelper args={[34, 34, '#22D3EE', '#131A2C']} position={[0, -3.4, -2.5]}>
    <lineBasicMaterial attach="material" transparent opacity={0.16} color="#3B82F6" />
  </gridHelper>
);

const SceneContent: React.FC<SceneProps> = ({ isMobile, isDark }) => (
  <>
    <color attach="background" args={[isDark ? '#040507' : '#F4F7FB']} />
    <fog attach="fog" args={[isDark ? '#040507' : '#F4F7FB', 6.5, 19]} />

    <ambientLight intensity={isDark ? 0.35 : 0.85} />
    <pointLight position={[4, 4, 4]} intensity={isDark ? 22 : 16} color="#8B5CF6" distance={16} />
    <pointLight position={[-4, -2, 3]} intensity={isDark ? 18 : 14} color={isDark ? '#22D3EE' : '#0891B2'} distance={16} />
    <pointLight position={[0, 3, -4]} intensity={isDark ? 10 : 12} color="#3B82F6" distance={14} />

    <EnergyCore />
    <NeuralNetworkField count={isMobile ? 48 : 95} />
    <Sparkles
      count={isMobile ? 35 : 70}
      scale={[14, 9, 8]}
      size={1.6}
      speed={0.28}
      opacity={isDark ? 0.45 : 0.35}
      color={isDark ? '#A78BFA' : '#6D28D9'}
    />
    {!isMobile && <FloorGrid />}
    <CameraRig />
  </>
);

const HeroUniverse: React.FC<{ isMobile: boolean }> = ({ isMobile }) => {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  return (
    <div
      className={`absolute inset-0 pointer-events-none transition-opacity duration-500 ${
        isDark ? 'opacity-100' : 'opacity-45'
      }`}
      aria-hidden="true"
    >
      <Canvas
        dpr={isMobile ? [1, 1.25] : [1, 1.75]}
        camera={{ position: [0, 0, 6.8], fov: 46, near: 0.1, far: 40 }}
        gl={{
          antialias: !isMobile,
          powerPreference: 'high-performance',
          alpha: true,
        }}
        style={{ width: '100%', height: '100%' }}
      >
        <SceneContent isMobile={isMobile} isDark={isDark} />
      </Canvas>
      {/* Subtle edge vignette to ensure crisp typography contrast */}
      <div
        className="absolute inset-0"
        style={{
          background: isDark
            ? 'radial-gradient(ellipse at center, transparent 28%, rgba(4,5,7,0.82) 88%)'
            : 'radial-gradient(ellipse at center, transparent 32%, rgba(244,247,251,0.85) 88%)',
        }}
      />
      <div className="absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-void via-void/70 to-transparent" />
    </div>
  );
};

export default HeroUniverse;
