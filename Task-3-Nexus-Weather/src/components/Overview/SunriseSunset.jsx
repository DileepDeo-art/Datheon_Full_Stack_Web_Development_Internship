import { memo, useMemo } from "react";
import { Sunrise } from "lucide-react";

function parseLocalMinutes(isoStr) {
  if (typeof isoStr !== "string") return null;
  const m = isoStr.match(/T(\d{2}):(\d{2})/);
  if (!m) return null;
  return Number(m[1]) * 60 + Number(m[2]);
}

function getCurrentLocalMinutes(timezone) {
  try {
    const opts = { hour: "2-digit", minute: "2-digit", hour12: false };
    if (timezone && timezone !== "auto") opts.timeZone = timezone;
    const parts = new Intl.DateTimeFormat("en-GB", opts).formatToParts(new Date());
    const h = Number(parts.find((p) => p.type === "hour")?.value);
    const m = Number(parts.find((p) => p.type === "minute")?.value);
    if (Number.isFinite(h) && Number.isFinite(m)) return (h % 24) * 60 + m;
    return null;
  } catch {
    return null;
  }
}

function formatDuration(totalMinutes) {
  if (totalMinutes === null || totalMinutes <= 0) return "--";
  const h = Math.floor(totalMinutes / 60);
  const m = Math.round(totalMinutes % 60);
  return `${h}h ${String(m).padStart(2, "0")}m`;
}

function formatMinutesLabel(totalMinutes) {
  if (totalMinutes === null) return "--:--";
  const norm = ((Math.round(totalMinutes) % 1440) + 1440) % 1440;
  let h = Math.floor(norm / 60);
  const m = norm % 60;
  const suffix = h >= 12 ? "PM" : "AM";
  h = h % 12 || 12;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")} ${suffix}`;
}

function SunriseSunset({ data }) {
  const solar = useMemo(() => {
    const riseMin = parseLocalMinutes(data?.sunriseRaw);
    const setMin = parseLocalMinutes(data?.sunsetRaw);
    const nowMin = getCurrentLocalMinutes(data?.timezone);

    if (riseMin === null || setMin === null || setMin <= riseMin) {
      return { progress: 0, isDaytime: Boolean(data?.isDay), daylight: "--", noon: "--:--" };
    }

    const duration = setMin - riseMin;
    const noon = riseMin + duration / 2;
    const rawProg = nowMin === null ? 0.5 : (nowMin - riseMin) / duration;
    const isDaytime = nowMin !== null && nowMin >= riseMin && nowMin <= setMin;
    return {
      progress: Math.max(0, Math.min(1, rawProg)),
      isDaytime,
      daylight: formatDuration(duration),
      noon: formatMinutesLabel(noon),
    };
  }, [data?.sunriseRaw, data?.sunsetRaw, data?.timezone, data?.isDay]);

  // Semi-circle arc from (24,116) to (296,116) with center (160,116) and radius 136
  const cx = 160;
  const cy = 116;
  const r = 118;
  const angleRad = Math.PI - solar.progress * Math.PI;
  const sunX = cx + Math.cos(angleRad) * r;
  const sunY = cy - Math.sin(angleRad) * r;

  return (
    <article className="ow-intel-card">
      <div className="ow-intel-head">
        <h3>
          <Sunrise size={16} aria-hidden="true" />
          Solar Arc &amp; Daylight
        </h3>
        <span className="ow-tag derived">
          {solar.isDaytime ? "DAYLIGHT ACTIVE" : "BELOW HORIZON"}
        </span>
      </div>

      <div className="ow-solar-wrap">
        <svg className="ow-solar-svg" viewBox="0 0 320 140" role="img" aria-label="Solar path arc between sunrise and sunset">
          <defs>
            <linearGradient id="owSolarGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#68b8ff" />
              <stop offset="50%" stopColor="#f5bd63" />
              <stop offset="100%" stopColor="#ff8b66" />
            </linearGradient>
          </defs>

          {/* Horizon baseline */}
          <line x1="20" y1={cy} x2="300" y2={cy} stroke="rgba(146,198,232,0.22)" strokeWidth="1" strokeDasharray="4 4" />

          {/* Full track arc */}
          <path
            d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`}
            fill="none"
            stroke="rgba(146,198,232,0.16)"
            strokeWidth="2.5"
            strokeDasharray="4 6"
          />

          {/* Elapsed progress arc */}
          {solar.progress > 0 && (
            <path
              d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${sunX.toFixed(1)} ${sunY.toFixed(1)}`}
              fill="none"
              stroke="url(#owSolarGrad)"
              strokeWidth="3"
              strokeLinecap="round"
            />
          )}

          {/* Current Sun Marker */}
          {solar.isDaytime && (
            <g>
              <circle cx={sunX} cy={sunY} r="14" fill="rgba(245,189,99,0.2)" />
              <circle cx={sunX} cy={sunY} r="6.5" fill="#f5bd63" stroke="#fff6de" strokeWidth="1.5" />
            </g>
          )}
        </svg>

        <div className="ow-solar-times">
          <div className="ow-solar-item">
            <span>SUNRISE</span>
            <strong>{data?.sunrise || "--:--"}</strong>
          </div>
          <div className="ow-solar-item">
            <span>DAYLIGHT</span>
            <strong>{solar.daylight}</strong>
          </div>
          <div className="ow-solar-item">
            <span>SUNSET</span>
            <strong>{data?.sunset || "--:--"}</strong>
          </div>
        </div>
      </div>
    </article>
  );
}

export default memo(SunriseSunset);
