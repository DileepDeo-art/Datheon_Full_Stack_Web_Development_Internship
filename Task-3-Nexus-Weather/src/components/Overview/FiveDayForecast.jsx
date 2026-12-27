import { memo } from "react";
import { motion } from "framer-motion";
import {
  Cloud,
  CloudFog,
  CloudLightning,
  CloudRain,
  CloudSnow,
  CloudSun,
  Droplets,
  Sun,
} from "lucide-react";
import { getConditionLabel } from "../../data/weatherData";

function renderDayIcon(token, size = 20) {
  const key = String(token || "").toLowerCase();
  if (/thunder|storm/.test(key)) return <CloudLightning size={size} strokeWidth={1.6} />;
  if (/snow/.test(key)) return <CloudSnow size={size} strokeWidth={1.6} />;
  if (/rain|drizzle|shower/.test(key)) return <CloudRain size={size} strokeWidth={1.6} />;
  if (/fog|mist|haze/.test(key)) return <CloudFog size={size} strokeWidth={1.6} />;
  if (/cloud-sun|partly/.test(key)) return <CloudSun size={size} strokeWidth={1.6} />;
  if (/cloud|overcast/.test(key)) return <Cloud size={size} strokeWidth={1.6} />;
  return <Sun size={size} strokeWidth={1.6} />;
}

function toNum(v) {
  if (v === null || v === undefined || v === "") return NaN;
  const n = Number(v);
  return Number.isFinite(n) ? n : NaN;
}

function FiveDayForecast({ data }) {
  const forecast = (data?.forecast || []).slice(0, 5);
  const lows = forecast.map((d) => toNum(d.min ?? d.low)).filter(Number.isFinite);
  const highs = forecast.map((d) => toNum(d.max ?? d.high)).filter(Number.isFinite);
  const weekMin = lows.length ? Math.min(...lows) : 0;
  const weekMax = highs.length ? Math.max(...highs) : 40;
  const weekSpan = Math.max(1, weekMax - weekMin);

  return (
    <section className="ow-panel" aria-label="Five-day forecast">
      <div className="ow-panel-head">
        <div className="ow-panel-title-wrap">
          <span className="ow-kicker">
            <span className="ow-kicker-dot" />
            EXTENDED PROJECTION
          </span>
          <h2>5-Day Forecast</h2>
        </div>

        <span className="ow-tag measured">120H OUTLOOK</span>
      </div>

      {forecast.length > 0 ? (
        <div className="ow-daily-list">
          {forecast.map((day, idx) => {
            const low = toNum(day.min ?? day.low);
            const high = toNum(day.max ?? day.high);
            const token = day.icon || day.type || day.condition;
            const condition = day.condition || getConditionLabel(token);
            const hasRain =
              day.rainChance !== null &&
              day.rainChance !== undefined &&
              Number.isFinite(Number(day.rainChance));

            const leftPct = Number.isFinite(low)
              ? ((low - weekMin) / weekSpan) * 100
              : 0;
            const widthPct =
              Number.isFinite(low) && Number.isFinite(high)
                ? Math.max(10, ((high - low) / weekSpan) * 100)
                : 36;

            return (
              <motion.div
                key={`${day.rawDate || day.day}-${idx}`}
                className="ow-daily-row"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.04, duration: 0.25 }}
              >
                <div className="ow-daily-day">
                  <strong>{day.day || `Day ${idx + 1}`}</strong>
                  <span>{day.date || `D0${idx + 1}`}</span>
                </div>

                <div className="ow-daily-icon" aria-hidden="true">
                  {renderDayIcon(token)}
                </div>

                <span className="ow-daily-cond">{condition}</span>

                <span className="ow-daily-rain" title="Max precipitation probability">
                  {hasRain ? (
                    <>
                      <Droplets size={11} aria-hidden="true" />
                      {day.rainChance}%
                    </>
                  ) : (
                    "—"
                  )}
                </span>

                <div className="ow-daily-range">
                  <span className="low">{Number.isFinite(low) ? `${low}°` : "--"}</span>
                  <div className="ow-range-track" aria-hidden="true">
                    <div
                      className="ow-range-fill"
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
        <p style={{ color: "var(--ow-ink-3)", fontSize: 13 }}>
          Extended forecast data is unavailable for this location.
        </p>
      )}
    </section>
  );
}

export default memo(FiveDayForecast);
