import { memo, useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowDown,
  ArrowUp,
  Cloud,
  CloudFog,
  CloudLightning,
  CloudRain,
  CloudSnow,
  CloudSun,
  MapPin,
  Moon,
  Radio,
  RefreshCw,
  Sun,
  Sunrise,
  Sunset,
  Thermometer,
} from "lucide-react";

const WEATHER_ICON_MAP = {
  clear: Sun,
  cloudy: Cloud,
  rain: CloudRain,
  storm: CloudLightning,
  snow: CloudSnow,
  fog: CloudFog,
};

function fmt(val) {
  if (val === null || val === undefined || val === "") return "--";
  const n = Number(val);
  return Number.isFinite(n) ? n : "--";
}

function formatLocalDateTime(timezone) {
  try {
    const opts = {
      weekday: "short",
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    };
    if (timezone && timezone !== "auto") opts.timeZone = timezone;
    return new Intl.DateTimeFormat("en-US", opts).format(new Date());
  } catch {
    return "";
  }
}

function getConditionSummary(data) {
  const cond = data?.condition || "Live conditions";
  const t = Number(data?.temperature);
  const fl = Number(data?.feelsLike);
  const parts = [`${cond}`];
  if (Number.isFinite(t) && Number.isFinite(fl)) {
    const diff = fl - t;
    if (Math.abs(diff) >= 2) {
      parts.push(diff > 0 ? `feeling ${Math.round(diff)}° warmer` : `feeling ${Math.round(Math.abs(diff))}° cooler`);
    }
  }
  if (data?.wind !== null && data?.wind !== undefined && Number(data.wind) >= 22) {
    parts.push("breezy surface winds");
  }
  return `${parts.join(" · ")} — measured by Open-Meteo.`;
}

function WeatherHero({
  data,
  weather = "clear",
  onRefresh,
  refreshing = false,
  lastUpdated = "",
}) {
  const [localStamp, setLocalStamp] = useState(() =>
    formatLocalDateTime(data?.timezone)
  );

  useEffect(() => {
    const tick = () => setLocalStamp(formatLocalDateTime(data?.timezone));
    tick();
    const id = setInterval(tick, 30000);
    return () => clearInterval(id);
  }, [data?.timezone]);

  const isPartly = /partly/i.test(data?.condition || "");
  const HeroIcon =
    weather === "clear" && data?.isDay === false
      ? Moon
      : isPartly
        ? CloudSun
        : WEATHER_ICON_MAP[weather] || Sun;

  const hasWindDir =
    data?.windDirection !== null &&
    data?.windDirection !== undefined &&
    Number.isFinite(Number(data.windDirection));
  const windDeg = hasWindDir ? Number(data.windDirection) : 0;

  const locationLine = [data?.admin1, data?.country].filter(Boolean).join(", ");

  return (
    <motion.section
      className={`ow-hero mood-${weather}`}
      aria-label="Current weather overview"
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.42, ease: [0.2, 0.8, 0.2, 1] }}
    >
      <div className="ow-hero-atmos" aria-hidden="true" />

      <div className="ow-hero-topbar">
        <span className="ow-kicker">
          <span className="ow-kicker-dot" />
          ATMOSPHERIC COMMAND // LIVE SNAPSHOT
        </span>

        <div className="ow-hero-top-right">
          <span className="ow-tag measured">
            <span className="ow-live-dot" aria-hidden="true" />
            OPEN-METEO
          </span>
          {onRefresh && (
            <button
              type="button"
              className="ow-btn"
              onClick={onRefresh}
              disabled={refreshing}
            >
              <RefreshCw size={12} className={refreshing ? "spin-icon" : ""} />
              {refreshing ? "SYNCING" : "REFRESH"}
            </button>
          )}
        </div>
      </div>

      <div className="ow-hero-grid">
        {/* LEFT: Monumental Location + Temperature Readout */}
        <div className="ow-hero-left">
          <div className="ow-hero-location-row">
            <div>
              <h1 className="ow-hero-city">{data?.city || "Unknown Location"}</h1>
              <div className="ow-hero-region">
                {locationLine && (
                  <span>
                    <MapPin size={12} aria-hidden="true" />
                    {locationLine}
                  </span>
                )}
                {localStamp && <span>{localStamp}</span>}
                {data?.timezoneAbbreviation && (
                  <span>{data.timezoneAbbreviation}</span>
                )}
              </div>
            </div>
          </div>

          <div className="ow-hero-temp-band">
            <div className="ow-hero-temp" aria-label={`Temperature ${fmt(data?.temperature)} degrees Celsius`}>
              {fmt(data?.temperature)}
              <sup>°C</sup>
            </div>

            <div className="ow-hero-cond-block">
              <div className="ow-hero-condition">
                {data?.condition || "Atmospheric Scan"}
              </div>
              <p className="ow-hero-desc">{getConditionSummary(data)}</p>
            </div>
          </div>

          <div className="ow-hero-stats">
            <div className="ow-hero-stat">
              <span>
                <Thermometer size={11} aria-hidden="true" />
                FEELS LIKE
              </span>
              <strong>{fmt(data?.feelsLike)}°C</strong>
            </div>

            <div className="ow-hero-stat">
              <span>
                <ArrowUp size={11} aria-hidden="true" />
                <ArrowDown size={11} aria-hidden="true" />
                HIGH / LOW
              </span>
              <strong>
                {fmt(data?.high)}° / {fmt(data?.low)}°
              </strong>
            </div>

            <div className="ow-hero-stat">
              <span>
                <Sunrise size={11} aria-hidden="true" />
                SUNRISE
              </span>
              <strong>{data?.sunrise || "--:--"}</strong>
            </div>

            <div className="ow-hero-stat">
              <span>
                <Sunset size={11} aria-hidden="true" />
                SUNSET
              </span>
              <strong>{data?.sunset || "--:--"}</strong>
            </div>
          </div>
        </div>

        {/* RIGHT: Atmospheric Radar Visualizer + Live Wind Bearing */}
        <div className="ow-hero-right">
          <div className="ow-radar" aria-hidden="true">
            <div className="ow-radar-ring outer" />
            <div className="ow-radar-ring ticks" />
            <div className="ow-radar-ring mid" />
            <div className="ow-radar-ring inner" />
            <div className="ow-radar-cross h" />
            <div className="ow-radar-cross v" />
            <div className="ow-radar-sweep" />
            <div className="ow-radar-pulse" />

            <span className="ow-radar-cardinal n">N</span>
            <span className="ow-radar-cardinal e">E</span>
            <span className="ow-radar-cardinal s">S</span>
            <span className="ow-radar-cardinal w">W</span>

            {hasWindDir && (
              <div
                className="ow-radar-wind-pointer"
                style={{ transform: `rotate(${windDeg}deg)` }}
              >
                <span className="ow-radar-wind-tip" />
              </div>
            )}

            <motion.div
              className="ow-radar-core"
              animate={{ scale: [1, 1.035, 1] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            >
              <HeroIcon size={46} strokeWidth={1.35} />
            </motion.div>
          </div>

          <div className="ow-radar-caption">
            <span className="ow-tag sim">
              <Radio size={10} aria-hidden="true" />
              VISUAL SIMULATION
            </span>
            {hasWindDir && (
              <span>
                WIND BEARING <b>{data.windDirectionLabel} {windDeg}°</b>
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="ow-hero-footer">
        <span>
          COORDINATES: <strong>{data?.coordinates || "UNSPECIFIED"}</strong>
        </span>
        <span>
          PROFILE: <strong>{weather.toUpperCase()} · {data?.isDay === false ? "NIGHT" : "DAY"}</strong>
        </span>
        <span>
          {lastUpdated ? (
            <>
              SYNCED: <strong>{lastUpdated}</strong>
            </>
          ) : (
            <>
              MODEL: <strong>OPEN-METEO BEST_MATCH</strong>
            </>
          )}
        </span>
      </div>
    </motion.section>
  );
}

export default memo(WeatherHero);
