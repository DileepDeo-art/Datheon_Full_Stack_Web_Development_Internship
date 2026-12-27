import { memo } from "react";
import { motion } from "framer-motion";
import {
  Sun,
  CloudSun,
  Cloud,
  CloudRain,
  CloudSnow,
  CloudLightning,
  CloudFog,
  Moon,
  Sunset,
  Droplets,
} from "lucide-react";
import { getConditionLabel } from "../data/weatherData";

function renderHourIcon(token, size = 24) {
  const key = String(token || "").toLowerCase();
  if (/thunder|storm/.test(key)) return <CloudLightning size={size} strokeWidth={1.6} />;
  if (/snow/.test(key)) return <CloudSnow size={size} strokeWidth={1.6} />;
  if (/rain|drizzle|shower/.test(key)) return <CloudRain size={size} strokeWidth={1.6} />;
  if (/fog|mist|haze/.test(key)) return <CloudFog size={size} strokeWidth={1.6} />;
  if (/sunset|dusk/.test(key)) return <Sunset size={size} strokeWidth={1.6} />;
  if (/moon|night/.test(key)) return <Moon size={size} strokeWidth={1.6} />;
  if (/cloud-sun|partly/.test(key)) return <CloudSun size={size} strokeWidth={1.6} />;
  if (/cloud|overcast/.test(key)) return <Cloud size={size} strokeWidth={1.6} />;
  return <Sun size={size} strokeWidth={1.6} />;
}

function HourlyForecast({ data }) {
  const hours = data?.hourly || [];

  return (
    <section className="ox-panel" aria-label="Hourly forecast">
      <div className="ox-panel-head">
        <div>
          <span className="ox-eyebrow">
            <span className="ox-eyebrow-dot" />
            SHORT-RANGE OUTLOOK
          </span>
          <h2>Hourly Forecast</h2>
        </div>

        <span className="ox-panel-meta">
          NEXT <strong>{String(hours.length).padStart(2, "0")}H</strong>
        </span>
      </div>

      {hours.length > 0 ? (
        <div className="ox-hourly-track">
          {hours.map((hour, index) => {
            const rawTemp = hour.temp ?? hour.temperature;
            const temp = rawTemp !== null && rawTemp !== undefined && Number.isFinite(Number(rawTemp))
              ? Number(rawTemp)
              : "--";
            const token = hour.icon || hour.type || hour.condition;
            const condition = hour.condition || getConditionLabel(token);
            const rawRain = hour.rain ?? hour.chance;
            const hasRain = rawRain !== null && rawRain !== undefined && Number.isFinite(Number(rawRain));
            const rainVal = hasRain ? Number(rawRain) : null;

            return (
              <motion.div
                key={`${hour.time}-${index}`}
                className={`ox-hour-card${index === 0 ? " active" : ""}`}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.04, duration: 0.3 }}
              >
                <span className="ox-hour-time">{hour.time || `+${index}h`}</span>
                <div className="ox-hour-icon" aria-hidden="true">
                  {renderHourIcon(token)}
                </div>
                <span className="ox-hour-temp">{temp}°</span>
                <span className="ox-hour-cond">{condition}</span>
                {hasRain && (
                  <span className="ox-hour-rain" title="Precipitation chance">
                    <Droplets size={11} aria-hidden="true" />
                    {rainVal}%
                  </span>
                )}
              </motion.div>
            );
          })}
        </div>
      ) : (
        <p style={{ color: "var(--text-muted)", fontSize: 13 }}>
          Hourly forecast data is not available for this location.
        </p>
      )}
    </section>
  );
}

export default memo(HourlyForecast);
