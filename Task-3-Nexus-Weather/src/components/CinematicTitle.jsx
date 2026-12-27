import { memo, useMemo } from "react";
import { motion } from "framer-motion";

const NEXUS_LETTERS = "NEXUS".split("");
const WEATHER_LETTERS = "WEATHER".split("");

// Deterministic metallic shard trajectories so they fly inward from 3D space
const SHARD_CONFIGS = [
  { id: "s1", tx: -260, ty: -92, tz: 180, rx: 55, ry: -68, rz: -28, w: 68, h: 3, delay: 0.0 },
  { id: "s2", tx: 290, ty: -64, tz: 210, rx: -42, ry: 74, rz: 22, w: 54, h: 2, delay: 0.05 },
  { id: "s3", tx: -210, ty: 88, tz: 140, rx: 64, ry: 52, rz: 36, w: 46, h: 4, delay: 0.08 },
  { id: "s4", tx: 250, ty: 102, tz: 190, rx: -58, ry: -62, rz: -19, w: 62, h: 2, delay: 0.11 },
  { id: "s5", tx: -95, ty: -120, tz: 160, rx: 48, ry: 34, rz: 45, w: 38, h: 3, delay: 0.14 },
  { id: "s6", tx: 118, ty: 118, tz: 150, rx: -38, ry: -45, rz: -34, w: 42, h: 3, delay: 0.16 },
  { id: "s7", tx: -320, ty: 14, tz: 230, rx: 22, ry: 85, rz: 14, w: 72, h: 2, delay: 0.04 },
  { id: "s8", tx: 330, ty: -18, tz: 220, rx: -28, ry: -78, rz: -12, w: 60, h: 2, delay: 0.09 },
];

// Asymmetric 3D entry vectors per letter of "NEXUS"
const NEXUS_VECTORS = [
  { x: -72, y: -22, ry: 48, rx: 14, rz: -8 },
  { x: -34, y: 26, ry: -38, rx: -18, rz: 6 },
  { x: 0, y: -30, ry: 0, rx: 42, rz: 0 },
  { x: 34, y: 24, ry: 38, rx: -16, rz: -6 },
  { x: 74, y: -20, ry: -48, rx: 14, rz: 8 },
];

/**
 * Original monumental metallic 3D title assembly for NEXUS WEATHER — OMEGA X.
 * Uses GPU-composited transforms (no animated CSS blur filters) for smooth
 * 60 FPS playback on integrated GPUs.
 */
function CinematicTitle({
  active = false,
  reducedMotion = false,
  exiting = false,
  onSheenComplete,
}) {
  const letters = useMemo(() => NEXUS_LETTERS, []);
  const subLetters = useMemo(() => WEATHER_LETTERS, []);

  if (!active) return null;

  return (
    <motion.div
      className={`ct-root${exiting ? " is-exiting" : ""}`}
      initial={reducedMotion ? { opacity: 1 } : { opacity: 0 }}
      animate={
        exiting
          ? { opacity: 0, scale: 1.06, y: -12 }
          : { opacity: 1, scale: 1, y: 0 }
      }
      transition={{ duration: exiting ? 0.55 : 0.45, ease: [0.2, 0.8, 0.2, 1] }}
    >
      {/* Original geometric atmospheric emblem crest */}
      <motion.div
        className="ct-crest-row"
        initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: -14, scale: 0.9 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ delay: reducedMotion ? 0 : 0.2, duration: 0.55, ease: [0.2, 0.8, 0.2, 1] }}
      >
        <span className="ct-crest-line left" aria-hidden="true" />
        <span className="ct-crest-mark" aria-hidden="true">
          <svg viewBox="0 0 44 26" width="44" height="26" fill="none">
            <path d="M2 23 L13 3 L22 18 L31 3 L42 23" stroke="url(#ctCrestGrad)" strokeWidth="2.2" strokeLinecap="square" />
            <circle cx="22" cy="8" r="2.2" fill="#7beaff" />
            <line x1="8" y1="23" x2="36" y2="23" stroke="rgba(123,234,255,0.45)" strokeWidth="1" />
            <defs>
              <linearGradient id="ctCrestGrad" x1="2" y1="3" x2="42" y2="23" gradientUnits="userSpaceOnUse">
                <stop stopColor="#89a8c4" />
                <stop offset="0.5" stopColor="#effbff" />
                <stop offset="1" stopColor="#4ccfff" />
              </linearGradient>
            </defs>
          </svg>
        </span>
        <span className="ct-kicker">ATMOSPHERIC INTELLIGENCE</span>
        <span className="ct-crest-line right" aria-hidden="true" />
      </motion.div>

      {/* Main Monumental Assembly Stage */}
      <div className="ct-stage">
        {/* Metallic fragments converging out of 3D depth */}
        {!reducedMotion && (
          <div className="ct-shards" aria-hidden="true">
            {SHARD_CONFIGS.map((s) => (
              <motion.span
                key={s.id}
                className="ct-shard"
                style={{ width: s.w, height: s.h }}
                initial={{
                  opacity: 0,
                  x: s.tx,
                  y: s.ty,
                  z: s.tz,
                  rotateX: s.rx,
                  rotateY: s.ry,
                  rotateZ: s.rz,
                  scaleX: 1.5,
                }}
                animate={{
                  opacity: [0, 0.9, 0.95, 0],
                  x: [s.tx, s.tx * 0.24, 0, 0],
                  y: [s.ty, s.ty * 0.22, 0, 0],
                  z: [s.tz, 40, 0, -40],
                  rotateX: [s.rx, s.rx * 0.3, 0, 0],
                  rotateY: [s.ry, s.ry * 0.25, 0, 0],
                  rotateZ: [s.rz, 0, 0, 0],
                  scaleX: [1.5, 1, 0.35, 0],
                }}
                transition={{
                  delay: s.delay,
                  duration: 1.25,
                  times: [0, 0.42, 0.78, 1],
                  ease: [0.22, 1, 0.36, 1],
                }}
              />
            ))}
          </div>
        )}

        {/* Luminous horizontal energy seam slicing through assembly axis */}
        {!reducedMotion && (
          <motion.div
            className="ct-energy-seam"
            aria-hidden="true"
            initial={{ scaleX: 0, opacity: 0 }}
            animate={{ scaleX: [0, 1.08, 1, 0.85], opacity: [0, 1, 0.55, 0] }}
            transition={{ delay: 0.18, duration: 1.55, times: [0, 0.35, 0.7, 1], ease: [0.2, 0.8, 0.2, 1] }}
          />
        )}

        {/* Restrained atmospheric radial back-pulse completing reveal */}
        {!reducedMotion && (
          <motion.div
            className="ct-back-pulse"
            aria-hidden="true"
            initial={{ scale: 0.45, opacity: 0 }}
            animate={{ scale: [0.45, 1.35], opacity: [0, 0.65, 0] }}
            transition={{ delay: 1.55, duration: 1.4, ease: [0.16, 1, 0.3, 1] }}
          />
        )}

        {/* Primary Monumental Wordmark: NEXUS */}
        <h1 className="ct-wordmark-nexus" aria-label="NEXUS WEATHER — OMEGA X">
          <span className="ct-nexus-row" aria-hidden="true">
            {letters.map((char, idx) => {
              const vec = NEXUS_VECTORS[idx];
              return (
                <motion.span
                  key={`${char}-${idx}`}
                  className="ct-letter-wrap"
                  initial={
                    reducedMotion
                      ? { opacity: 1 }
                      : {
                          opacity: 0,
                          x: vec.x,
                          y: vec.y,
                          z: 220,
                          rotateX: vec.rx,
                          rotateY: vec.ry,
                          rotateZ: vec.rz,
                          scale: 1.24,
                        }
                  }
                  animate={{
                    opacity: 1,
                    x: 0,
                    y: 0,
                    z: 0,
                    rotateX: 0,
                    rotateY: 0,
                    rotateZ: 0,
                    scale: 1,
                  }}
                  transition={{
                    delay: reducedMotion ? 0 : 0.32 + idx * 0.085,
                    duration: 0.85,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                >
                  {/* Back extruded titanium bevel layer */}
                  <span className="ct-glyph ct-glyph-depth" data-char={char}>
                    {char}
                  </span>
                  {/* Front brushed-chrome face layer */}
                  <span className="ct-glyph ct-glyph-face" data-char={char}>
                    {char}
                  </span>
                </motion.span>
              );
            })}
          </span>

          {/* Metallic specular light sweep traveling across assembled NEXUS */}
          {!reducedMotion && (
            <motion.span
              className="ct-specular-sweep"
              aria-hidden="true"
              initial={{ x: "-135%", opacity: 0 }}
              animate={{ x: "160%", opacity: [0, 1, 0.9, 0] }}
              transition={{ delay: 1.25, duration: 1.15, ease: [0.22, 1, 0.36, 1] }}
              onAnimationComplete={onSheenComplete}
            />
          )}
        </h1>

        {/* Secondary Precision Wordmark: WEATHER */}
        <div className="ct-wordmark-weather" aria-hidden="true">
          <span className="ct-weather-row">
            {subLetters.map((char, idx) => (
              <motion.span
                key={`${char}-${idx}`}
                className="ct-sub-glyph"
                initial={
                  reducedMotion
                    ? { opacity: 1 }
                    : { opacity: 0, y: 18, scaleY: 0.72 }
                }
                animate={{ opacity: 1, y: 0, scaleY: 1 }}
                transition={{
                  delay: reducedMotion ? 0 : 0.96 + idx * 0.045,
                  duration: 0.55,
                  ease: [0.2, 0.8, 0.2, 1],
                }}
              >
                {char}
              </motion.span>
            ))}
          </span>
        </div>

        {/* Final Edition Signature: OMEGA X */}
        <motion.div
          className="ct-edition-badge"
          initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 12, scale: 0.92 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{
            delay: reducedMotion ? 0 : 1.52,
            duration: 0.55,
            ease: [0.16, 1, 0.3, 1],
          }}
        >
          <span className="ct-ed-bracket left" aria-hidden="true" />
          <span className="ct-ed-label">EDITION</span>
          <span className="ct-ed-value">OMEGA X</span>
          <span className="ct-ed-bracket right" aria-hidden="true" />
        </motion.div>
      </div>
    </motion.div>
  );
}

export default memo(CinematicTitle);
