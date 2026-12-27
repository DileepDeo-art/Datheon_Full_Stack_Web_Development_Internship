import { memo, useEffect, useRef, useState } from "react";
import * as THREE from "three";

const MOOD_PALETTES = {
  clear: {
    bg: 0x02060e,
    fog: 0x040d1a,
    keyLight: 0x8be2ff,
    rimLight: 0x2d7cff,
    coreColor: 0x4ee4ff,
    cloudTint: "#4a8ab8",
    rayTint: "#74d4ff",
    lightningColor: 0xa6e5ff,
  },
  rain: {
    bg: 0x02050c,
    fog: 0x040b18,
    keyLight: 0x5fb4ff,
    rimLight: 0x1e56b8,
    coreColor: 0x3ea8ff,
    cloudTint: "#2f6090",
    rayTint: "#509ee8",
    lightningColor: 0xc2e6ff,
  },
  storm: {
    bg: 0x01040a,
    fog: 0x030814,
    keyLight: 0x76beff,
    rimLight: 0x2b5da8,
    coreColor: 0x62c6ff,
    cloudTint: "#31547c",
    rayTint: "#6db6ff",
    lightningColor: 0xdff2ff,
  },
  snow: {
    bg: 0x030913,
    fog: 0x071322,
    keyLight: 0xd0efff,
    rimLight: 0x6ea8d8,
    coreColor: 0xa8e4ff,
    cloudTint: "#81a8c8",
    rayTint: "#bfe8ff",
    lightningColor: 0xe6f6ff,
  },
  fog: {
    bg: 0x03070f,
    fog: 0x08131f,
    keyLight: 0x92b8ce,
    rimLight: 0x466d88,
    coreColor: 0x78b8d6,
    cloudTint: "#5a7a92",
    rayTint: "#8eb8cf",
    lightningColor: 0xb8d4e4,
  },
  cloudy: {
    bg: 0x020710,
    fog: 0x06101e,
    keyLight: 0x8ac4de,
    rimLight: 0x3f7098,
    coreColor: 0x66c8e8,
    cloudTint: "#527d9c",
    rayTint: "#7ebad6",
    lightningColor: 0xc4e4f5,
  },
};

function createCloudTexture(tintHex) {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");

  ctx.clearRect(0, 0, size, size);

  const puffs = [
    { x: 128, y: 128, r: 108, a: 0.36 },
    { x: 84, y: 140, r: 82, a: 0.28 },
    { x: 172, y: 122, r: 86, a: 0.26 },
    { x: 118, y: 96, r: 74, a: 0.22 },
    { x: 148, y: 156, r: 70, a: 0.2 },
  ];

  const col = new THREE.Color(tintHex);
  const r = Math.round(col.r * 255);
  const g = Math.round(col.g * 255);
  const b = Math.round(col.b * 255);

  puffs.forEach((p) => {
    const grad = ctx.createRadialGradient(p.x, p.y, p.r * 0.08, p.x, p.y, p.r);
    grad.addColorStop(0, `rgba(${r}, ${g}, ${b}, ${p.a})`);
    grad.addColorStop(0.5, `rgba(${r}, ${g}, ${b}, ${p.a * 0.4})`);
    grad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
  });

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

function createRayTexture(tintHex) {
  const w = 128;
  const h = 256;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");

  const col = new THREE.Color(tintHex);
  const r = Math.round(col.r * 255);
  const g = Math.round(col.g * 255);
  const b = Math.round(col.b * 255);

  const vGrad = ctx.createLinearGradient(0, 0, 0, h);
  vGrad.addColorStop(0, `rgba(${r}, ${g}, ${b}, 0.28)`);
  vGrad.addColorStop(0.55, `rgba(${r}, ${g}, ${b}, 0.09)`);
  vGrad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);

  ctx.fillStyle = vGrad;
  ctx.fillRect(0, 0, w, h);

  // Feather left and right edges into zero alpha
  ctx.globalCompositeOperation = "destination-in";
  const hGrad = ctx.createLinearGradient(0, 0, w, 0);
  hGrad.addColorStop(0, "rgba(0,0,0,0)");
  hGrad.addColorStop(0.5, "rgba(0,0,0,1)");
  hGrad.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = hGrad;
  ctx.fillRect(0, 0, w, h);

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

function createGlowTexture(colorHex) {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");

  const col = new THREE.Color(colorHex);
  const r = Math.round(col.r * 255);
  const g = Math.round(col.g * 255);
  const b = Math.round(col.b * 255);

  const grad = ctx.createRadialGradient(128, 128, 4, 128, 128, 128);
  grad.addColorStop(0, "rgba(240, 253, 255, 0.96)");
  grad.addColorStop(0.16, `rgba(${r}, ${g}, ${b}, 0.62)`);
  grad.addColorStop(0.46, `rgba(${r}, ${g}, ${b}, 0.16)`);
  grad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

function disposeObjectTree(root) {
  const geometries = new Set();
  const materials = new Set();
  const textures = new Set();

  root.traverse((obj) => {
    if (obj.geometry) geometries.add(obj.geometry);
    if (obj.material) {
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      mats.forEach((m) => {
        materials.add(m);
        if (m.map) textures.add(m.map);
        if (m.emissiveMap) textures.add(m.emissiveMap);
      });
    }
  });

  geometries.forEach((g) => g.dispose());
  textures.forEach((t) => t.dispose());
  materials.forEach((m) => m.dispose());
}

function detectWebGLSupport() {
  if (typeof window === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      window.WebGLRenderingContext &&
      (canvas.getContext("webgl2") || canvas.getContext("webgl"))
    );
  } catch {
    return false;
  }
}

/**
 * Fullscreen procedural 3D atmospheric world + mechanical Weather Reactor.
 * Orchestrates camera motion across all 8 scenes without React re-renders.
 */
function CinematicIntroCanvas({
  weather = "clear",
  stage = "void",
  exiting = false,
  quality = "balanced",
}) {
  const containerRef = useRef(null);
  const stageRef = useRef(stage);
  const exitingRef = useRef(exiting);
  const pointerRef = useRef({ x: 0, y: 0 });
  const [webglSupported] = useState(() => detectWebGLSupport());
  const webglFailed = !webglSupported;

  useEffect(() => {
    stageRef.current = stage;
  }, [stage]);

  useEffect(() => {
    exitingRef.current = exiting;
  }, [exiting]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || webglFailed) return undefined;

    const palette = MOOD_PALETTES[weather] || MOOD_PALETTES.clear;
    const isMobile = window.innerWidth <= 768;
    const particleCount =
      quality === "low" ? 48 : quality === "high" ? 160 : 96;
    const cloudCount = quality === "low" ? 8 : isMobile ? 10 : 16;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: quality === "high" && !isMobile,
        alpha: false,
        powerPreference: quality === "high" ? "default" : "low-power",
        stencil: false,
      });
    } catch {
      return undefined;
    }

    renderer.setPixelRatio(
      Math.min(window.devicePixelRatio || 1, quality === "high" ? 1.5 : 1.15)
    );
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(palette.bg);
    scene.fog = new THREE.FogExp2(palette.fog, 0.044);

    const camera = new THREE.PerspectiveCamera(
      45,
      container.clientWidth / Math.max(1, container.clientHeight),
      0.1,
      90
    );
    camera.position.set(0, 0.4, 13.4);

    // Three-point dramatic lighting
    const ambient = new THREE.AmbientLight(0x13263e, 0.8);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(palette.keyLight, 2.5);
    keyLight.position.set(6, 7, 7);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(palette.rimLight, 1.8);
    rimLight.position.set(-7, -2.5, -5);
    scene.add(rimLight);

    const coreLight = new THREE.PointLight(palette.coreColor, 0, 18, 1.4);
    const lightningLight = new THREE.PointLight(palette.lightningColor, 0, 36, 1.15);
    lightningLight.position.set(-3.8, 5.2, -6.5);
    scene.add(lightningLight);

    // Shared procedural textures & materials
    const cloudTexture = createCloudTexture(palette.cloudTint);
    const rayTexture = createRayTexture(palette.rayTint);
    const glowTexture = createGlowTexture(palette.coreColor);

    const darkTitaniumMat = new THREE.MeshStandardMaterial({
      color: 0x152233,
      metalness: 0.9,
      roughness: 0.25,
    });

    const brushedSteelMat = new THREE.MeshStandardMaterial({
      color: 0x45607a,
      metalness: 0.86,
      roughness: 0.3,
    });

    const emissiveConduitMat = new THREE.MeshStandardMaterial({
      color: palette.coreColor,
      emissive: palette.coreColor,
      emissiveIntensity: 0.2,
      roughness: 0.18,
      metalness: 0.12,
    });

    // ---- Volumetric-style storm cloud chamber ----
    const cloudGroup = new THREE.Group();
    const planeGeo = new THREE.PlaneGeometry(1, 1);
    const cloudEntries = [];

    for (let i = 0; i < cloudCount; i++) {
      const mat = new THREE.MeshBasicMaterial({
        map: cloudTexture,
        transparent: true,
        opacity: 0.0,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(planeGeo, mat);
      const spreadX = Math.sin(i * 12.7) * 11.5;
      const spreadY = Math.cos(i * 7.3) * 4.8 + (i % 2 === 0 ? 1.6 : -1.8);
      const depthZ = -2.2 - (i / cloudCount) * 12.5;
      const scale = 6.8 + (i % 4) * 2.2;

      mesh.position.set(spreadX, spreadY, depthZ);
      mesh.scale.set(scale * 1.7, scale * 0.85, 1);
      mesh.rotation.z = (i * 0.43) % (Math.PI * 2);

      cloudGroup.add(mesh);
      cloudEntries.push({
        mesh,
        mat,
        baseX: spreadX,
        targetOpacity: 0.24 + (i % 3) * 0.1,
        speed: 0.08 + (i % 5) * 0.025,
        phase: i * 1.3,
      });
    }
    scene.add(cloudGroup);

    // ---- Volumetric god-ray light shafts ----
    const rayGroup = new THREE.Group();
    const rayEntries = [];
    const rayConfigs = [
      { x: -3.2, y: 2.2, z: -5.8, rot: -0.32, sx: 3.4, sy: 12.5 },
      { x: 1.8, y: 2.8, z: -6.4, rot: 0.24, sx: 4.1, sy: 13.5 },
      { x: 4.4, y: 1.9, z: -7.2, rot: 0.36, sx: 2.8, sy: 11.8 },
    ];
    rayConfigs.forEach((cfg, idx) => {
      const mat = new THREE.MeshBasicMaterial({
        map: rayTexture,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      const mesh = new THREE.Mesh(planeGeo, mat);
      mesh.position.set(cfg.x, cfg.y, cfg.z);
      mesh.rotation.z = cfg.rot;
      mesh.scale.set(cfg.sx, cfg.sy, 1);
      rayGroup.add(mesh);
      rayEntries.push({ mat, mesh, baseRot: cfg.rot, phase: idx * 1.7 });
    });
    scene.add(rayGroup);

    // ---- Giant Futuristic Metallic Weather Reactor ----
    const reactor = new THREE.Group();
    const targetReactorXDesktop = 0; // Centers during discovery & activation, glides right in brand/title
    reactor.position.set(0, isMobile ? 0.55 : 0.02, -2.0);
    reactor.scale.setScalar(isMobile ? 0.56 : 0.78);
    reactor.add(coreLight);

    const finGeo = new THREE.BoxGeometry(0.06, 0.5, 0.16);
    const ribGeo = new THREE.BoxGeometry(0.14, 0.28, 0.22);
    const pylonGeo = new THREE.CylinderGeometry(0.075, 0.12, 1.15, 8);
    const bladeGeo = new THREE.BoxGeometry(0.08, 0.42, 0.03);

    // Outer Containment Stator + 16 radial cooling fins + 4 cardinal anchor pylons
    const outerFrame = new THREE.Group();
    outerFrame.add(new THREE.Mesh(new THREE.TorusGeometry(2.75, 0.1, 16, 76), darkTitaniumMat));
    outerFrame.add(new THREE.Mesh(new THREE.TorusGeometry(2.62, 0.02, 8, 76), emissiveConduitMat));
    outerFrame.add(new THREE.Mesh(new THREE.TorusGeometry(2.89, 0.015, 8, 76), brushedSteelMat));

    for (let i = 0; i < 16; i++) {
      const angle = (i / 16) * Math.PI * 2;
      const fin = new THREE.Mesh(i % 2 === 0 ? finGeo : ribGeo, brushedSteelMat);
      fin.position.set(Math.cos(angle) * 2.75, Math.sin(angle) * 2.75, 0);
      fin.rotation.z = angle + Math.PI / 2;
      outerFrame.add(fin);
    }

    for (let i = 0; i < 4; i++) {
      const angle = (i / 4) * Math.PI * 2;
      const pylon = new THREE.Mesh(pylonGeo, darkTitaniumMat);
      pylon.position.set(Math.cos(angle) * 3.18, Math.sin(angle) * 3.18, 0);
      pylon.rotation.z = angle - Math.PI / 2;
      outerFrame.add(pylon);
    }
    reactor.add(outerFrame);

    // Mid counter-rotating gimbal ring + capacitor nodes
    const midGimbal = new THREE.Group();
    midGimbal.add(new THREE.Mesh(new THREE.TorusGeometry(2.08, 0.082, 14, 64), brushedSteelMat));
    midGimbal.add(new THREE.Mesh(new THREE.TorusGeometry(1.98, 0.018, 8, 64), emissiveConduitMat));
    for (let i = 0; i < 8; i++) {
      const angle = (i / 8) * Math.PI * 2;
      const node = new THREE.Mesh(ribGeo, darkTitaniumMat);
      node.position.set(Math.cos(angle) * 2.08, Math.sin(angle) * 2.08, 0);
      node.rotation.z = angle + Math.PI / 2;
      midGimbal.add(node);
    }
    midGimbal.rotation.set(0.46, 0.34, 0);
    reactor.add(midGimbal);

    // Inner precision turbine rotor (ring + 8 pitched blades)
    const innerTurbine = new THREE.Group();
    innerTurbine.add(new THREE.Mesh(new THREE.TorusGeometry(1.38, 0.056, 12, 56), darkTitaniumMat));
    innerTurbine.add(new THREE.Mesh(new THREE.TorusGeometry(1.31, 0.016, 8, 56), emissiveConduitMat));
    for (let i = 0; i < 8; i++) {
      const angle = (i / 8) * Math.PI * 2;
      const blade = new THREE.Mesh(bladeGeo, brushedSteelMat);
      blade.position.set(Math.cos(angle) * 1.08, Math.sin(angle) * 1.08, 0);
      blade.rotation.set(0.35, 0.25, angle + Math.PI / 2);
      innerTurbine.add(blade);
    }
    innerTurbine.rotation.set(-0.55, 0.72, 0.15);
    reactor.add(innerTurbine);

    // Central Plasma Core + Rotating Geodesic Containment Cage
    const coreSphereMat = new THREE.MeshBasicMaterial({
      color: 0xdffbff,
      fog: false,
      transparent: true,
      opacity: 0.96,
    });
    const coreSphere = new THREE.Mesh(new THREE.SphereGeometry(0.46, 32, 32), coreSphereMat);
    reactor.add(coreSphere);

    const cageMat = new THREE.MeshBasicMaterial({
      color: palette.coreColor,
      wireframe: true,
      transparent: true,
      opacity: 0.26,
      fog: false,
    });
    const energyCage = new THREE.Mesh(new THREE.IcosahedronGeometry(0.88, 1), cageMat);
    reactor.add(energyCage);

    const haloMat = new THREE.SpriteMaterial({
      map: glowTexture,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      depthTest: false,
      fog: false,
    });
    const haloSprite = new THREE.Sprite(haloMat);
    haloSprite.renderOrder = 3;
    haloSprite.scale.set(5.2, 5.2, 1);
    reactor.add(haloSprite);

    // Controlled 3D Shockwave Ring (expands once on reactor activation / exit)
    const shockMat = new THREE.MeshBasicMaterial({
      color: palette.coreColor,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      fog: false,
    });
    const shockRing = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.045, 10, 64), shockMat);
    reactor.add(shockRing);

    scene.add(reactor);

    // ---- Restrained Atmospheric Particles ----
    const partGeo = new THREE.BufferGeometry();
    const partPos = new Float32Array(particleCount * 3);
    const partSpeeds = new Float32Array(particleCount);
    for (let i = 0; i < particleCount; i++) {
      partPos[i * 3] = (Math.random() - 0.5) * 19;
      partPos[i * 3 + 1] = (Math.random() - 0.5) * 11;
      partPos[i * 3 + 2] = (Math.random() - 0.5) * 11 - 1;
      partSpeeds[i] = 0.25 + Math.random() * 0.72;
    }
    partGeo.setAttribute("position", new THREE.BufferAttribute(partPos, 3));
    const partMat = new THREE.PointsMaterial({
      color: palette.coreColor,
      size: 0.046,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    scene.add(new THREE.Points(partGeo, partMat));

    // Listeners
    const onPointerMove = (e) => {
      pointerRef.current.x = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      pointerRef.current.y = (e.clientY / Math.max(1, window.innerHeight)) * 2 - 1;
    };

    const onResize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = Math.max(1, container.clientHeight || window.innerHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    let tabHidden = document.hidden;
    const onVisibility = () => {
      tabHidden = document.hidden;
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("resize", onResize);
    document.addEventListener("visibilitychange", onVisibility);

    // ---- Main Cinematic Animation Loop ----
    let rafId = 0;
    let lastTime = performance.now();
    let elapsed = 0;

    let atmosReveal = 0;
    let reactorReveal = 0;
    let activation = 0;
    let shockProgress = 0;
    let shockFired = false;
    let currentReactorX = targetReactorXDesktop;

    let nextFlashAt = weather === "storm" ? 2.1 : 4.0;
    let flashIntensity = 0;

    const animate = (now) => {
      rafId = requestAnimationFrame(animate);
      if (tabHidden) {
        lastTime = now;
        return;
      }

      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      elapsed += dt;

      const s = stageRef.current;
      const isExiting = exitingRef.current;

      // Scene envelopes
      const wantAtmos = s === "void" ? 0.14 : 1.0;
      const wantReactor = s === "void" || s === "atmosphere" ? 0 : 1;
      const wantActivation =
        s === "activation" || s === "brand" || s === "init" || s === "ready" || s === "exiting"
          ? 1
          : 0.18;

      atmosReveal += (wantAtmos - atmosReveal) * Math.min(1, dt * 1.6);
      reactorReveal += (wantReactor - reactorReveal) * Math.min(1, dt * 1.9);
      activation += (wantActivation - activation) * Math.min(1, dt * 2.1);

      // Fire one controlled shockwave when Scene 04 activates
      if (s === "activation" && !shockFired) {
        shockFired = true;
        shockProgress = 0.01;
      }
      if (shockProgress > 0 && shockProgress < 1) {
        shockProgress = Math.min(1, shockProgress + dt * 0.72);
        shockRing.scale.setScalar(1 + shockProgress * 4.2);
        shockMat.opacity = (1 - shockProgress) * 0.65;
      } else {
        shockMat.opacity = 0;
      }

      // Clouds & volumetric god rays respond to activation light
      const cloudBoost = 1 + activation * 0.45 + flashIntensity * 0.03;
      cloudEntries.forEach((entry) => {
        entry.mesh.position.x =
          entry.baseX + Math.sin(elapsed * entry.speed + entry.phase) * 0.95;
        entry.mat.opacity = Math.min(0.55, entry.targetOpacity * atmosReveal * cloudBoost);
      });

      rayEntries.forEach((r) => {
        r.mat.opacity = atmosReveal * (0.42 + activation * 0.34 + Math.sin(elapsed * 0.4 + r.phase) * 0.08);
        r.mesh.rotation.z = r.baseRot + Math.sin(elapsed * 0.22 + r.phase) * 0.025;
      });

      // Distant atmospheric lightning flashes
      if (elapsed >= nextFlashAt && s !== "void") {
        flashIntensity = weather === "storm" ? 30 : 11;
        nextFlashAt = elapsed + (weather === "storm" ? 3.1 + Math.random() * 2.6 : 5.8 + Math.random() * 4.2);
      }
      flashIntensity *= Math.pow(0.04, dt);
      lightningLight.intensity = flashIntensity;

      // Reactor rotation speeds accelerate gracefully on activation
      const spinMult = 0.28 + activation * 0.95;
      outerFrame.rotation.z += dt * 0.07 * spinMult;
      midGimbal.rotation.x += dt * 0.24 * spinMult;
      midGimbal.rotation.y += dt * 0.16 * spinMult;
      innerTurbine.rotation.z -= dt * 0.75 * spinMult;
      innerTurbine.rotation.x -= dt * 0.18 * spinMult;
      energyCage.rotation.y -= dt * 0.42 * spinMult;
      energyCage.rotation.x += dt * 0.2 * spinMult;

      // Core ignition & emissive illumination
      const pulse = 1 + Math.sin(elapsed * 2.7) * 0.05;
      coreSphere.scale.setScalar((0.35 + reactorReveal * 0.65) * pulse);
      coreSphereMat.opacity = 0.55 + activation * 0.43;
      emissiveConduitMat.emissiveIntensity = 0.35 + activation * 1.9;
      cageMat.opacity = 0.16 + activation * 0.38;
      coreLight.intensity = activation * (18 + Math.sin(elapsed * 2.4) * 3.0);
      haloMat.opacity = reactorReveal * (0.42 + activation * 0.56);
      haloSprite.scale.setScalar(4.4 + activation * 2.6 + Math.sin(elapsed * 2.2) * 0.28);

      // Reactor position glides slightly behind/right during Logo/Title framing on desktop
      const wantX =
        !isMobile && (s === "brand" || s === "init" || s === "ready" || s === "exiting")
          ? 2.25
          : 0;
      const baseY = isMobile ? (s === "brand" || s === "init" || s === "ready" ? 1.05 : 0.45) : 0.02;
      currentReactorX += (wantX - currentReactorX) * Math.min(1, dt * 1.8);

      reactor.position.x = currentReactorX;
      reactor.position.y = baseY + Math.sin(elapsed * 0.68) * 0.07 - (1 - reactorReveal) * 1.6;
      reactor.position.z = -1.6 - (1 - reactorReveal) * 4.4;

      // Atmospheric drifting dust / rain streaks
      const isRainMood = weather === "rain" || weather === "storm";
      const posAttr = partGeo.getAttribute("position");
      const arr = posAttr.array;
      for (let i = 0; i < particleCount; i++) {
        const ix = i * 3;
        const iy = ix + 1;
        if (isRainMood) {
          arr[iy] -= dt * (2.6 + partSpeeds[i] * 1.9);
          arr[ix] -= dt * 0.42;
        } else {
          arr[iy] += Math.sin(elapsed * 0.4 + i) * dt * 0.08;
          arr[ix] += dt * 0.06 * partSpeeds[i];
        }
        if (arr[iy] < -5.5) arr[iy] = 5.5;
        if (arr[iy] > 5.5) arr[iy] = -5.5;
        if (arr[ix] < -9.5) arr[ix] = 9.5;
        if (arr[ix] > 9.5) arr[ix] = -9.5;
      }
      posAttr.needsUpdate = true;
      partMat.opacity = atmosReveal * (0.35 + activation * 0.22);

      // 8-scene cinematic camera direction (pull-back & dissolve on Scene 08 exit!)
      const targetZ = isExiting
        ? 11.2
        : s === "void"
          ? 13.0
          : s === "atmosphere"
            ? 10.2
            : s === "reactor"
              ? isMobile ? 8.6 : 7.8
              : s === "activation"
                ? isMobile ? 8.0 : 7.2
                : isMobile
                  ? 9.2
                  : 8.4;

      const orbitalX = s === "atmosphere" || s === "reactor" ? Math.sin(elapsed * 0.25) * 0.55 : 0;
      const targetX = orbitalX + pointerRef.current.x * 0.34;
      const targetY = 0.22 - pointerRef.current.y * 0.2;

      camera.position.z += (targetZ - camera.position.z) * Math.min(1, dt * (isExiting ? 2.4 : 1.15));
      camera.position.x += (targetX - camera.position.x) * Math.min(1, dt * 2.0);
      camera.position.y += (targetY - camera.position.y) * Math.min(1, dt * 2.0);
      camera.lookAt(currentReactorX * 0.24, isMobile ? 0.3 : 0, -1.8);

      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVisibility);
      disposeObjectTree(scene);
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [weather, quality, webglFailed]);

  if (webglFailed) {
    return (
      <div className={`iv2-fallback iv2-mood-${weather}`} aria-hidden="true">
        <div className="iv2-fallback-clouds" />
        <div className="iv2-fallback-core">
          <div className="iv2-fb-ring r1" />
          <div className="iv2-fb-ring r2" />
          <div className="iv2-fb-orb" />
        </div>
      </div>
    );
  }

  return <div ref={containerRef} className="iv2-canvas-host" aria-hidden="true" />;
}

export default memo(CinematicIntroCanvas);
