import { memo } from "react";
import { motion } from "framer-motion";
import { MapPin, RefreshCw } from "lucide-react";

function formatVal(val) {
  if (val === null || val === undefined || val === "") return "--";
  const n = Number(val);
  return Number.isFinite(n) ? n : "--";
}

function CurrentWeather({
  data,
  onRefresh,
  refreshing = false,
  lastUpdated,
}) {
  const city = data?.city || "Unknown";
  const country = data?.country || "";
  const coordinates = data?.coordinates || "";

  return (
    <motion.section
      className="ox-current-strip"
      aria-label="Current location weather summary"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <div className="ox-current-location">
        <div className="ox-current-pin" aria-hidden="true">
          <MapPin size={19} />
        </div>
        <div>
          <h2>{city}</h2>
          <div className="ox-current-sub">
            {[country, coordinates].filter(Boolean).join(" · ") || "ACTIVE REGION"}
            {lastUpdated ? ` · SYNC ${lastUpdated}` : ""}
          </div>
        </div>
      </div>

      <div className="ox-current-summary">
        <div className="ox-current-stat accent">
          <span>TEMP</span>
          <strong>{formatVal(data?.temperature)}°C</strong>
        </div>

        <div className="ox-current-divider" aria-hidden="true" />

        <div className="ox-current-stat">
          <span>CONDITION</span>
          <strong>{data?.condition || "--"}</strong>
        </div>

        <div className="ox-current-divider" aria-hidden="true" />

        <div className="ox-current-stat">
          <span>FEELS LIKE</span>
          <strong>{formatVal(data?.feelsLike)}°</strong>
        </div>

        <div className="ox-current-stat">
          <span>HIGH / LOW</span>
          <strong>
            {formatVal(data?.high)}° / {formatVal(data?.low)}°
          </strong>
        </div>

        {onRefresh && (
          <button
            type="button"
            className="ox-btn"
            onClick={onRefresh}
            disabled={refreshing}
          >
            <RefreshCw size={13} className={refreshing ? "spin-icon" : ""} />
            {refreshing ? "SYNCING" : "REFRESH"}
          </button>
        )}
      </div>
    </motion.section>
  );
}

export default memo(CurrentWeather);
