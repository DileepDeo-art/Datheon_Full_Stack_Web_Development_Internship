import { memo } from "react";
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

function renderDayIcon(token, size = 24) {
  const key = String(token || "").toLowerCase();
  if (/thunder|storm/.test(key)) return <CloudLightning size={size} strokeWidth={1.5} />;
  if (/snow/.test(key)) return <CloudSnow size={size} strokeWidth={1.5} />;
  if (/rain|drizzle|shower/.test(key)) return <CloudRain size={size} strokeWidth={1.5} />;
  if (/fog|mist|haze/.test(key)) return <CloudFog size={size} strokeWidth={1.5} />;
  if (/cloud-sun|partly/.test(key)) return <CloudSun size={size} strokeWidth={1.5} />;
  if (/cloud|overcast/.test(key)) return <Cloud size={size} strokeWidth={1.5} />;
  return <Sun size={size} strokeWidth={1.5} />;
}

function toNum(v) {
  if (v === null || v === undefined || v === "") return NaN;
  const n = Number(v);
  return Number.isFinite(n) ? n : NaN;
}

function FiveDayLedger({ data }) {
  const days = (data?.forecast || []).slice(0, 5);
  const lows = days.map((d) => toNum(d.min ?? d.low)).filter(Number.isFinite);
  const highs = days.map((d) => toNum(d.max ?? d.high)).filter(Number.isFinite);
  const weekMin = lows.length ? Math.min(...lows) : 0;
  const weekMax = highs.length ? Math.max(...highs) : 35;
  const span = Math.max(1, weekMax - weekMin);

  if (!days.length) return null;

  return (
    <section className="at-section" aria-label="Five-day extended forecast">
      <div className="at-sec-head">
        <div>
          <div className="at-sec-eyebrow">03 / Extended Outlook</div>
          <h2 className="at-sec-title">The Next Five Days</h2>
        </div>
        <span className="at-sec-tag ok">120H PROJECTION</span>
      </div>

      <div className="at-days-ledger">
        {days.map((day, idx) => {
          const low = toNum(day.min ?? day.low);
          const high = toNum(day.max ?? day.high);
          const token = day.icon || day.type || day.condition;
          const condition = day.condition || getConditionLabel(token);
          const hasRain =
            day.rainChance !== null &&
            day.rainChance !== undefined &&
            Number.isFinite(Number(day.rainChance));

          const leftPct = Number.isFinite(low) ? ((low - weekMin) / span) * 100 : 0;
          const widthPct =
            Number.isFinite(low) && Number.isFinite(high)
              ? Math.max(10, ((high - low) / span) * 100)
              : 32;

          return (
            <div key={`${day.rawDate || day.day}-${idx}`} className="at-day-row">
              <div className="at-day-label">
                <strong>{day.day || `Day ${idx + 1}`}</strong>
                <span>{day.date || ""}</span>
              </div>

              <div className="at-day-icon" aria-hidden="true">
                {renderDayIcon(token)}
              </div>

              <div className="at-day-cond">{condition}</div>

              <div className="at-day-rain" title="Peak daily precipitation probability">
                {hasRain ? (
                  <>
                    <Droplets size={12} aria-hidden="true" />
                    {day.rainChance}%
                  </>
                ) : (
                  "—"
                )}
              </div>

              <div className="at-day-range">
                <span className="lo">{Number.isFinite(low) ? `${low}°` : "--"}</span>
                <div className="at-range-bar" aria-hidden="true">
                  <div
                    className="at-range-fill"
                    style={{
                      left: `${leftPct}%`,
                      width: `${Math.min(100 - leftPct, widthPct)}%`,
                    }}
                  />
                </div>
                <span className="hi">{Number.isFinite(high) ? `${high}°` : "--"}</span>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export default memo(FiveDayLedger);
