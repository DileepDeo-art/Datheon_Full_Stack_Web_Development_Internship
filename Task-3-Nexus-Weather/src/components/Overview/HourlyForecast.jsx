import { memo, useState } from "react";
import { motion } from "framer-motion";
import {
  Cloud,
  CloudFog,
  CloudLightning,
  CloudRain,
  CloudSnow,
  CloudSun,
  Droplets,
  Moon,
  Sun,
} from "lucide-react";
import { getConditionLabel } from "../../data/weatherData";

function renderIcon(token, isDay = true, size = 22) {
  const key = String(token || "").toLowerCase();
  if (/thunder|storm/.test(key)) return <CloudLightning size={size} strokeWidth={1.6} />;
  if (/snow/.test(key)) return <CloudSnow size={size} strokeWidth={1.6} />;
  if (/rain|drizzle|shower/.test(key)) return <CloudRain size={size} strokeWidth={1.6} />;
  if (/fog|mist|haze/.test(key)) return <CloudFog size={size} strokeWidth={1.6} />;
  if (/cloud-sun|partly/.test(key)) return <CloudSun size={size} strokeWidth={1.6} />;
  if (/cloud|overcast/.test(key)) return <Cloud size={size} strokeWidth={1.6} />;
  if (!isDay || /moon|night/.test(key)) return <Moon size={size} strokeWidth={1.6} />;
  return <Sun size={size} strokeWidth={1.6} />;
}

function HourlyForecast({ data }) {
  const hours = data?.hourly || [];
  const [selectedIdx, setSelectedIdx] = useState(0);
  const safeIdx = selectedIdx < hours.length ? selectedIdx : 0;
  const activeHour = hours[safeIdx] || null;

  return (
    <section className="ow-panel" aria-label="Hourly forecast timeline">
      <div className="ow-panel-head">
        <div className="ow-panel-title-wrap">
          <span className="ow-kicker">
            <span className="ow-kicker-dot" />
            SHORT-RANGE TIMELINE
          </span>
          <h2>Hourly Forecast</h2>
        </div>

        <span className="ow-tag measured">
          NEXT {String(hours.length).padStart(2, "0")}H
        </span>
      </div>

      {activeHour && (
        <div className="ow-hourly-selected">
          <span>
            SELECTED: <strong>{activeHour.time}</strong> ·{" "}
            {activeHour.condition || getConditionLabel(activeHour.type)}
          </span>
          <span>
            {activeHour.isDay === false ? "NIGHT CYCLE" : "DAY CYCLE"}
            {activeHour.rain !== null && activeHour.rain !== undefined
              ? ` · PRECIP ${activeHour.rain}%`
              : ""}
            {activeHour.uvIndex !== null && activeHour.uvIndex !== undefined
              ? ` · UV ${activeHour.uvIndex}`
              : ""}
          </span>
        </div>
      )}

      {hours.length > 0 ? (
        <div className="ow-hourly-scroll">
          <div className="ow-hourly-rail" role="list">
            {hours.map((hour, index) => {
              const temp =
                hour.temp !== null && hour.temp !== undefined && Number.isFinite(Number(hour.temp))
                  ? Number(hour.temp)
                  : "--";
              const isDay = hour.isDay !== false;
              const isSelected = index === safeIdx;
              const hasRain =
                hour.rain !== null && hour.rain !== undefined && Number.isFinite(Number(hour.rain));

              return (
                <motion.button
                  key={`${hour.rawTime || hour.time}-${index}`}
                  type="button"
                  role="listitem"
                  className={`ow-hour-card${isDay ? " is-day" : " is-night"}${
                    isSelected ? " active" : ""
                  }`}
                  onClick={() => setSelectedIdx(index)}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.025, duration: 0.25 }}
                >
                  <span className="ow-hour-time">{hour.time || `+${index}h`}</span>
                  <span className="ow-hour-phase">{isDay ? "DAY" : "NIGHT"}</span>
                  <div className="ow-hour-icon" aria-hidden="true">
                    {renderIcon(hour.icon || hour.type, isDay)}
                  </div>
                  <span className="ow-hour-temp">{temp}°</span>
                  {hasRain && (
                    <span className="ow-hour-rain" title="Precipitation probability">
                      <Droplets size={10} aria-hidden="true" />
                      {hour.rain}%
                    </span>
                  )}
                </motion.button>
              );
            })}
          </div>
        </div>
      ) : (
        <p style={{ color: "var(--ow-ink-3)", fontSize: 13 }}>
          Hourly forecast data is unavailable for this location.
        </p>
      )}
    </section>
  );
}

export default memo(HourlyForecast);
