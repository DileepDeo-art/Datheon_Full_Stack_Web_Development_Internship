import { memo } from "react";
import { Cloud, Droplets, Eye, Gauge, Sun, Thermometer, Waves } from "lucide-react";

function num(v) {
  if (v === null || v === undefined || v === "") return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

function windScale(kmh) {
  if (kmh === null) return "Unavailable";
  if (kmh < 6) return "Calm air";
  if (kmh < 15) return "Light breeze";
  if (kmh < 28) return "Moderate breeze";
  if (kmh < 45) return "Fresh to strong wind";
  return "High gale-force gusts";
}

function uvText(uv) {
  if (uv === null) return "Unavailable";
  if (uv <= 2) return "Low daily peak exposure";
  if (uv <= 5) return "Moderate daily peak";
  if (uv <= 7) return "High daily peak exposure";
  return "Very high daily peak";
}

function LiveConditions({ data }) {
  const wind = num(data?.wind);
  const windDir = num(data?.windDirection);
  const compass = data?.windDirectionLabel || "";
  const humidity = num(data?.humidity);
  const dewPoint = num(data?.dewPoint);
  const pressure = num(data?.pressure);
  const visibility = num(data?.visibility);
  const uv = num(data?.uvIndex ?? data?.uv);
  const cloud = num(data?.cloudCover);
  const feels = num(data?.feelsLike);

  const ledger = [
    {
      key: "humidity",
      label: "Humidity",
      icon: Droplets,
      val: humidity ?? "--",
      unit: humidity !== null ? "%" : "",
      note:
        humidity === null
          ? "Unavailable"
          : humidity >= 75
            ? "Rich atmospheric moisture"
            : humidity <= 30
              ? "Dry air mass"
              : "Balanced relative humidity",
      pct: humidity !== null ? Math.min(100, Math.max(0, humidity)) : 0,
    },
    {
      key: "dew",
      label: "Dew Point",
      icon: Waves,
      val: dewPoint ?? "--",
      unit: dewPoint !== null ? "°C" : "",
      note:
        dewPoint === null
          ? "Unavailable"
          : dewPoint >= 18
            ? "Humid comfort threshold"
            : dewPoint <= 8
              ? "Crisp dry air"
              : "Comfortable moisture level",
      pct: dewPoint !== null ? Math.max(5, Math.min(100, ((dewPoint + 10) / 40) * 100)) : 0,
    },
    {
      key: "pressure",
      label: "Pressure",
      icon: Gauge,
      val: pressure ?? "--",
      unit: pressure !== null ? "hPa" : "",
      note:
        pressure === null
          ? "Unavailable"
          : pressure >= 1018
            ? "High-pressure stability"
            : pressure <= 1004
              ? "Low-pressure disturbance"
              : "Normal sea-level range",
      pct: pressure !== null ? Math.max(8, Math.min(100, ((pressure - 960) / 80) * 100)) : 0,
    },
    {
      key: "visibility",
      label: "Visibility",
      icon: Eye,
      val: visibility ?? "--",
      unit: visibility !== null ? "km" : "",
      note:
        visibility === null
          ? "Unavailable"
          : visibility >= 10
            ? "Clear horizontal sightline"
            : visibility >= 5
              ? "Moderate atmospheric clarity"
              : "Reduced haze / mist range",
      pct: visibility !== null ? Math.min(100, visibility * 5) : 0,
    },
    {
      key: "uv",
      label: "UV Index (Max)",
      icon: Sun,
      val: uv ?? "--",
      unit: "",
      note: uvText(uv),
      pct: uv !== null ? Math.min(100, (uv / 11) * 100) : 0,
      isUv: true,
    },
    {
      key: "cloud",
      label: "Cloud Cover",
      icon: Cloud,
      val: cloud ?? "--",
      unit: cloud !== null ? "%" : "",
      note:
        cloud === null
          ? "Unavailable"
          : cloud >= 80
            ? "Overcast canopy"
            : cloud >= 35
              ? "Scattered cloud layers"
              : "Mostly clear sky",
      pct: cloud !== null ? Math.min(100, Math.max(0, cloud)) : 0,
    },
  ];

  return (
    <section className="at-section" id="conditions" aria-label="Live atmospheric conditions">
      <div className="at-sec-head">
        <div>
          <div className="at-sec-eyebrow">01 / Live Conditions</div>
          <h2 className="at-sec-title">Atmospheric Snapshot</h2>
        </div>
        <span className="at-sec-tag ok">MEASURED · OPENWEATHERMAP</span>
      </div>

      <div className="at-cond-grid">
        {/* Featured Minimalist Wind Vector Instrument */}
        <div className="at-wind-feature">
          <div className="at-compass-wrap">
            <svg className="at-compass-svg" viewBox="0 0 260 260" role="img" aria-label={`Wind direction ${compass || ""} ${windDir ?? ""} degrees`}>
              <circle cx="130" cy="130" r="118" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="1" />
              <circle cx="130" cy="130" r="102" fill="none" stroke="rgba(255,255,255,0.08)" strokeDasharray="2 8" strokeWidth="1" />

              {Array.from({ length: 36 }).map((_, i) => {
                const a = (i / 36) * Math.PI * 2;
                const major = i % 9 === 0;
                const r1 = major ? 104 : 111;
                const r2 = 118;
                return (
                  <line
                    key={i}
                    x1={130 + Math.cos(a) * r1}
                    y1={130 + Math.sin(a) * r1}
                    x2={130 + Math.cos(a) * r2}
                    y2={130 + Math.sin(a) * r2}
                    stroke={major ? "rgba(255,255,255,0.55)" : "rgba(255,255,255,0.16)"}
                    strokeWidth={major ? "1.6" : "1"}
                  />
                );
              })}

              <text x="130" y="34" textAnchor="middle" fill="var(--at-accent)" fontSize="11" fontFamily="var(--at-font-mono)">N</text>
              <text x="230" y="134" textAnchor="middle" fill="rgba(255,255,255,0.4)" fontSize="10" fontFamily="var(--at-font-mono)">E</text>
              <text x="130" y="236" textAnchor="middle" fill="rgba(255,255,255,0.4)" fontSize="10" fontFamily="var(--at-font-mono)">S</text>
              <text x="30" y="134" textAnchor="middle" fill="rgba(255,255,255,0.4)" fontSize="10" fontFamily="var(--at-font-mono)">W</text>

              {windDir !== null && (
                <g
                  style={{
                    transformOrigin: "130px 130px",
                    transform: `rotate(${windDir}deg)`,
                    transition: "transform 0.9s cubic-bezier(0.22, 1, 0.36, 1)",
                  }}
                >
                  <line x1="130" y1="26" x2="130" y2="56" stroke="var(--at-accent-warm)" strokeWidth="2.5" strokeLinecap="round" />
                  <polygon points="130,12 136,28 124,28" fill="var(--at-accent-warm)" />
                  <circle cx="130" cy="236" r="3" fill="rgba(255,255,255,0.35)" />
                </g>
              )}
            </svg>

            <div className="at-compass-center">
              <strong>{wind ?? "--"}</strong>
              <span>KM/H · {compass || (windDir !== null ? `${windDir}°` : "--")}</span>
            </div>
          </div>

          <p className="at-wind-caption">
            <b>{windScale(wind)}</b>
            {windDir !== null ? ` blowing from ${compass} (${windDir}°)` : ""}
          </p>

          {feels !== null && (
            <span className="at-sec-tag">
              <Thermometer size={11} style={{ display: "inline", marginRight: 5, verticalAlign: -1 }} />
              APPARENT {feels}°C
            </span>
          )}
        </div>

        {/* Open Hairline Telemetry Ledger (zero card boxes!) */}
        <div className="at-ledger">
          {ledger.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.key} className="at-ledger-row">
                <div className="at-ledger-top">
                  <span>{item.label}</span>
                  <Icon size={14} aria-hidden="true" />
                </div>
                <div className="at-ledger-val">
                  {item.val}
                  {item.unit && <small>{item.unit}</small>}
                </div>
                <div className="at-ledger-note">{item.note}</div>
                <div className={`at-meter${item.isUv ? " uv" : ""}`} aria-hidden="true">
                  <span style={{ width: `${item.pct}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default memo(LiveConditions);
