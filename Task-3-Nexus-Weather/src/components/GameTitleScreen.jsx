import { memo } from "react";
import { motion } from "framer-motion";
import { ChevronRight } from "lucide-react";

function GameTitleScreen({
  onEnter,
  countdown = 3,
  apiStatus = "loading",
  isDemoMode = false,
  autoEnterMs = 3000,
}) {
  const pillClass =
    apiStatus === "error" && !isDemoMode
      ? "iv2-online-pill error"
      : apiStatus === "live" || isDemoMode
        ? "iv2-online-pill"
        : "iv2-online-pill pending";

  const pillText = isDemoMode
    ? "SYSTEM ONLINE // DEMO"
    : apiStatus === "live"
      ? "SYSTEM ONLINE"
      : apiStatus === "error"
        ? "API UNREACHABLE // RETRY INSIDE"
        : "SYNCING OPEN-METEO...";

  return (
    <motion.div
      className="iv2-menu"
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.38, ease: [0.2, 0.8, 0.2, 1] }}
    >
      <div className={pillClass}>
        <i aria-hidden="true" />
        <span>{pillText}</span>
      </div>

      <div className="iv2-enter-row">
        <button
          type="button"
          className="iv2-enter-btn"
          onClick={onEnter}
          autoFocus
        >
          <span className="iv2-enter-sheen" aria-hidden="true" />
          <span className="iv2-enter-label">ENTER THE ATMOSPHERE</span>
          <ChevronRight size={17} className="iv2-enter-chevron" aria-hidden="true" />
        </button>

        <div className="iv2-enter-auto">
          <span>
            AUTO-LAUNCH <b>{countdown}S</b>
          </span>
          <div className="iv2-auto-bar" aria-hidden="true">
            <motion.i
              initial={{ scaleX: 1 }}
              animate={{ scaleX: 0 }}
              transition={{ duration: autoEnterMs / 1000, ease: "linear" }}
            />
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export default memo(GameTitleScreen);
