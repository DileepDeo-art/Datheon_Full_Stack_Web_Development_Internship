import { memo, useEffect, useState } from "react";
import { motion } from "framer-motion";
import { RefreshCw, Search } from "lucide-react";

const LINKS = [
  { id: "overview", label: "Overview", href: "#overview" },
  { id: "conditions", label: "Conditions", href: "#conditions" },
  { id: "forecast", label: "Forecast", href: "#forecast" },
  { id: "intelligence", label: "Intelligence", href: "#intelligence" },
];

function formatClock(timezone) {
  try {
    const opts = { hour: "2-digit", minute: "2-digit", hour12: false };
    if (timezone && timezone !== "auto") opts.timeZone = timezone;
    return new Intl.DateTimeFormat("en-GB", opts).format(new Date());
  } catch {
    return new Date().toLocaleTimeString("en-GB", { hour12: false }).slice(0, 5);
  }
}

function FloatingNav({
  timezone = "",
  activeSection = "overview",
  onNavigate,
  onOpenSearch,
  onRefresh,
  refreshing = false,
  apiStatus = "loading",
}) {
  const [clock, setClock] = useState(() => formatClock(timezone));

  useEffect(() => {
    const update = () => setClock(formatClock(timezone));
    update();
    const id = setInterval(update, 15000);
    return () => clearInterval(id);
  }, [timezone]);

  const dotClass =
    apiStatus === "live"
      ? "at-live-dot"
      : apiStatus === "error"
        ? "at-live-dot err"
        : "at-live-dot warn";

  return (
    <>
      <div className="at-nav-wrap">
        <motion.header
          className="at-nav"
          initial={{ y: -22, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        >
          <a
            href="#overview"
            className="at-brand"
            onClick={() => onNavigate?.("overview")}
          >
            <span className="at-brand-dot" aria-hidden="true" />
            <span className="at-brand-name">NEXUS</span>
            <span className="at-brand-edition">OMEGA X</span>
          </a>

          <nav className="at-nav-pills" aria-label="Primary navigation">
            {LINKS.map((item) => {
              const active = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={item.href}
                  className={`at-nav-link${active ? " active" : ""}`}
                  onClick={() => onNavigate?.(item.id)}
                >
                  {active && (
                    <motion.span
                      layoutId="at-nav-pill"
                      className="at-nav-pill-bg"
                      transition={{ type: "spring", stiffness: 360, damping: 30 }}
                    />
                  )}
                  {item.label}
                </a>
              );
            })}
          </nav>

          <div className="at-nav-actions">
            <div className="at-live-chip" title="OpenWeatherMap live status & local time">
              <span className={dotClass} aria-hidden="true" />
              <span className="at-clock-txt">{clock}</span>
            </div>

            <button
              type="button"
              className="at-search-trigger"
              onClick={onOpenSearch}
              aria-label="Search cities"
            >
              <Search size={14} aria-hidden="true" />
              <span>Search</span>
              <kbd>⌘K</kbd>
            </button>

            <button
              type="button"
              className="at-icon-btn"
              onClick={onRefresh}
              disabled={refreshing}
              aria-label="Refresh live weather"
              title="Refresh live weather"
            >
              <RefreshCw size={15} className={refreshing ? "spin-icon" : ""} />
            </button>
          </div>
        </motion.header>
      </div>

      {/* Sleek floating bottom dock on mobile */}
      <nav className="at-mobile-dock" aria-label="Mobile navigation">
        {LINKS.map((item) => (
          <a
            key={item.id}
            href={item.href}
            className={`at-dock-link${activeSection === item.id ? " active" : ""}`}
            onClick={() => onNavigate?.(item.id)}
          >
            {item.label}
          </a>
        ))}
      </nav>
    </>
  );
}

export default memo(FloatingNav);
