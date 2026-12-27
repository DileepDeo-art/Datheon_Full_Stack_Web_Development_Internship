import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { LocateFixed, Star, Trash2, X } from "lucide-react";
import SearchBar from "../SearchBar";

export default function CommandSearchModal({
  open,
  onClose,
  onSelect,
  onUseCurrentLocation,
  locating = false,
  quickCities = [],
  favorites = [],
  history = [],
  onClearHistory,
  activeCity = "",
  loading = false,
}) {
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const handleChoose = (selection) => {
    onSelect?.(selection);
    onClose?.();
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="at-cmd-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Search any location worldwide"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose?.();
          }}
        >
          <motion.div
            className="at-cmd-dialog"
            initial={{ opacity: 0, y: -16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.98 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="at-cmd-top">
              <span>GLOBAL LOCATION SEARCH // BACKEND API</span>
              <button
                type="button"
                className="at-cmd-close"
                onClick={onClose}
                aria-label="Close search"
              >
                <X size={14} />
              </button>
            </div>

            <SearchBar onSearch={handleChoose} loading={loading} />

            {onUseCurrentLocation && (
              <button
                type="button"
                className="at-cmd-city"
                disabled={locating}
                onClick={() => {
                  onUseCurrentLocation();
                  onClose?.();
                }}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 8,
                  alignSelf: "flex-start",
                }}
              >
                <LocateFixed size={13} aria-hidden="true" />
                {locating ? "Detecting location..." : "Use My Current Location"}
              </button>
            )}

            {favorites.length > 0 && (
              <div>
                <div className="at-cmd-quick-label">
                  <Star size={10} style={{ display: "inline", marginRight: 5, verticalAlign: -1 }} />
                  SAVED FAVORITES
                </div>
                <div className="at-cmd-quick-grid">
                  {favorites.map((fav) => (
                    <button
                      key={fav.id}
                      type="button"
                      className={`at-cmd-city${
                        activeCity.toLowerCase() === fav.city.toLowerCase() ? " active" : ""
                      }`}
                      onClick={() => handleChoose(fav)}
                    >
                      {fav.city}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {history.length > 0 && (
              <div>
                <div
                  className="at-cmd-quick-label"
                  style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}
                >
                  <span>RECENT SEARCHES</span>
                  {onClearHistory && (
                    <button
                      type="button"
                      onClick={onClearHistory}
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 4,
                        border: 0,
                        background: "transparent",
                        color: "var(--at-ink-3)",
                        fontSize: 9.5,
                        letterSpacing: "0.1em",
                      }}
                    >
                      <Trash2 size={10} /> CLEAR
                    </button>
                  )}
                </div>
                <div className="at-cmd-quick-grid">
                  {history.slice(0, 6).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      className="at-cmd-city"
                      onClick={() =>
                        handleChoose(
                          item.latitude !== null && item.longitude !== null
                            ? {
                                city: item.city || item.query,
                                country: item.country || "",
                                latitude: item.latitude,
                                longitude: item.longitude,
                                timezone: "auto",
                              }
                            : item.query
                        )
                      }
                    >
                      {item.city || item.query}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div>
              <div className="at-cmd-quick-label">FEATURED DESTINATIONS</div>
              <div className="at-cmd-quick-grid">
                {quickCities.map((city) => (
                  <button
                    key={city}
                    type="button"
                    className={`at-cmd-city${
                      activeCity.toLowerCase() === city.toLowerCase() ? " active" : ""
                    }`}
                    onClick={() => handleChoose(city)}
                  >
                    {city}
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
