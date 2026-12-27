import { memo, useMemo } from "react";
import { Activity, CloudRain, TrendingUp, Wind } from "lucide-react";
import SunriseSunset from "./SunriseSunset";

function buildSummary(data) {
  const parts = [];
  const t = Number(data?.temperature);
  const rh = Number(data?.humidity);
  const wind = Number(data?.wind);
  const pressure = Number(data?.pressure);
  const cloud = Number(data?.cloudCover);
  const hourly = data?.hourly || [];

  if (Number.isFinite(t)) {
    parts.push(`Current ambient temperature is ${t}°C under ${String(data?.condition || "active conditions").toLowerCase()}.`);
  }
  if (Number.isFinite(rh)) {
    parts.push(
      rh >= 75
        ? `Air mass is moisture-rich (${rh}% RH).`
        : rh <= 30
          ? `Low atmospheric humidity (${rh}% RH) indicates dry air.`
          : `Humidity is moderate at ${rh}%.`
    );
  }
  if (Number.isFinite(wind)) {
    parts.push(
      wind >= 25
        ? `Surface winds are elevated at ${wind} km/h${data?.windDirectionLabel ? ` from ${data.windDirectionLabel}` : ""}.`
        : `Surface winds remain steady at ${wind} km/h${data?.windDirectionLabel ? ` from ${data.windDirectionLabel}` : ""}.`
    );
  }
  if (Number.isFinite(pressure)) {
    parts.push(
      pressure >= 1018
        ? `High barometric pressure (${pressure} hPa) favors settled skies.`
        : pressure <= 1004
          ? `Lower sea-level pressure (${pressure} hPa) may bring changeable conditions.`
          : `Sea-level pressure is stable at ${pressure} hPa.`
    );
  }
  const peakRain = hourly.reduce((max, h) => {
    const v = Number(h?.rain);
    return Number.isFinite(v) && v > max ? v : max;
  }, 0);
  if (hourly.length > 0) {
    parts.push(
      peakRain >= 40
        ? `Peak precipitation probability reaches ${peakRain}% over the next ${hourly.length} hours.`
        : peakRain > 0
          ? `Low precipitation risk (peak ${peakRain}%) over the next ${hourly.length} hours.`
          : `Zero precipitation probability forecast across the next ${hourly.length} hours.`
    );
  }
  if (Number.isFinite(cloud) && cloud >= 70) {
    parts.push(`Cloud canopy covers approximately ${cloud}% of the sky.`);
  }
  return parts.join(" ");
}

function TemperatureTrendChart({ hourly }) {
  const chart = useMemo(() => {
    const pts = hourly
      .map((h, i) => ({
        i,
        time: h.time,
        temp: Number(h.temp),
      }))
      .filter((p) => Number.isFinite(p.temp));

    if (pts.length < 2) return null;

    const minT = Math.min(...pts.map((p) => p.temp));
    const maxT = Math.max(...pts.map((p) => p.temp));
    const span = Math.max(2, maxT - minT);

    const w = 540;
    const h = 160;
    const padX = 28;
    const padTop = 26;
    const padBot = 30;
    const plotW = w - padX * 2;
    const plotH = h - padTop - padBot;

    const coords = pts.map((p, idx) => ({
      x: padX + (idx / (pts.length - 1)) * plotW,
      y: padTop + (1 - (p.temp - minT) / span) * plotH,
      temp: p.temp,
      time: p.time,
    }));

    const linePath = coords
      .map((c, idx) => `${idx === 0 ? "M" : "L"} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`)
      .join(" ");
    const areaPath = `${linePath} L ${coords[coords.length - 1].x.toFixed(1)} ${(h - padBot).toFixed(1)} L ${coords[0].x.toFixed(1)} ${(h - padBot).toFixed(1)} Z`;

    return { w, h, padBot, coords, linePath, areaPath, minT, maxT };
  }, [hourly]);

  if (!chart) {
    return (
      <p style={{ color: "var(--ow-ink-3)", fontSize: 12.5 }}>
        Insufficient hourly points to render temperature trend.
      </p>
    );
  }

  return (
    <div className="ow-chart-wrap">
      <svg className="ow-chart-svg" viewBox={`0 0 ${chart.w} ${chart.h}`} role="img" aria-label="12-hour temperature trend chart">
        <defs>
          <linearGradient id="owTempArea" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="rgba(84,226,255,0.3)" />
            <stop offset="100%" stopColor="rgba(84,226,255,0)" />
          </linearGradient>
        </defs>

        <line
          x1="28"
          y1={chart.h - chart.padBot}
          x2={chart.w - 28}
          y2={chart.h - chart.padBot}
          stroke="rgba(146,198,232,0.16)"
          strokeWidth="1"
        />

        <path d={chart.areaPath} fill="url(#owTempArea)" />
        <path
          d={chart.linePath}
          fill="none"
          stroke="#54e2ff"
          strokeWidth="2.2"
          strokeLinejoin="round"
          strokeLinecap="round"
        />

        {chart.coords.map((c, idx) => (
          <g key={`${c.time}-${idx}`}>
            <circle cx={c.x} cy={c.y} r="3.2" fill="#061221" stroke="#54e2ff" strokeWidth="1.6" />
            {(idx % 2 === 0 || idx === chart.coords.length - 1) && (
              <>
                <text
                  x={c.x}
                  y={c.y - 9}
                  textAnchor="middle"
                  fontSize="10"
                  fill="#eef7fe"
                  fontFamily="var(--ow-font-mono)"
                >
                  {c.temp}°
                </text>
                <text
                  x={c.x}
                  y={chart.h - 10}
                  textAnchor="middle"
                  fontSize="9"
                  fill="#7893aa"
                  fontFamily="var(--ow-font-mono)"
                >
                  {c.time}
                </text>
              </>
            )}
          </g>
        ))}
      </svg>
    </div>
  );
}

function PrecipitationChart({ hourly }) {
  const w = 540;
  const h = 152;
  const padX = 24;
  const padTop = 20;
  const padBot = 28;
  const plotW = w - padX * 2;
  const plotH = h - padTop - padBot;

  const items = hourly.map((hr) => ({
    time: hr.time,
    rain: Number.isFinite(Number(hr.rain)) ? Math.max(0, Math.min(100, Number(hr.rain))) : 0,
  }));

  if (!items.length) {
    return (
      <p style={{ color: "var(--ow-ink-3)", fontSize: 12.5 }}>
        No hourly precipitation probability available.
      </p>
    );
  }

  const slotW = plotW / items.length;
  const barW = Math.min(26, slotW * 0.56);

  return (
    <div className="ow-chart-wrap">
      <svg className="ow-chart-svg" viewBox={`0 0 ${w} ${h}`} role="img" aria-label="Hourly precipitation probability chart">
        <line x1={padX} y1={h - padBot} x2={w - padX} y2={h - padBot} stroke="rgba(146,198,232,0.16)" strokeWidth="1" />
        <line x1={padX} y1={padTop} x2={w - padX} y2={padTop} stroke="rgba(146,198,232,0.08)" strokeDasharray="3 5" strokeWidth="1" />

        {items.map((item, idx) => {
          const cx = padX + slotW * idx + slotW / 2;
          const barH = Math.max(3, (item.rain / 100) * plotH);
          const y = h - padBot - barH;
          return (
            <g key={`${item.time}-${idx}`}>
              <rect
                x={cx - barW / 2}
                y={y}
                width={barW}
                height={barH}
                rx="3"
                fill={item.rain >= 40 ? "#5cb8ff" : item.rain > 0 ? "rgba(92,184,255,0.6)" : "rgba(146,198,232,0.14)"}
              />
              {item.rain > 0 && (
                <text
                  x={cx}
                  y={y - 5}
                  textAnchor="middle"
                  fontSize="9"
                  fill="#bfd3e4"
                  fontFamily="var(--ow-font-mono)"
                >
                  {item.rain}%
                </text>
              )}
              {(idx % 2 === 0 || idx === items.length - 1) && (
                <text
                  x={cx}
                  y={h - 9}
                  textAnchor="middle"
                  fontSize="9"
                  fill="#7893aa"
                  fontFamily="var(--ow-font-mono)"
                >
                  {item.time}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}

function WeatherIntelligence({ data }) {
  const hourly = data?.hourly || [];
  const summary = useMemo(() => buildSummary(data), [data]);

  const dewSpread =
    Number.isFinite(Number(data?.temperature)) && Number.isFinite(Number(data?.dewPoint))
      ? (Number(data.temperature) - Number(data.dewPoint)).toFixed(1)
      : null;

  const tempRange =
    Number.isFinite(Number(data?.high)) && Number.isFinite(Number(data?.low))
      ? Number(data.high) - Number(data.low)
      : null;

  const peakPrecip = hourly.reduce((acc, hr) => {
    const val = Number(hr.rain);
    return Number.isFinite(val) && val > acc ? val : acc;
  }, 0);

  return (
    <section
      className="ow-panel ow-section-anchor"
      id="intelligence"
      aria-label="Weather intelligence analysis"
    >
      <div className="ow-panel-head">
        <div className="ow-panel-title-wrap">
          <span className="ow-kicker">
            <span className="ow-kicker-dot" />
            ATMOSPHERIC ANALYSIS
          </span>
          <h2>Weather Intelligence</h2>
        </div>

        <span className="ow-tag derived">MEASURED + DERIVED</span>
      </div>

      <div className="ow-intel-grid">
        {/* Full-width briefing summary */}
        <article className="ow-intel-card full">
          <div className="ow-intel-head">
            <h3>
              <Activity size={16} aria-hidden="true" />
              Conditions Briefing
            </h3>
            <span className="ow-tag derived">DERIVED SUMMARY</span>
          </div>
          <p className="ow-intel-summary">{summary || "Waiting for live atmospheric telemetry."}</p>
          <div className="ow-intel-highlights">
            <div className="ow-intel-chip">
              <span>DIURNAL SWING (DERIVED)</span>
              <strong>{tempRange !== null ? `${tempRange}°C` : "--"}</strong>
            </div>
            <div className="ow-intel-chip">
              <span>DEW-POINT SPREAD (DERIVED)</span>
              <strong>{dewSpread !== null ? `${dewSpread}°C` : "--"}</strong>
            </div>
            <div className="ow-intel-chip">
              <span>12H PEAK PRECIP (MEASURED)</span>
              <strong>{hourly.length ? `${peakPrecip}%` : "--"}</strong>
            </div>
          </div>
        </article>

        {/* Temperature trend chart */}
        <article className="ow-intel-card">
          <div className="ow-intel-head">
            <h3>
              <TrendingUp size={16} aria-hidden="true" />
              Temperature Trend
            </h3>
            <span className="ow-tag measured">12H MEASURED</span>
          </div>
          <TemperatureTrendChart hourly={hourly} />
        </article>

        {/* Precipitation outlook */}
        <article className="ow-intel-card">
          <div className="ow-intel-head">
            <h3>
              <CloudRain size={16} aria-hidden="true" />
              Precipitation Outlook
            </h3>
            <span className="ow-tag measured">HOURLY PROB %</span>
          </div>
          <PrecipitationChart hourly={hourly} />
        </article>

        {/* Solar Arc */}
        <SunriseSunset data={data} />

        {/* Wind & Moisture Profile */}
        <article className="ow-intel-card">
          <div className="ow-intel-head">
            <h3>
              <Wind size={16} aria-hidden="true" />
              Wind &amp; UV Profile
            </h3>
            <span className="ow-tag measured">API TELEMETRY</span>
          </div>
          <div className="ow-intel-highlights" style={{ gridTemplateColumns: "repeat(2, minmax(0, 1fr))" }}>
            <div className="ow-intel-chip">
              <span>WIND SPEED</span>
              <strong>{data?.wind ?? "--"} km/h</strong>
            </div>
            <div className="ow-intel-chip">
              <span>BEARING</span>
              <strong>
                {data?.windDirectionLabel
                  ? `${data.windDirectionLabel} ${data.windDirection}°`
                  : data?.windDirection !== null && data?.windDirection !== undefined
                    ? `${data.windDirection}°`
                    : "--"}
              </strong>
            </div>
            <div className="ow-intel-chip">
              <span>UV MAX (DAILY)</span>
              <strong>{data?.uvIndex ?? "--"}</strong>
            </div>
            <div className="ow-intel-chip">
              <span>UV NOW (HOURLY)</span>
              <strong>{data?.currentUvIndex ?? "--"}</strong>
            </div>
          </div>
          <p className="ow-intel-summary" style={{ fontSize: 12, color: "var(--ow-ink-3)" }}>
            Elevation: {data?.elevation ?? "--"} m · Grid:{" "}
            {data?.gridLatitude !== null && data?.gridLatitude !== undefined
              ? `${data.gridLatitude.toFixed(2)}°, ${data.gridLongitude.toFixed(2)}°`
              : "--"}
          </p>
        </article>
      </div>
    </section>
  );
}

export default memo(WeatherIntelligence);
