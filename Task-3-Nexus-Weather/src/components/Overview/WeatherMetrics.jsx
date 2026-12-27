import { memo } from "react";
import { motion } from "framer-motion";
import {
  Cloud,
  Compass,
  Droplets,
  Eye,
  Gauge,
  Sun,
  Thermometer,
  Wind,
  Waves,
} from "lucide-react";

function num(value) {
  if (value === null || value === undefined || value === "") return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

function getWindNote(speed) {
  if (speed === null) return "Unavailable";
  if (speed < 6) return "Calm to light air";
  if (speed < 15) return "Light gentle breeze";
  if (speed < 28) return "Moderate breeze";
  if (speed < 45) return "Fresh to strong breeze";
  return "Strong gusty wind";
}

function getUvNote(uv) {
  if (uv === null) return "Unavailable";
  if (uv <= 2) return "Daily max · Low exposure";
  if (uv <= 5) return "Daily max · Moderate exposure";
  if (uv <= 7) return "Daily max · High exposure";
  if (uv <= 10) return "Daily max · Very high exposure";
  return "Daily max · Extreme exposure";
}

function getDewNote(dew) {
  if (dew === null) return "Unavailable";
  if (dew < 10) return "Dry, crisp air mass";
  if (dew < 16) return "Comfortable moisture";
  if (dew < 20) return "Noticeably humid";
  return "Heavy tropical moisture";
}

function WeatherMetrics({ data }) {
  const humidity = num(data?.humidity);
  const wind = num(data?.wind);
  const windDir = num(data?.windDirection);
  const windCompass = data?.windDirectionLabel || "";
  const pressure = num(data?.pressure);
  const visibility = num(data?.visibility);
  const uv = num(data?.uvIndex ?? data?.uv);
  const cloudCover = num(data?.cloudCover);
  const dewPoint = num(data?.dewPoint);
  const feelsLike = num(data?.feelsLike);
  const actualTemp = num(data?.temperature);

  const feelsDelta =
    feelsLike !== null && actualTemp !== null ? Math.round(feelsLike - actualTemp) : null;
  const feelsDesc =
    feelsDelta === null
      ? "Apparent temperature"
      : feelsDelta === 0
        ? "Matches actual air temp"
        : feelsDelta > 0
          ? `Derived: +${feelsDelta}° warmer than air`
          : `Derived: ${feelsDelta}° cooler than air`;

  const metrics = [
    {
      key: "humidity",
      code: "CH-01 // RH",
      label: "Humidity",
      icon: Droplets,
      value: humidity ?? "--",
      unit: humidity !== null ? "%" : "",
      desc:
        humidity === null
          ? "Unavailable"
          : humidity >= 75
            ? "High relative moisture"
            : humidity <= 30
              ? "Low dry air"
              : "Balanced atmospheric moisture",
      pct: humidity !== null ? Math.min(100, Math.max(0, humidity)) : 0,
      accent: "#5cb8ff",
    },
    {
      key: "wind",
      code: "CH-02 // WIND",
      label: "Wind Speed",
      icon: Wind,
      value: wind ?? "--",
      unit: wind !== null ? "km/h" : "",
      desc: getWindNote(wind),
      pct: wind !== null ? Math.min(100, wind * 2.2) : 0,
      accent: "#6ee0ff",
    },
    {
      key: "windDir",
      code: "CH-03 // BEARING",
      label: "Wind Direction",
      icon: Compass,
      value: windCompass || (windDir !== null ? `${windDir}°` : "--"),
      unit: windCompass && windDir !== null ? `${windDir}°` : "",
      desc: windDir !== null ? "Direction wind blows from" : "Unavailable",
      pct: windDir !== null ? (windDir / 360) * 100 : 0,
      accent: "#f5bd63",
      isCompass: true,
      angle: windDir ?? 0,
    },
    {
      key: "pressure",
      code: "CH-04 // MSLP",
      label: "Atmospheric Pressure",
      icon: Gauge,
      value: pressure ?? "--",
      unit: pressure !== null ? "hPa" : "",
      desc:
        pressure === null
          ? "Unavailable"
          : pressure >= 1018
            ? "High-pressure stability"
            : pressure <= 1004
              ? "Low-pressure system"
              : "Normal sea-level range",
      pct:
        pressure !== null
          ? Math.max(8, Math.min(100, ((pressure - 960) / 80) * 100))
          : 0,
      accent: "#9cc4e8",
    },
    {
      key: "visibility",
      code: "CH-05 // VIS",
      label: "Visibility",
      icon: Eye,
      value: visibility ?? "--",
      unit: visibility !== null ? "km" : "",
      desc:
        visibility === null
          ? "Unavailable"
          : visibility >= 10
            ? "Clear horizontal sightline"
            : visibility >= 5
              ? "Moderate visibility"
              : "Reduced visibility",
      pct: visibility !== null ? Math.min(100, visibility * 6) : 0,
      accent: "#44e6b4",
    },
    {
      key: "uv",
      code: "CH-06 // SOLAR",
      label: "UV Index",
      icon: Sun,
      value: uv ?? "--",
      unit: "",
      desc: getUvNote(uv),
      pct: uv !== null ? Math.min(100, (uv / 11) * 100) : 0,
      accent: "#f5bd63",
      isUv: true,
    },
    {
      key: "cloud",
      code: "CH-07 // SKY",
      label: "Cloud Cover",
      icon: Cloud,
      value: cloudCover ?? "--",
      unit: cloudCover !== null ? "%" : "",
      desc:
        cloudCover === null
          ? "Unavailable"
          : cloudCover >= 80
            ? "Dense overcast canopy"
            : cloudCover >= 35
              ? "Scattered cloud layers"
              : "Mostly clear skies",
      pct: cloudCover !== null ? Math.min(100, Math.max(0, cloudCover)) : 0,
      accent: "#9ecae0",
    },
    {
      key: "dewPoint",
      code: "CH-08 // DEW",
      label: "Dew Point",
      icon: Waves,
      value: dewPoint ?? "--",
      unit: dewPoint !== null ? "°C" : "",
      desc: getDewNote(dewPoint),
      pct: dewPoint !== null ? Math.max(6, Math.min(100, ((dewPoint + 10) / 40) * 100)) : 0,
      accent: "#72d4c8",
    },
    {
      key: "feelsLike",
      code: "CH-09 // APPARENT",
      label: "Feels Like",
      icon: Thermometer,
      value: feelsLike ?? "--",
      unit: feelsLike !== null ? "°C" : "",
      desc: feelsDesc,
      pct:
        feelsLike !== null
          ? Math.max(6, Math.min(100, ((feelsLike + 10) / 60) * 100))
          : 0,
      accent: "#54e2ff",
    },
  ];

  return (
    <section
      className="ow-panel ow-section-anchor"
      id="current"
      aria-label="Meteorological telemetry metrics"
    >
      <div className="ow-panel-head">
        <div className="ow-panel-title-wrap">
          <span className="ow-kicker">
            <span className="ow-kicker-dot" />
            METEOROLOGICAL TELEMETRY
          </span>
          <h2>Atmospheric Channels</h2>
        </div>

        <span className="ow-tag measured">
          <span className="ow-live-dot" aria-hidden="true" />
          9 MEASURED CHANNELS
        </span>
      </div>

      <div className="ow-metrics-grid">
        {metrics.map((m, idx) => {
          const Icon = m.icon;
          return (
            <motion.article
              key={m.key}
              className="ow-metric-card"
              style={{ "--m-accent": m.accent }}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.03, duration: 0.28 }}
            >
              <div className="ow-metric-head">
                <div className="ow-metric-icon" aria-hidden="true">
                  <Icon size={16} strokeWidth={1.7} />
                </div>
                <span className="ow-metric-code">{m.code}</span>
              </div>

              <div className="ow-metric-body">
                <div>
                  <div className="ow-metric-val">
                    {m.value}
                    {m.unit && <small>{m.unit}</small>}
                  </div>
                  <div className="ow-metric-label">{m.label}</div>
                </div>

                {m.isCompass && windDir !== null && (
                  <svg
                    className="ow-compass-mini"
                    viewBox="0 0 48 48"
                    aria-hidden="true"
                  >
                    <circle
                      cx="24"
                      cy="24"
                      r="20"
                      fill="rgba(8,18,32,0.8)"
                      stroke="rgba(146,198,232,0.28)"
                      strokeWidth="1.2"
                    />
                    <text
                      x="24"
                      y="10"
                      textAnchor="middle"
                      fontSize="6"
                      fill="var(--ow-accent)"
                      fontFamily="var(--ow-font-mono)"
                    >
                      N
                    </text>
                    <g
                      style={{
                        transformOrigin: "24px 24px",
                        transform: `rotate(${m.angle}deg)`,
                        transition: "transform 0.7s cubic-bezier(0.2, 0.8, 0.2, 1)",
                      }}
                    >
                      <polygon points="24,11 27.5,24 24,22 20.5,24" fill="#f5bd63" />
                      <polygon points="24,37 26.5,24 24,26 21.5,24" fill="rgba(146,198,232,0.45)" />
                    </g>
                    <circle cx="24" cy="24" r="2" fill="#eef7fe" />
                  </svg>
                )}
              </div>

              <p className="ow-metric-desc">{m.desc}</p>

              <div className={`ow-metric-bar${m.isUv ? " uv" : ""}`} aria-hidden="true">
                <span style={{ width: `${m.pct}%` }} />
              </div>
            </motion.article>
          );
        })}
      </div>
    </section>
  );
}

export default memo(WeatherMetrics);
