import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { FastForward, Volume2, VolumeX } from "lucide-react";

import CinematicIntroCanvas from "./CinematicIntroCanvas";
import CinematicTitle from "./CinematicTitle";
import SystemBootSequence from "./SystemBootSequence";
import GameTitleScreen from "./GameTitleScreen";
import "./introV2.css";

const INTRO_SEEN_KEY = "ox_intro_v3_seen";
const FULL_DURATION_MS = 7200; // Scenes 01 -> 06
const FAST_DURATION_MS = 2600; // Repeat visits
const FULL_AUTO_ENTER_MS = 3200;
const FAST_AUTO_ENTER_MS = 1800;
const EXIT_DURATION_MS = 650;

const STAGE_LABELS = {
  void: "01 // THE VOID",
  atmosphere: "02 // ATMOSPHERE",
  reactor: "03 // DISCOVERY",
  activation: "04 // ACTIVATION",
  brand: "05 // ASSEMBLY",
  init: "06 // SYSTEMS",
  ready: "07 // TITLE",
  exiting: "08 // REVEAL",
};

function playSubtleCue(enabled, freq = 180, duration = 0.28) {
  if (!enabled || typeof window === "undefined") return;
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(freq * 1.45, ctx.currentTime + duration);
    gain.gain.setValueAtTime(0.001, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.028, ctx.currentTime + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + duration + 0.04);
    setTimeout(() => ctx.close().catch(() => { }), (duration + 0.2) * 1000);
  } catch {
    // Ignore blocked audio contexts
  }
}

export default function WeatherLoader({
  onComplete,
  weather = "clear",
  isDemoMode = false,
  apiStatus = "loading",
  forceFull = false,
}) {
  const prefersReducedMotion = useMemo(
    () =>
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches,
    []
  );

  const isRepeatVisit = useMemo(() => {
    if (forceFull || typeof window === "undefined") return false;
    try {
      return localStorage.getItem(INTRO_SEEN_KEY) === "1";
    } catch {
      return false;
    }
  }, [forceFull]);

  const bootDurationMs = isRepeatVisit ? FAST_DURATION_MS : FULL_DURATION_MS;
  const autoEnterMs = isRepeatVisit ? FAST_AUTO_ENTER_MS : FULL_AUTO_ENTER_MS;

  const [stage, setStage] = useState(prefersReducedMotion ? "ready" : "void");
  const [progress, setProgress] = useState(prefersReducedMotion ? 100 : 0);
  const [countdown, setCountdown] = useState(Math.ceil(autoEnterMs / 1000));
  const [soundEnabled, setSoundEnabled] = useState(false);

  const rootRef = useRef(null);
  const exitingRef = useRef(false);
  const exitTimerRef = useRef(null);
  const soundEnabledRef = useRef(false);

  useEffect(() => {
    soundEnabledRef.current = soundEnabled;
  }, [soundEnabled]);

  const safeWeather = ["clear", "cloudy", "rain", "storm", "snow", "fog"].includes(weather)
    ? weather
    : "clear";

  const quality = useMemo(() => {
    if (typeof window === "undefined") return "balanced";
    if (prefersReducedMotion) return "low";
    const cores = navigator.hardwareConcurrency || 4;
    const mem = navigator.deviceMemory || 8;
    if (cores <= 4 || mem <= 4) return "low";
    return "balanced";
  }, [prefersReducedMotion]);

  // Strict fullscreen scroll lock while intro is mounted; restores exact prior values on unmount
  useEffect(() => {
    const html = document.documentElement;
    const body = document.body;

    const prevHtmlOverflow = html.style.overflow;
    const prevBodyOverflow = body.style.overflow;
    const prevBodyOverscroll = body.style.overscrollBehavior;
    const prevHtmlOverscroll = html.style.overscrollBehavior;

    html.style.overflow = "hidden";
    body.style.overflow = "hidden";
    html.style.overscrollBehavior = "none";
    body.style.overscrollBehavior = "none";

    const preventScroll = (event) => {
      event.preventDefault();
    };

    window.addEventListener("wheel", preventScroll, { passive: false });
    window.addEventListener("touchmove", preventScroll, { passive: false });

    return () => {
      window.removeEventListener("wheel", preventScroll);
      window.removeEventListener("touchmove", preventScroll);
      html.style.overflow = prevHtmlOverflow;
      body.style.overflow = prevBodyOverflow;
      html.style.overscrollBehavior = prevHtmlOverscroll;
      body.style.overscrollBehavior = prevBodyOverscroll;
    };
  }, []);

  // Subtle cursor-responsive lighting on desktop without triggering React re-renders
  useEffect(() => {
    if (prefersReducedMotion) return undefined;
    const node = rootRef.current;
    if (!node) return undefined;

    const onPointerMove = (e) => {
      const px = (e.clientX / Math.max(1, window.innerWidth)) * 100;
      const py = (e.clientY / Math.max(1, window.innerHeight)) * 100;
      node.style.setProperty("--iv2-px", `${px.toFixed(1)}%`);
      node.style.setProperty("--iv2-py", `${py.toFixed(1)}%`);
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    return () => window.removeEventListener("pointermove", onPointerMove);
  }, [prefersReducedMotion]);

  const triggerExit = useCallback(() => {
    if (exitingRef.current) return;
    exitingRef.current = true;
    try {
      localStorage.setItem(INTRO_SEEN_KEY, "1");
    } catch {
      // Ignore storage restrictions
    }
    playSubtleCue(soundEnabledRef.current, 280, 0.36);
    setStage("exiting");
    exitTimerRef.current = setTimeout(
      () => {
        onComplete?.();
      },
      prefersReducedMotion ? 160 : EXIT_DURATION_MS
    );
  }, [onComplete, prefersReducedMotion]);

  // 8-scene continuous cinematic progression timeline (throttled state updates for smooth 60 FPS)
  useEffect(() => {
    if (prefersReducedMotion) return undefined;

    const startTime = performance.now();
    let rafId = 0;
    let lastStage = "void";
    let lastPct = -1;
    let lastTickMs = 0;

    const tick = (now) => {
      const t = Math.min(1, (now - startTime) / bootDurationMs);

      let nextStage = "void";
      if (t >= 1) nextStage = "ready";
      else if (t >= 0.72) nextStage = "init";
      else if (t >= 0.44) nextStage = "brand";
      else if (t >= 0.32) nextStage = "activation";
      else if (t >= 0.2) nextStage = "reactor";
      else if (t >= 0.08) nextStage = "atmosphere";

      if (nextStage !== lastStage) {
        lastStage = nextStage;
        setStage(nextStage);
        if (nextStage === "activation") playSubtleCue(soundEnabledRef.current, 145, 0.42);
        else if (nextStage === "brand") playSubtleCue(soundEnabledRef.current, 220, 0.3);
      }

      const rawPct =
        t < 0.72
          ? Math.round((t / 0.72) * 16)
          : Math.min(100, Math.round(16 + ((t - 0.72) / 0.28) * 84));

      if (rawPct !== lastPct && (now - lastTickMs >= 90 || rawPct === 100)) {
        lastPct = rawPct;
        lastTickMs = now;
        setProgress(rawPct);
      }

      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [bootDurationMs, prefersReducedMotion]);

  // Scene 07 auto-enter countdown once ready
  useEffect(() => {
    if (stage !== "ready") return undefined;

    const start = performance.now();
    let lastSec = Math.ceil(autoEnterMs / 1000);
    const interval = setInterval(() => {
      const remaining = Math.max(0, autoEnterMs - (performance.now() - start));
      const sec = Math.max(1, Math.ceil(remaining / 1000));
      if (sec !== lastSec) {
        lastSec = sec;
        setCountdown(sec);
      }
      if (remaining <= 0) {
        clearInterval(interval);
        triggerExit();
      }
    }, 120);

    return () => clearInterval(interval);
  }, [autoEnterMs, stage, triggerExit]);

  // Keyboard shortcuts (Escape skips anytime; Enter launches on Title screen)
  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        triggerExit();
      } else if (event.key === "Enter" && stage === "ready") {
        triggerExit();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [stage, triggerExit]);

  useEffect(() => () => clearTimeout(exitTimerRef.current), []);

  const showBrand = ["brand", "init", "ready", "exiting"].includes(stage);
  const showInitHud = stage === "init";
  const showMenu = stage === "ready";
  const isExiting = stage === "exiting";

  return (
    <motion.div
      ref={rootRef}
      className={`iv2-root iv2-mood-${safeWeather}${isExiting ? " is-exiting" : ""}`}
      data-stage={stage}
      role="status"
      aria-live="polite"
      aria-label="NEXUS WEATHER OMEGA X Cinematic Launch Screen"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.45, ease: [0.2, 0.8, 0.2, 1] }}
    >
      {/* Fullscreen 3D Storm + God Rays + Metallic Turbine Weather Reactor */}
      {!prefersReducedMotion ? (
        <CinematicIntroCanvas
          weather={safeWeather}
          stage={stage}
          exiting={isExiting}
          quality={quality}
        />
      ) : (
        <div className={`iv2-fallback iv2-mood-${safeWeather}`} aria-hidden="true">
          <div className="iv2-fallback-clouds" />
          <div className="iv2-fallback-core">
            <div className="iv2-fb-ring r1" />
            <div className="iv2-fb-ring r2" />
            <div className="iv2-fb-orb" />
          </div>
        </div>
      )}

      <div className="iv2-scrim" aria-hidden="true" />
      {!prefersReducedMotion && <div className="iv2-cursor-light" aria-hidden="true" />}
      <div className="iv2-grain" aria-hidden="true" />

      {/* Top minimal cinematic control bar */}
      <header className="iv2-topbar">
        <div className="iv2-top-id">
          <i aria-hidden="true" />
          <span>NEXUS // OMEGA X</span>
        </div>

        <div className="iv2-top-controls">
          <span className="iv2-scene-tag">{STAGE_LABELS[stage]}</span>

          <button
            type="button"
            className="iv2-ctrl-btn"
            onClick={() => {
              const next = !soundEnabled;
              setSoundEnabled(next);
              if (next) playSubtleCue(true, 220, 0.24);
            }}
            aria-label={soundEnabled ? "Mute sound" : "Enable sound"}
          >
            {soundEnabled ? <Volume2 size={13} /> : <VolumeX size={13} />}
            <span>{soundEnabled ? "SFX" : "MUTE"}</span>
          </button>

          <button type="button" className="iv2-ctrl-btn" onClick={triggerExit}>
            <FastForward size={13} aria-hidden="true" />
            <span>SKIP INTRO</span>
          </button>
        </div>
      </header>

      {/* Widescreen asymmetric AAA title composition */}
      <div className="iv2-overlay">
        <div className="iv2-hero">
          <CinematicTitle
            active={showBrand}
            reducedMotion={prefersReducedMotion}
            exiting={isExiting}
          />

          <div className="iv2-action-slot">
            <AnimatePresence mode="wait">
              {showMenu && (
                <GameTitleScreen
                  key="iv2-menu"
                  onEnter={triggerExit}
                  countdown={countdown}
                  apiStatus={apiStatus}
                  isDemoMode={isDemoMode}
                  autoEnterMs={autoEnterMs}
                />
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Bottom widescreen system initialization strip */}
        <div className="iv2-bottom">
          <AnimatePresence mode="wait">
            {showInitHud ? (
              <SystemBootSequence
                key="iv2-boot"
                progress={progress}
                apiStatus={apiStatus}
                isDemoMode={isDemoMode}
              />
            ) : (
              <motion.div
                key="iv2-meta"
                className="iv2-footer-meta"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.35 }}
              >
                <span>{isRepeatVisit ? "FAST LAUNCH" : "CINEMATIC V3.0"}</span>
                <span>{isDemoMode ? "MODE: DEMO" : "DATA: OPEN-METEO"}</span>
                <span>MOOD: {safeWeather.toUpperCase()}</span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Scene 08 expanding blue light wash transition */}
      {isExiting && (
        <motion.div
          className="iv2-exit-flash"
          aria-hidden="true"
          initial={{ opacity: 0, scale: 0.72 }}
          animate={{ opacity: [0, 0.95, 0], scale: [0.72, 1.35, 1.65] }}
          transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
        />
      )}
    </motion.div>
  );
}
