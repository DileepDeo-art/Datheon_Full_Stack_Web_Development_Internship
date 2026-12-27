import { memo } from "react";
import { motion } from "framer-motion";
import { AlertTriangle, Check, Loader2 } from "lucide-react";

const SYSTEMS = [
  { id: "engine", label: "ATMOSPHERIC ENGINE", range: [0, 26] },
  { id: "network", label: "GLOBAL LOCATION NETWORK", liveBound: true },
  { id: "telemetry", label: "WEATHER TELEMETRY", liveBound: true },
  { id: "matrix", label: "FORECAST MATRIX", range: [44, 78] },
  { id: "renderer", label: "ENVIRONMENT RENDERER", range: [68, 96] },
];

function resolveSystemState(sys, progress, apiStatus, isDemoMode) {
  if (sys.liveBound) {
    if (isDemoMode) return progress >= 60 ? "done" : "running";
    if (apiStatus === "live") return "done";
    if (apiStatus === "error") return "error";
    return "running";
  }

  const [start, doneAt] = sys.range;
  if (progress >= doneAt) return "done";
  if (progress >= start) return "running";
  return "wait";
}

function SystemBootSequence({
  progress = 0,
  apiStatus = "loading",
  isDemoMode = false,
}) {
  const pct = Math.min(100, Math.max(0, Math.round(progress)));

  return (
    <motion.div
      className="iv2-hud"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 8 }}
      transition={{ duration: 0.35, ease: [0.2, 0.8, 0.2, 1] }}
      aria-live="polite"
    >
      <div className="iv2-hud-top">
        <span className="iv2-hud-label">SYSTEM INITIALIZATION</span>
        <span className="iv2-hud-pct">
          {String(pct).padStart(2, "0")}
          <small>%</small>
        </span>
      </div>

      <div
        className="iv2-hud-track"
        role="progressbar"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div className="iv2-hud-fill" style={{ width: `${pct}%` }} />
      </div>

      <div className="iv2-systems">
        {SYSTEMS.map((sys) => {
          const state = resolveSystemState(sys, pct, apiStatus, isDemoMode);
          return (
            <div key={sys.id} className={`iv2-sys-item ${state}`}>
              <span className="iv2-sys-icon" aria-hidden="true">
                {state === "done" ? (
                  <Check size={11} strokeWidth={2.6} />
                ) : state === "error" ? (
                  <AlertTriangle size={11} strokeWidth={2.2} />
                ) : state === "running" ? (
                  <Loader2 size={11} className="spin-icon" />
                ) : (
                  <span className="iv2-sys-dot" />
                )}
              </span>
              <span className="iv2-sys-name">{sys.label}</span>
            </div>
          );
        })}
      </div>
    </motion.div>
  );
}

export default memo(SystemBootSequence);
