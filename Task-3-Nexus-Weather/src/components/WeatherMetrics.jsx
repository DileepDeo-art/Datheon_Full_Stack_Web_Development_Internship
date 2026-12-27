import { memo } from "react";
import { motion } from "framer-motion";
import {
  Droplets,
  Wind,
  Gauge,
  Eye,
  Sun,
  Sunrise,
  Sunset,
} from "lucide-react";

function getNumeric(value) {
  if (value === null || value === undefined || value === "") return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

function getUvLabel(uv) {
  if (uv === null) return "Unavailable for location";
  if (uv <= 2) return "Daily max · Low exposure";
  if (uv <= 5) return "Daily max · Moderate exposure";
  if (uv <= 7) return "Daily max · High exposure";
  return "Daily max · Very high exposure";
}

function WeatherMetrics({ data }) {
  const humidity = getNumeric(data?.humidity);
  const wind = getNumeric(data?.wind);
  const pressure = getNumeric(data?.pressure);
  const visibility = getNumeric(data?.visibility);
  const uv = getNumeric(data?.uvIndex ?? data?.uv);

  const cards = [
    {
      key: "humidity",
      label: "Humidity",
      tag: "MOISTURE",
      icon: Droplets,
      value: humidity ?? "--",
      unit: humidity !== null ? "%" : "",
      description: "Relative atmospheric moisture",
      percent: humidity !== null ? Math.min(100, Math.max(0, humidity)) : 0,
      accent: "#5cb8ff",
    },
    {
      key: "wind",
      label: "Wind Speed",
      tag: "SURFACE",
      icon: Wind,
      value: wind ?? "--",
      unit: wind !== null ? "km/h" : "",
      description: "Measured surface wind velocity",
      percent: wind !== null ? Math.min(100, wind * 2.5) : 0,
      accent: "#72d6ff",
    },
    {
      key: "pressure",
      label: "Pressure",
      tag: "BAROMETRIC",
      icon: Gauge,
      value: pressure ?? "--",
      unit: pressure !== null ? "hPa" : "",
      description:
        pressure === null
          ? "Unavailable for location"
          : pressure >= 1013
            ? "High-pressure stability"
            : "Normal barometric range",
      percent: pressure !== null ? Math.max(10, Math.min(100, ((pressure - 960) / 80) * 100)) : 0,
      accent: "#9ec4e8",
    },
    {
      key: "visibility",
      label: "Visibility",
      tag: "OPTICAL",
      icon: Eye,
      value: visibility ?? "--",
      unit: visibility !== null ? "km" : "",
      description:
        visibility === null
          ? "Unavailable for location"
          : visibility >= 8
            ? "Clear horizontal range"
            : "Reduced horizontal range",
      percent: visibility !== null ? Math.min(100, visibility * 10) : 0,
      accent: "#46e8b8",
    },
    {
      key: "uvIndex",
      label: "UV Index",
      tag: "SOLAR",
      icon: Sun,
      value: uv ?? "--",
      unit: "",
      description: getUvLabel(uv),
      percent: uv !== null ? Math.min(100, (uv / 11) * 100) : 0,
      accent: "#f5c36b",
    },
  ];

  return (
    <section className="ox-metrics-section" id="metrics" aria-label="Weather intelligence metrics">
      <div className="ox-metrics-head">
        <div>
          <span className="ox-eyebrow">
            <span className="ox-eyebrow-dot" />
            ATMOSPHERIC TELEMETRY
          </span>
          <h2>Weather Intelligence</h2>
        </div>

        <span className="ox-panel-meta">
          <span className="ox-live-dot" aria-hidden="true" />
          6 CHANNELS
        </span>
      </div>

      <div className="ox-metrics-grid">
        {cards.map((card, index) => {
          const Icon = card.icon;
          return (
            <motion.article
              key={card.key}
              className="ox-metric-card"
              style={{ "--metric-accent": card.accent }}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05, duration: 0.35 }}
            >
              <div className="ox-metric-top">
                <div className="ox-metric-icon" aria-hidden="true">
                  <Icon size={18} />
                </div>
                <span className="ox-metric-tag">{card.tag}</span>
              </div>

              <div className="ox-metric-val">
                {card.value}
                {card.unit && <small>{card.unit}</small>}
              </div>

              <h3>{card.label}</h3>
              <p>{card.description}</p>

              <div className="ox-metric-bar" aria-hidden="true">
                <span style={{ width: `${card.percent}%` }} />
              </div>
            </motion.article>
          );
        })}

        {/* Sunrise & Sunset Card */}
        <motion.article
          className="ox-metric-card"
          style={{ "--metric-accent": "#f5c36b" }}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25, duration: 0.35 }}
        >
          <div className="ox-metric-top">
            <div className="ox-metric-icon" aria-hidden="true">
              <Sunrise size={18} />
            </div>
            <span className="ox-metric-tag">SOLAR CYCLE</span>
          </div>

          <div className="ox-metric-val sun-times">
            <div className="ox-sun-line">
              <span>
                <Sunrise size={13} aria-hidden="true" />
                SUNRISE
              </span>
              <strong>{data?.sunrise || "--:--"}</strong>
            </div>
            <div className="ox-sun-line">
              <span>
                <Sunset size={13} aria-hidden="true" />
                SUNSET
              </span>
              <strong>{data?.sunset || "--:--"}</strong>
            </div>
          </div>

          <h3>Daylight Window</h3>
          <p>Local sunrise and sunset schedule</p>
        </motion.article>
      </div>
    </section>
  );
}

export default memo(WeatherMetrics);
