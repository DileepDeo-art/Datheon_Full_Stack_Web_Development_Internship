import { memo, useMemo } from "react";

function parseLocalMin(iso) {
  if (typeof iso !== "string") return null;
  const m = iso.match(/T(\d{2}):(\d{2})/);
  return m ? Number(m[1]) * 60 + Number(m[2]) : null;
}

function nowLocalMin(timezone) {
  try {
    const opts = { hour: "2-digit", minute: "2-digit", hour12: false };
    if (timezone && timezone !== "auto") opts.timeZone = timezone;
    const parts = new Intl.DateTimeFormat("en-GB", opts).formatToParts(new Date());
    const h = Number(parts.find((p) => p.type === "hour")?.value);
    const m = Number(parts.find((p) => p.type === "minute")?.value);
    return Number.isFinite(h) && Number.isFinite(m) ? (h % 24) * 60 + m : null;
  } catch {
    return null;
  }
}

function formatDuration(mins) {
  if (mins === null || mins <= 0) return "--";
  return `${Math.floor(mins / 60)}h ${String(Math.round(mins % 60)).padStart(2, "0")}m`;
}

function buildBriefing(data) {
  const parts = [];
  const t = Number(data?.temperature);
  const rh = Number(data?.humidity);
  const wind = Number(data?.wind);
  const pressure = Number(data?.pressure);
  const hourly = data?.hourly || [];

  if (Number.isFinite(t)) {
    parts.push(`${data?.city || "This location"} sits at ${t}°C under ${String(data?.condition || "current skies").toLowerCase()}.`);
  }
  if (Number.isFinite(rh)) {
    parts.push(
      rh >= 75
        ? `Moisture levels run high (${rh}% RH).`
        : rh <= 30
          ? `Air remains crisp and dry (${rh}% RH).`
          : `Humidity holds steady at ${rh}%.`
    );
  }
  if (Number.isFinite(wind)) {
    parts.push(
      `Surface air moves at ${wind} km/h${data?.windDirectionLabel ? ` from ${data.windDirectionLabel}` : ""}.`
    );
  }
  if (Number.isFinite(pressure)) {
    parts.push(
      pressure >= 1018
        ? `Elevated sea-level pressure (${pressure} hPa) favors calm stability.`
        : pressure <= 1004
          ? `Depressed pressure (${pressure} hPa) signals shifting weather patterns.`
          : `Barometric pressure sits near neutral at ${pressure} hPa.`
    );
  }
  const peak = hourly.reduce((max, hr) => {
    const v = Number(hr?.rain);
    return Number.isFinite(v) && v > max ? v : max;
  }, 0);
  if (hourly.length) {
    parts.push(
      peak >= 40
        ? `Expect precipitation risk peaking near ${peak}% over the next ${hourly.length * 3} hours.`
        : peak > 0
          ? `Precipitation chance stays modest, peaking at ${peak}%.`
          : `No measurable precipitation is projected across the next ${hourly.length * 3} hours.`
    );
  }
  return parts.join(" ");
}

function AtmosphericIntelligence({ data }) {
  const hourly = useMemo(() => data?.hourly || [], [data?.hourly]);
  const briefing = useMemo(() => buildBriefing(data), [data]);

  const dewSpread =
    Number.isFinite(Number(data?.temperature)) && Number.isFinite(Number(data?.dewPoint))
      ? (Number(data.temperature) - Number(data.dewPoint)).toFixed(1)
      : null;

  const diurnalSwing =
    Number.isFinite(Number(data?.high)) && Number.isFinite(Number(data?.low))
      ? Number(data.high) - Number(data.low)
      : null;

  const peakRain = hourly.reduce((max, hr) => {
    const v = Number(hr?.rain);
    return Number.isFinite(v) && v > max ? v : max;
  }, 0);

  const solar = useMemo(() => {
    const rise = parseLocalMin(data?.sunriseRaw);
    const set = parseLocalMin(data?.sunsetRaw);
    const now = nowLocalMin(data?.timezone);
    if (rise === null || set === null || set <= rise) {
      return { progress: 0, daytime: Boolean(data?.isDay), duration: "--" };
    }
    const dur = set - rise;
    const raw = now === null ? 0.5 : (now - rise) / dur;
    return {
      progress: Math.max(0, Math.min(1, raw)),
      daytime: now !== null && now >= rise && now <= set,
      duration: formatDuration(dur),
    };
  }, [data?.sunriseRaw, data?.sunsetRaw, data?.timezone, data?.isDay]);

  const cx = 180;
  const cy = 128;
  const r = 114;
  const angle = Math.PI - solar.progress * Math.PI;
  const sx = cx + Math.cos(angle) * r;
  const sy = cy - Math.sin(angle) * r;

  return (
    <section className="at-section" id="intelligence" aria-label="Atmospheric intelligence analysis">
      <div className="at-sec-head">
        <div>
          <div className="at-sec-eyebrow">04 / Atmospheric Intelligence</div>
          <h2 className="at-sec-title">Conditions Briefing</h2>
        </div>
        <span className="at-sec-tag derived">MEASURED + DERIVED</span>
      </div>

      <p className="at-intel-brief">{briefing}</p>

      <div className="at-intel-kpis">
        <div className="at-intel-kpi">
          <span>Diurnal Swing (Derived)</span>
          <strong>{diurnalSwing !== null ? `${diurnalSwing}°C` : "--"}</strong>
        </div>
        <div className="at-intel-kpi">
          <span>Dew-Point Spread (Derived)</span>
          <strong>{dewSpread !== null ? `${dewSpread}°C` : "--"}</strong>
        </div>
        <div className="at-intel-kpi">
          <span>{data?.forecastInterval === "3h" ? "36h" : "12h"} Peak Precip (Measured)</span>
          <strong>{hourly.length ? `${peakRain}%` : "--"}</strong>
        </div>
        <div className="at-intel-kpi">
          <span>Elevation (Model Grid)</span>
          <strong>{data?.elevation !== null && data?.elevation !== undefined ? `${data.elevation} m` : "--"}</strong>
        </div>
        {data?.airQuality?.available && (
          <>
            <div className="at-intel-kpi">
              <span>
                {data.airQuality.owmAqi !== null && data.airQuality.owmAqi !== undefined
                  ? `OWM AQI (${data.airQuality.category || "1-5"})`
                  : `US AQI (${data.airQuality.category || "Measured"})`}
              </span>
              <strong>
                {data.airQuality.owmAqi !== null && data.airQuality.owmAqi !== undefined
                  ? `${data.airQuality.owmAqi} / 5`
                  : data.airQuality.usAqi ?? "--"}
              </strong>
            </div>
            <div className="at-intel-kpi">
              <span>PM2.5 (Measured)</span>
              <strong>
                {data.airQuality.pm25 !== null && data.airQuality.pm25 !== undefined
                  ? `${data.airQuality.pm25} μg/m³`
                  : "--"}
              </strong>
            </div>
          </>
        )}
      </div>

      <div className="at-intel-charts">
        {/* Precipitation Outlook Bars */}
        <div className="at-chart-block">
          <h3>
            <span>Precipitation Outlook</span>
            <small>PROBABILITY %</small>
          </h3>
          <svg className="at-chart-svg" viewBox="0 0 540 164" role="img" aria-label="Hourly precipitation probability">
            <line x1="16" y1="136" x2="524" y2="136" stroke="rgba(255,255,255,0.12)" strokeWidth="1" />
            {hourly.map((hr, idx) => {
              const slotW = 508 / Math.max(1, hourly.length);
              const bw = Math.min(24, slotW * 0.54);
              const x = 16 + idx * slotW + slotW / 2;
              const pct = Number.isFinite(Number(hr.rain)) ? Math.max(0, Math.min(100, Number(hr.rain))) : 0;
              const bh = Math.max(3, (pct / 100) * 102);
              return (
                <g key={`${hr.rawTime || hr.time}-${idx}`}>
                  <rect
                    x={x - bw / 2}
                    y={136 - bh}
                    width={bw}
                    height={bh}
                    rx="4"
                    fill={pct >= 45 ? "#7dd3fc" : pct > 0 ? "rgba(125,211,252,0.52)" : "rgba(255,255,255,0.1)"}
                  />
                  {pct > 0 && idx % 2 === 0 && (
                    <text x={x} y={130 - bh} textAnchor="middle" fontSize="9.5" fill="rgba(226,236,248,0.8)" fontFamily="var(--at-font-mono)">
                      {pct}%
                    </text>
                  )}
                  {(idx % 2 === 0 || idx === hourly.length - 1) && (
                    <text x={x} y="154" textAnchor="middle" fontSize="9.5" fill="rgba(186,206,228,0.55)" fontFamily="var(--at-font-mono)">
                      {hr.time}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>
        </div>

        {/* Solar Horizon Path */}
        <div className="at-chart-block">
          <h3>
            <span>Solar Cycle</span>
            <small>{solar.daytime ? "DAYLIGHT ACTIVE" : "BELOW HORIZON"}</small>
          </h3>
          <svg className="at-chart-svg" style={{ height: 146 }} viewBox="0 0 360 146" role="img" aria-label="Sunrise to sunset arc">
            <defs>
              <linearGradient id="atSunArc" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#60a5fa" />
                <stop offset="50%" stopColor="#fcd38d" />
                <stop offset="100%" stopColor="#fb923c" />
              </linearGradient>
            </defs>
            <line x1="28" y1={cy} x2="332" y2={cy} stroke="rgba(255,255,255,0.14)" strokeWidth="1" strokeDasharray="3 5" />
            <path d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`} fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="2" strokeDasharray="4 6" />
            {solar.progress > 0 && (
              <path d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${sx.toFixed(1)} ${sy.toFixed(1)}`} fill="none" stroke="url(#atSunArc)" strokeWidth="2.8" strokeLinecap="round" />
            )}
            {solar.daytime && (
              <g>
                <circle cx={sx} cy={sy} r="14" fill="rgba(252,211,141,0.18)" />
                <circle cx={sx} cy={sy} r="5.5" fill="#fcd38d" stroke="#ffffff" strokeWidth="1.5" />
              </g>
            )}
          </svg>
          <div className="at-solar-row">
            <div>
              SUNRISE
              <strong>{data?.sunrise || "--:--"}</strong>
            </div>
            <div style={{ textAlign: "center" }}>
              DAYLIGHT
              <strong>{solar.duration}</strong>
            </div>
            <div style={{ textAlign: "right" }}>
              SUNSET
              <strong>{data?.sunset || "--:--"}</strong>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default memo(AtmosphericIntelligence);
