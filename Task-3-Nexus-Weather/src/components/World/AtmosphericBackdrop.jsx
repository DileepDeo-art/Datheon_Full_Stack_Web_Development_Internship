import { memo } from "react";
import { AnimatePresence, motion } from "framer-motion";

import clearEnv from "../../assets/env/clear.jpg";
import cloudyEnv from "../../assets/env/cloudy.jpg";
import rainEnv from "../../assets/env/rain.jpg";
import stormEnv from "../../assets/env/storm.jpg";
import snowEnv from "../../assets/env/snow.jpg";

const ENV_MAP = {
  clear: clearEnv,
  cloudy: cloudyEnv,
  rain: rainEnv,
  storm: stormEnv,
  snow: snowEnv,
  fog: cloudyEnv,
};

function AtmosphericBackdrop({ weather = "clear", paused = false }) {
  const safe = ENV_MAP[weather] ? weather : "clear";
  const src = ENV_MAP[safe];
  const isFog = safe === "fog";

  return (
    <div className="at-backdrop" aria-hidden="true">
      <AnimatePresence mode="sync">
        <motion.img
          key={safe}
          src={src}
          alt=""
          className={`at-backdrop-img${isFog ? " is-fog" : ""}`}
          style={paused ? { animationPlayState: "paused" } : undefined}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.9, ease: "easeInOut" }}
        />
      </AnimatePresence>

      <div className="at-backdrop-scrim" />

      {isFog && <div className="at-env-fog" />}
      {!paused && (safe === "rain" || safe === "storm") && (
        <div className="at-env-rain" />
      )}
      {!paused && safe === "snow" && <div className="at-env-snow" />}

      <div className="at-env-grain" />
    </div>
  );
}

export default memo(AtmosphericBackdrop);
