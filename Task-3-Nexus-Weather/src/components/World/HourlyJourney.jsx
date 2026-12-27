import { memo, useMemo, useState } from "react";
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

function renderIcon(token, isDay = true, size = 20) {
  const key = String(token || "").toLowerCase();
  if (/thunder|storm/.test(key)) return <CloudLightning size={size} strokeWidth={1.55} />;
  if (/snow/.test(key)) return <CloudSnow size={size} strokeWidth={1.55} />;
  if (/rain|drizzle|shower/.test(key)) return <CloudRain size={size} strokeWidth={1.55} />;
  if (/fog|mist|haze/.test(key)) return <CloudFog size={size} strokeWidth={1.55} />;
  if (/cloud-sun|partly/.test(key)) return <CloudSun size={size} strokeWidth={1.55} />;
  if (/cloud|overcast/.test(key)) return <Cloud size={size} strokeWidth={1.55} />;
  if (!isDay || /moon|night/.test(key)) return <Moon size={size} strokeWidth={1.55} />;
  return <Sun size={size} strokeWidth={1.55} />;
}

// Builds a smooth cubic Bezier curve through the hourly temperature points
function buildSmoothCurve(points) {
  if (points.length < 2) return "";
  let d = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i];
    const p1 = points[i + 1];
    const mx = (p0.x + p1.x) / 2;
    d += ` C ${mx.toFixed(1)} ${p0.y.toFixed(1)}, ${mx.toFixed(1)} ${p1.y.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
  }
  return d;
}

function HourlyJourney({ data }) {
  const hours = useMemo(() => data?.hourly || [], [data?.hourly]);
  const [activeIdx, setActiveIdx] = useState(0);
  const safeIdx = activeIdx < hours.length ? activeIdx : 0;
  const active = hours[safeIdx] || null;

  const ribbon = useMemo(() => {
    const w = 1080;
    const h = 116;
    const padTop = 32;
    const padBot = 20;
    const temps = hours.map((hr) => Number(hr.temp)).filter(Number.isFinite);
    if (!temps.length) return null;
    const minT = Math.min(...temps);
    const maxT = Math.max(...temps);
    const span = Math.max(2, maxT - minT);
    const step = w / hours.length;

    const pts = hours.map((hr, i) => {
      const t = Number.isFinite(Number(hr.temp)) ? Number(hr.temp) : minT;
      return {
        x: step * i + step / 2,
        y: padTop + (1 - (t - minT) / span) * (h - padTop - padBot),
        temp: t,
      };
    });

    const line = buildSmoothCurve(pts);
    const area = `${line} L ${pts[pts.length - 1].x.toFixed(1)} ${h} L ${pts[0].x.toFixed(1)} ${h} Z`;
    return { w, h, pts, line, area };
  }, [hours]);

  if (!hours.length) return null;

  return (
    <section className="at-section" id="forecast" aria-label="Hourly weather journey">
      <div className="at-sec-head">
        <div>
          <div className="at-sec-eyebrow">02 / Hourly Journey</div>
          <h2 className="at-sec-title">
            {data?.forecastInterval === "3h"
              ? `Next ${hours.length * 3} Hours`
              : `Next ${hours.length} Hours`}
          </h2>
        </div>
        <span className="at-sec-tag">CLICK ANY HOUR</span>
      </div>

      {active && (
        <div className="at-journey-focus">
          <div className="at-journey-focus-left">
            <strong>{active.temp ?? "--"}°C</strong>
            <span>
              {active.time} · {active.condition || getConditionLabel(active.type)}
            </span>
          </div>
          <div className="at-journey-focus-right">
            {active.isDay === false ? "NIGHT" : "DAYLIGHT"}
            {active.rain !== null && active.rain !== undefined ? ` · PRECIP ${active.rain}%` : ""}
            {active.uvIndex !== null && active.uvIndex !== undefined ? ` · UV ${active.uvIndex}` : ""}
          </div>
        </div>
      )}

      <div className="at-journey-scroll">
        <div className="at-journey-inner">
          {ribbon && (
            <svg className="at-journey-svg" viewBox={`0 0 ${ribbon.w} ${ribbon.h}`} preserveAspectRatio="none" aria-hidden="true">
              <defs>
                <linearGradient id="atCurveGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="rgba(125,211,252,0.28)" />
                  <stop offset="100%" stopColor="rgba(125,211,252,0)" />
                </linearGradient>
              </defs>
              <path d={ribbon.area} fill="url(#atCurveGrad)" />
              <path d={ribbon.line} fill="none" stroke="var(--at-accent)" strokeWidth="2.2" strokeLinecap="round" />
              {ribbon.pts.map((p, i) => (
                <g key={i}>
                  {i === safeIdx && (
                    <circle cx={p.x} cy={p.y} r="10" fill="rgba(125,211,252,0.22)" />
                  )}
                  <circle
                    cx={p.x}
                    cy={p.y}
                    r={i === safeIdx ? "4.6" : "3"}
                    fill={i === safeIdx ? "#ffffff" : "#061221"}
                    stroke="var(--at-accent)"
                    strokeWidth="1.8"
                  />
                  <text
                    x={p.x}
                    y={p.y - 12}
                    textAnchor="middle"
                    fontSize="11"
                    fill={i === safeIdx ? "#ffffff" : "rgba(226,236,248,0.65)"}
                    fontFamily="var(--at-font-mono)"
                  >
                    {p.temp}°
                  </text>
                </g>
              ))}
            </svg>
          )}

          <div className="at-journey-cols">
            {hours.map((hr, idx) => {
              const isDay = hr.isDay !== false;
              const isSelected = idx === safeIdx;
              return (
                <button
                  key={`${hr.rawTime || hr.time}-${idx}`}
                  type="button"
                  className={`at-hour-btn${isDay ? " is-day" : " is-night"}${isSelected ? " active" : ""}`}
                  onClick={() => setActiveIdx(idx)}
                >
                  <span className="t">{hr.time}</span>
                  <span className="ic" aria-hidden="true">
                    {renderIcon(hr.icon || hr.type, isDay)}
                  </span>
                  <span className="deg">{hr.temp ?? "--"}°</span>
                  <span className="rn">
                    <Droplets size={9} aria-hidden="true" />
                    {hr.rain ?? 0}%
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

export default memo(HourlyJourney);
