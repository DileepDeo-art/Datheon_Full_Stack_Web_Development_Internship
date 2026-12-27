import { memo, useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ArrowDown, MapPin, Star } from "lucide-react";

function fmt(val) {
  if (val === null || val === undefined || val === "") return "--";
  const n = Number(val);
  return Number.isFinite(n) ? n : "--";
}

function formatLocalStamp(timezone) {
  try {
    const opts = {
      weekday: "long",
      day: "numeric",
      month: "long",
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

function describeConditions(data) {
  const cond = data?.condition || "Live weather";
  const t = Number(data?.temperature);
  const fl = Number(data?.feelsLike);
  const wind = Number(data?.wind);
  const parts = [];

  if (Number.isFinite(t) && Number.isFinite(fl)) {
    const d = Math.round(fl - t);
    if (Math.abs(d) >= 2) {
      parts.push(d > 0 ? `Feels ${d}° warmer than ambient air` : `Feels ${Math.abs(d)}° cooler with wind chill`);
    } else {
      parts.push("Feels close to actual air temperature");
    }
  }
  if (Number.isFinite(wind)) {
    if (wind >= 28) parts.push(`Brisk ${wind} km/h winds`);
    else if (wind >= 12) parts.push(`Steady ${wind} km/h breeze`);
    else parts.push("Calm surface air");
  }

  return `${cond}. ${parts.length ? `${parts.join(" · ")}.` : ""}`.trim();
}

function WorldHero({
  data,
  quickCities = [],
  onSelectCity,
  isFavorite = false,
  onToggleFavorite,
}) {
  const [stamp, setStamp] = useState(() => formatLocalStamp(data?.timezone));

  useEffect(() => {
    const tick = () => setStamp(formatLocalStamp(data?.timezone));
    tick();
    const id = setInterval(tick, 30000);
    return () => clearInterval(id);
  }, [data?.timezone]);

  const regionText = [data?.admin1, data?.country].filter(Boolean).join(", ");

  return (
    <section className="at-hero" id="overview" aria-label="Current weather overview">
      <div className="at-hero-main">
        <motion.div
          className="at-hero-place-row"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        >
          <span>
            <MapPin size={12} aria-hidden="true" />
            {regionText || "LIVE ATMOSPHERE"}
          </span>
          {stamp && (
            <>
              <span className="at-hero-sep">·</span>
              <span>{stamp}</span>
            </>
          )}
          {data?.timezoneAbbreviation && (
            <>
              <span className="at-hero-sep">·</span>
              <span>{data.timezoneAbbreviation}</span>
            </>
          )}
        </motion.div>

        <motion.h1
          className="at-hero-city"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.06, duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          style={{ display: "inline-flex", alignItems: "center", gap: 14, flexWrap: "wrap" }}
        >
          <span>{data?.city || "Unknown"}</span>
          {onToggleFavorite && (
            <button
              type="button"
              onClick={onToggleFavorite}
              aria-label={isFavorite ? "Remove from saved cities" : "Save city to favorites"}
              title={isFavorite ? "Remove from saved cities" : "Save city to favorites"}
              style={{
                width: 38,
                height: 38,
                borderRadius: "999px",
                border: "1px solid rgba(255,255,255,0.18)",
                background: isFavorite ? "rgba(252,211,141,0.16)" : "rgba(255,255,255,0.06)",
                color: isFavorite ? "#fcd38d" : "rgba(226,236,248,0.72)",
                display: "grid",
                placeItems: "center",
                flexShrink: 0,
              }}
            >
              <Star size={16} fill={isFavorite ? "#fcd38d" : "none"} />
            </button>
          )}
        </motion.h1>

        <div className="at-hero-temp-row">
          <motion.div
            className="at-hero-temp"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.12, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            aria-label={`${fmt(data?.temperature)} degrees Celsius`}
          >
            {fmt(data?.temperature)}
            <sup>°</sup>
          </motion.div>

          <motion.div
            className="at-hero-narrative"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="at-hero-condition">{data?.condition || "--"}</div>
            <p className="at-hero-desc">{describeConditions(data)}</p>
          </motion.div>
        </div>

        <motion.div
          className="at-hero-meta-line"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.28, duration: 0.55 }}
        >
          <div className="at-hero-meta-item">
            <span>Feels Like</span>
            <strong>{fmt(data?.feelsLike)}°C</strong>
          </div>
          <div className="at-hero-meta-item">
            <span>High / Low</span>
            <strong>
              {fmt(data?.high)}° / {fmt(data?.low)}°
            </strong>
          </div>
          <div className="at-hero-meta-item">
            <span>Wind</span>
            <strong>
              {fmt(data?.wind)} km/h{data?.windDirectionLabel ? ` ${data.windDirectionLabel}` : ""}
            </strong>
          </div>
          <div className="at-hero-meta-item">
            <span>Humidity</span>
            <strong>{fmt(data?.humidity)}%</strong>
          </div>
        </motion.div>
      </div>

      {/* Bottom destination selector + subtle scroll cue */}
      <div className="at-hero-bottom">
        <div className="at-city-ribbon" aria-label="Quick city switcher">
          {quickCities.map((city) => (
            <button
              key={city}
              type="button"
              className={`at-city-link${
                data?.city?.toLowerCase() === city.toLowerCase() ? " active" : ""
              }`}
              onClick={() => onSelectCity?.(city)}
            >
              {city}
            </button>
          ))}
        </div>

        <a href="#conditions" className="at-scroll-cue">
          <span>EXPLORE ATMOSPHERE</span>
          <ArrowDown size={13} aria-hidden="true" />
        </a>
      </div>
    </section>
  );
}

export default memo(WorldHero);
