import { Component, memo, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

const PARTICLE_COLORS = {
  clear: "#9adfff",
  cloudy: "#b9d2e2",
  rain: "#88c9ff",
  storm: "#9ecbff",
  snow: "#e8f6ff",
  fog: "#b0c7d6",
};

const QUALITY_CONFIG = {
  high: {
    ambient: 90,
    snow: 135,
    rain: 165,
    dpr: [1, 1.35],
    useWebGL: true,
    showClouds: true,
  },
  balanced: {
    ambient: 52,
    snow: 82,
    rain: 100,
    dpr: [1, 1.1],
    useWebGL: true,
    showClouds: true,
  },
  low: {
    ambient: 0,
    snow: 0,
    rain: 0,
    dpr: [1, 1],
    useWebGL: false,
    showClouds: false,
  },
};

function makeSeededRandom(seed) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function AtmosphericParticles({ weather, quality, paused }) {
  const geometryRef = useRef(null);
  const materialRef = useRef(null);

  const tier = QUALITY_CONFIG[quality] || QUALITY_CONFIG.balanced;
  const isRain = weather === "rain" || weather === "storm";
  const isSnow = weather === "snow";
  const count = isRain ? tier.rain : isSnow ? tier.snow : tier.ambient;
  const color = PARTICLE_COLORS[weather] || PARTICLE_COLORS.clear;

  const { positions, speeds } = useMemo(() => {
    const rand = makeSeededRandom(4207);
    const pos = new Float32Array(count * 3);
    const spd = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      pos[i * 3] = (rand() - 0.5) * 18;
      pos[i * 3 + 1] = (rand() - 0.5) * 12;
      pos[i * 3 + 2] = (rand() - 0.5) * 8 - 2;
      spd[i] = 0.4 + rand() * 0.9;
    }

    return { positions: pos, speeds: spd };
  }, [count]);

  useEffect(() => {
    const geo = geometryRef.current;
    const mat = materialRef.current;
    return () => {
      geo?.dispose();
      mat?.dispose();
    };
  }, [count]);

  useFrame((state, delta) => {
    if (paused) return;
    const geo = geometryRef.current;
    if (!geo) return;

    const attr = geo.getAttribute("position");
    const arr = attr.array;
    const dt = Math.min(delta, 0.05);
    const elapsed = state.clock.elapsedTime;

    for (let i = 0; i < count; i++) {
      const ix = i * 3;
      const iy = ix + 1;
      const speed = speeds[i];

      if (isRain) {
        arr[iy] -= dt * (5.2 + speed * 2.2);
        arr[ix] -= dt * 0.85;
      } else if (isSnow) {
        arr[iy] -= dt * (0.45 + speed * 0.42);
        arr[ix] += Math.sin(elapsed * 0.6 + i) * dt * 0.16;
      } else {
        arr[iy] += Math.sin(elapsed * 0.25 + i * 0.7) * dt * 0.045;
        arr[ix] += dt * 0.04 * speed;
      }

      if (arr[iy] < -6) arr[iy] = 6;
      if (arr[iy] > 6) arr[iy] = -6;
      if (arr[ix] < -9) arr[ix] = 9;
      if (arr[ix] > 9) arr[ix] = -9;
    }

    attr.needsUpdate = true;
  });

  if (count === 0) return null;

  const particleSize = isSnow ? 0.075 : isRain ? 0.048 : 0.052;
  const opacity = isRain ? 0.52 : isSnow ? 0.68 : 0.34;

  return (
    <points key={`pts-${count}`}>
      <bufferGeometry ref={geometryRef}>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        ref={materialRef}
        color={color}
        size={particleSize}
        transparent
        opacity={opacity}
        sizeAttenuation
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

class SceneErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return null;
    return this.props.children;
  }
}

function WeatherScene({
  weather = "clear",
  quality = "balanced",
  paused = false,
}) {
  const [pageHidden, setPageHidden] = useState(
    typeof document !== "undefined" ? document.hidden : false
  );

  useEffect(() => {
    const onVisChange = () => setPageHidden(document.hidden);
    document.addEventListener("visibilitychange", onVisChange);
    return () => document.removeEventListener("visibilitychange", onVisChange);
  }, []);

  const safeWeather = ["clear", "cloudy", "rain", "storm", "snow", "fog"].includes(weather)
    ? weather
    : "clear";

  const tier = QUALITY_CONFIG[quality] || QUALITY_CONFIG.balanced;
  const showReducedMotion =
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;

  const isPaused = paused || pageHidden || showReducedMotion;
  const shouldRenderWebGL = tier.useWebGL && !showReducedMotion && !paused;

  const isRain = safeWeather === "rain" || safeWeather === "storm";
  const isStorm = safeWeather === "storm";
  const isSnow = safeWeather === "snow";
  const isCloudyOrFog = safeWeather === "cloudy" || safeWeather === "fog" || isRain;

  return (
    <div
      className={`ox-scene weather-${safeWeather} quality-${quality}`}
      aria-hidden="true"
    >
      <div className="ox-scene-atmosphere" />

      {shouldRenderWebGL && (
        <div className="ox-scene-canvas">
          <SceneErrorBoundary>
            <Canvas
              frameloop={isPaused ? "never" : "always"}
              camera={{ position: [0, 0, 7], fov: 50 }}
              dpr={tier.dpr}
              gl={{
                antialias: false,
                alpha: true,
                powerPreference: quality === "high" ? "default" : "low-power",
                stencil: false,
                depth: false,
              }}
            >
              <AtmosphericParticles
                weather={safeWeather}
                quality={quality}
                paused={isPaused}
              />
            </Canvas>
          </SceneErrorBoundary>
        </div>
      )}

      {tier.showClouds && isCloudyOrFog && <div className="ox-scene-clouds" />}
      {tier.showClouds && (safeWeather === "fog" || safeWeather === "cloudy") && (
        <div className="ox-scene-fog-layer" />
      )}
      {isRain && !showReducedMotion && <div className="ox-scene-rain" />}
      {isSnow && !showReducedMotion && <div className="ox-scene-snow" />}
      {isStorm && quality !== "low" && !showReducedMotion && (
        <div className="ox-scene-lightning" />
      )}

      <div className="ox-scene-grid" />
      <div className="ox-scene-vignette" />
    </div>
  );
}

export default memo(WeatherScene);
