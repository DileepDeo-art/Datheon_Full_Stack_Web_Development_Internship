import { memo, useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Activity,
  Clock,
  CloudSun,
  Compass,
  LayoutDashboard,
  Menu,
  RefreshCw,
  X,
} from "lucide-react";

const NAV_ITEMS = [
  { id: "overview", label: "OVERVIEW", href: "#overview", icon: LayoutDashboard },
  { id: "current", label: "METRICS", href: "#current", icon: Compass },
  { id: "forecast", label: "FORECAST", href: "#forecast", icon: CloudSun },
  { id: "intelligence", label: "INTELLIGENCE", href: "#intelligence", icon: Activity },
];

function formatCityClock(timezone) {
  try {
    const options = {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    };
    if (timezone && timezone !== "auto") {
      options.timeZone = timezone;
    }
    return new Intl.DateTimeFormat("en-GB", options).format(new Date());
  } catch {
    return new Date().toLocaleTimeString("en-GB", { hour12: false });
  }
}

function Navbar({
  city = "—",
  timezone = "",
  activeSection = "overview",
  onNavigate,
  onRefresh,
  refreshing = false,
  apiStatus = "loading",
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [clock, setClock] = useState(() => formatCityClock(timezone));

  useEffect(() => {
    const update = () => setClock(formatCityClock(timezone));
    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, [timezone]);

  const handleLinkClick = (item) => {
    setMenuOpen(false);
    onNavigate?.(item.id);
  };

  const statusLabel =
    apiStatus === "live"
      ? "LIVE · OPEN-METEO"
      : apiStatus === "error"
        ? "SIGNAL LOST"
        : "CONNECTING";

  const dotClass =
    apiStatus === "live"
      ? "ow-live-dot"
      : apiStatus === "error"
        ? "ow-live-dot err"
        : "ow-live-dot warn";

  return (
    <motion.header
      className="ow-nav"
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.45, ease: [0.2, 0.8, 0.2, 1] }}
    >
      <a
        href="#overview"
        className="ow-brand"
        onClick={() => handleLinkClick(NAV_ITEMS[0])}
      >
        <div className="ow-brand-mark" aria-hidden="true">
          <svg viewBox="0 0 36 22" width="24" height="15" fill="none">
            <path
              d="M2 19 L11 3 L18 15 L25 3 L34 19"
              stroke="url(#owBrandGrad)"
              strokeWidth="2.4"
              strokeLinecap="square"
            />
            <circle cx="18" cy="7" r="2" fill="#7beaff" />
            <defs>
              <linearGradient id="owBrandGrad" x1="2" y1="3" x2="34" y2="19" gradientUnits="userSpaceOnUse">
                <stop stopColor="#89a8c4" />
                <stop offset="0.5" stopColor="#effbff" />
                <stop offset="1" stopColor="#54e2ff" />
              </linearGradient>
            </defs>
          </svg>
        </div>

        <div className="ow-brand-text">
          <div className="ow-brand-title">
            NEXUS<span>WEATHER</span>
            <span className="ow-brand-omega">OMEGA X</span>
          </div>
          <div className="ow-brand-sub">ATMOSPHERIC COMMAND</div>
        </div>
      </a>

      <nav
        className={`ow-nav-links${menuOpen ? " open" : ""}`}
        aria-label="Primary navigation"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeSection === item.id;
          return (
            <a
              key={item.id}
              href={item.href}
              className={`ow-nav-link${isActive ? " active" : ""}`}
              onClick={() => handleLinkClick(item)}
            >
              <Icon size={13} aria-hidden="true" />
              <span>{item.label}</span>
              {isActive && (
                <motion.span
                  layoutId="ow-nav-indicator"
                  className="ow-nav-indicator"
                  transition={{ type: "spring", stiffness: 380, damping: 32 }}
                />
              )}
            </a>
          );
        })}
      </nav>

      <div className="ow-nav-right">
        <div className="ow-nav-clock" title={`Local time in ${city}`}>
          <Clock size={12} aria-hidden="true" />
          <span>{clock}</span>
        </div>

        <div className="ow-nav-status" title="Weather data source status">
          <span className={dotClass} aria-hidden="true" />
          <span>{statusLabel}</span>
        </div>

        <button
          type="button"
          className="ow-nav-iconbtn"
          onClick={onRefresh}
          disabled={refreshing}
          aria-label="Refresh weather data"
          title="Refresh weather data"
        >
          <RefreshCw size={14} className={refreshing ? "spin-icon" : ""} />
        </button>

        <button
          type="button"
          className="ow-nav-iconbtn ow-nav-toggle"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-label="Toggle navigation menu"
          aria-expanded={menuOpen}
        >
          {menuOpen ? <X size={17} /> : <Menu size={17} />}
        </button>
      </div>
    </motion.header>
  );
}

export default memo(Navbar);
