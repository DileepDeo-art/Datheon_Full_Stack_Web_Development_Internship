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
} from "lucide-react";
import { getConditionLabel } from "../data/weatherData";

function renderDayIcon(token, size = 22) {
  const key = String(token || "").toLowerCase();
  if (/thunder|storm/.test(key)) return <CloudLightning size={size} strokeWidth={1.6} />;
  if (/snow/.test(key)) return <CloudSnow size={size} strokeWidth={1.6} />;
  if (/rain|drizzle|shower/.test(key)) return <CloudRain size={size} strokeWidth={1.6} />;
  if (/fog|mist|haze/.test(key)) return <CloudFog size={size} strokeWidth={1.6} />;
  if (/cloud-sun|partly/.test(key)) return <CloudSun size={size} strokeWidth={1.6} />;
  if (/cloud|overcast/.test(key)) return <Cloud size={size} strokeWidth={1.6} />;
  return <Sun size={size} strokeWidth={1.6} />;
}

function FiveDayForecast({ data }) {
  const forecast = (data?.forecast || []).slice(0, 5);

  const toNum = (v) => (v === null || v === undefined || v === "" || !Number.isFinite(Number(v)) ? NaN : Number(v));

  const allLows = forecast.map((d) => toNum(d.min ?? d.low)).filter(Number.isFinite);
  const allHighs = forecast.map((d) => toNum(d.max ?? d.high)).filter(Number.isFinite);
  const weekMin = allLows.length ? Math.min(...allLows) : 0;
  const weekMax = allHighs.length ? Math.max(...allHighs) : 40;
  const weekSpan = Math.max(1, weekMax - weekMin);

  return (
    <section className="ox-panel" aria-label="Five-day forecast">
      <div className="ox-panel-head">
        <div>
          <span className="ox-eyebrow">
            <span className="ox-eyebrow-dot" />
            EXTENDED PROJECTION
          </span>
          <h2>5-Day Forecast</h2>
        </div>

        <span className="ox-panel-meta">
          OUTLOOK <strong>120H</strong>
        </span>
      </div>

      {forecast.length > 0 ? (
        <div className="ox-daily-list">
          {forecast.map((day, index) => {
            const low = toNum(day.min ?? day.low);
            const high = toNum(day.max ?? day.high);
            const token = day.icon || day.type || day.condition;
            const condition = day.condition || getConditionLabel(token);

            const leftPct = Number.isFinite(low)
              ? ((low - weekMin) / weekSpan) * 100
              : 0;
            const widthPct =
              Number.isFinite(low) && Number.isFinite(high)
                ? Math.max(10, ((high - low) / weekSpan) * 100)
                : 40;

            return (
              <motion.div
                key={`${day.day}-${index}`}
                className="ox-daily-row"
                initial={{ opacity: 0, x: -14 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05, duration: 0.3 }}
              >
                <div className="ox-daily-name">
                  <strong>{day.day || `Day ${index + 1}`}</strong>
                  <span>{day.date || `DAY 0${index + 1}`}</span>
                </div>

                <div className="ox-daily-icon" aria-hidden="true">
                  {renderDayIcon(token)}
                </div>

                <span className="ox-daily-cond">{condition}</span>

                <div className="ox-daily-range">
                  <span className="low">{Number.isFinite(low) ? `${low}°` : "--"}</span>
                  <div className="ox-range-track" aria-hidden="true">
                    <div
                      className="ox-range-fill"
                      style={{
                        left: `${leftPct}%`,
                        width: `${Math.min(100 - leftPct, widthPct)}%`,
                      }}
                    />
                  </div>
                  <span className="high">{Number.isFinite(high) ? `${high}°` : "--"}</span>
                </div>
              </motion.div>
            );
          })}
        </div>
      ) : (
        <p style={{ color: "var(--text-muted)", fontSize: 13 }}>
          Extended forecast data is not available for this location.
        </p>
      )}
    </section>
  );
}

export default memo(FiveDayForecast);
