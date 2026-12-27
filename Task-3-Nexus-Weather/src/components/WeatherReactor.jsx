import { memo } from "react";
import { motion } from "framer-motion";
import {
  Sun,
  CloudSun,
  Cloud,
  CloudRain,
  CloudLightning,
  CloudSnow,
  CloudFog,
  ArrowUp,
  ArrowDown,
  Droplets,
  Wind,
  Gauge,
  Radio,
} from "lucide-react";

const WEATHER_ICONS = {
  clear: Sun,
  cloudy: Cloud,
  rain: CloudRain,
  storm: CloudLightning,
  snow: CloudSnow,
  fog: CloudFog,
};

function formatNum(value) {
  if (value === null || value === undefined || value === "") return "--";
  const n = Number(value);
  return Number.isFinite(n) ? n : "--";
}

function WeatherReactor({ data, weather = "clear" }) {
  const isPartly = /partly/i.test(data?.condition || "");
  const Icon = isPartly ? CloudSun : WEATHER_ICONS[weather] || Sun;

  const humidityVal = formatNum(data?.humidity);
  const windVal = formatNum(data?.wind);
  const pressureVal = formatNum(data?.pressure);

  const humidity = humidityVal === "--" ? 0 : Math.min(100, Math.max(0, humidityVal));
  const wind = windVal === "--" ? 0 : Math.max(0, windVal);
  const pressurePct =
    pressureVal === "--"
      ? 0
      : Math.max(10, Math.min(100, ((pressureVal - 960) / 80) * 100));

  return (
    <motion.section
      className="ox-reactor-panel"
      aria-label="Central weather reactor"
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, ease: [0.2, 0.8, 0.2, 1] }}
    >
      <div className="ox-reactor-topbar">
        <span className="ox-eyebrow">
          <span className="ox-eyebrow-dot" />
          ATMOSPHERIC REACTOR // CORE 01
        </span>
        <span className="ox-panel-meta">
          <span className="ox-live-dot" aria-hidden="true" />
          RADAR VISUAL SIMULATION
        </span>
      </div>

      <div className="ox-reactor-grid">
        {/* LEFT: Primary Temperature Readout */}
        <div className="ox-reactor-readout">
          <span className="ox-eyebrow">
            {data?.city?.toUpperCase() || "LOCATION"}
            {data?.country ? ` · ${data.country.toUpperCase()}` : ""}
          </span>

          <div className="ox-reactor-temp">
            {formatNum(data?.temperature)}
            <sup>°C</sup>
          </div>

          <div className="ox-reactor-condition">
            {data?.condition || "Atmospheric Scan"}
          </div>

          <div className="ox-reactor-feels">
            FEELS LIKE <b>{formatNum(data?.feelsLike)}°C</b>
          </div>

          <div className="ox-reactor-range">
            <span>
              <ArrowUp size={13} aria-hidden="true" />
              H: {formatNum(data?.high)}°
            </span>
            <span>
              <ArrowDown size={13} aria-hidden="true" />
              L: {formatNum(data?.low)}°
            </span>
          </div>
        </div>

        {/* CENTER: Layered Radar HUD */}
        <div className="ox-reactor-stage" aria-hidden="true">
          <div className="ox-radar-ring r-outer" />
          <div className="ox-radar-ring r-ticks" />
          <div className="ox-radar-ring r-mid" />
          <div className="ox-radar-ring r-inner" />

          <div className="ox-radar-axis h" />
          <div className="ox-radar-axis v" />

          <div className="ox-radar-sweep" />

          <div className="ox-energy-pulse" />
          <div className="ox-energy-pulse delay" />

          <span className="ox-radar-node n1" />
          <span className="ox-radar-node n2" />
          <span className="ox-radar-node n3" />

          <span className="ox-cardinal c-n">N</span>
          <span className="ox-cardinal c-e">E</span>
          <span className="ox-cardinal c-s">S</span>
          <span className="ox-cardinal c-w">W</span>

          <motion.div
            className="ox-reactor-core"
            animate={{ scale: [1, 1.035, 1] }}
            transition={{ duration: 3.6, repeat: Infinity, ease: "easeInOut" }}
          >
            <Icon size={48} strokeWidth={1.35} />
          </motion.div>
        </div>

        {/* RIGHT: Key Atmospheric Snapshot */}
        <div className="ox-reactor-side">
          <div className="ox-side-block">
            <div className="ox-side-label">
              <span>HUMIDITY</span>
              <Droplets size={13} aria-hidden="true" />
            </div>
            <div className="ox-side-value">
              {formatNum(data?.humidity)}
              <small>%</small>
            </div>
            <div className="ox-meter-track">
              <div className="ox-meter-fill" style={{ width: `${humidity}%` }} />
            </div>
          </div>

          <div className="ox-side-block">
            <div className="ox-side-label">
              <span>WIND VELOCITY</span>
              <Wind size={13} aria-hidden="true" />
            </div>
            <div className="ox-side-value">
              {formatNum(data?.wind)}
              <small>km/h</small>
            </div>
            <div className="ox-meter-track">
              <div
                className="ox-meter-fill"
                style={{ width: `${Math.min(100, wind * 2.5)}%` }}
              />
            </div>
          </div>

          <div className="ox-side-block">
            <div className="ox-side-label">
              <span>PRESSURE</span>
              <Gauge size={13} aria-hidden="true" />
            </div>
            <div className="ox-side-value">
              {formatNum(data?.pressure)}
              <small>hPa</small>
            </div>
            <div className="ox-meter-track">
              <div className="ox-meter-fill" style={{ width: `${pressurePct}%` }} />
            </div>
          </div>
        </div>
      </div>

      <div className="ox-reactor-footer">
        <span>
          <Radio size={12} aria-hidden="true" />
          OMEGA X SENSOR DISPLAY
        </span>
        <span>
          PROFILE: <strong>{weather.toUpperCase()}</strong>
        </span>
        <span>
          COORDS: <strong>{data?.coordinates || "UNSPECIFIED"}</strong>
        </span>
      </div>
    </motion.section>
  );
}

export default memo(WeatherReactor);
