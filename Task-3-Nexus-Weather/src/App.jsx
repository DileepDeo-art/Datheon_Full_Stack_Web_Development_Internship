import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle } from "lucide-react";

import WeatherLoader from "./components/WeatherLoader";
import WeatherError from "./components/WeatherError";

import AtmosphericBackdrop from "./components/World/AtmosphericBackdrop";
import FloatingNav from "./components/World/FloatingNav";
import CommandSearchModal from "./components/World/CommandSearchModal";
import WorldHero from "./components/World/WorldHero";
import LiveConditions from "./components/World/LiveConditions";
import HourlyJourney from "./components/World/HourlyJourney";
import FiveDayLedger from "./components/World/FiveDayLedger";
import AtmosphericIntelligence from "./components/World/AtmosphericIntelligence";

import { getWeatherThemeKey } from "./data/weatherData";
import {
  DEFAULT_LOCATION,
  QUICK_CITIES,
  addFavorite,
  clearSearchHistory,
  deleteFavorite,
  fetchWeatherForLocation,
  getSearchHistory,
  isAbortError,
  listFavorites,
  resolveAndFetchWeather,
  reverseGeocodeLocation,
} from "./services/weatherService";

import "./styles/atlas.css";

function classifyErrorType(error) {
  if (!error) return "notFound";
  if (
    error.code === "NETWORK" ||
    error.code === "TIMEOUT" ||
    error.code === "RATE_LIMIT" ||
    error.code === "INVALID_DATA" ||
    error.code === "INVALID_API_KEY" ||
    error.code === "MISSING_API_KEY" ||
    error.code === "UPSTREAM_HTTP"
  ) {
    return "network";
  }
  return "notFound";
}

function getErrorTitle(error, queryLabel) {
  if (error?.code === "MISSING_API_KEY") return "Weather API Key Missing";
  if (error?.code === "INVALID_API_KEY") return "Weather API Unauthorized";
  if (error?.code === "RATE_LIMIT") return "API Quota / Rate Limit Reached";
  if (error?.code === "TIMEOUT") return "Request Timed Out";
  if (error?.code === "NETWORK") return "Backend Unreachable";
  if (error?.code === "INVALID_COORDS") return "Invalid Coordinates";
  if (error?.code === "INVALID_DATA") return "Incomplete Weather Response";
  if (queryLabel) return `"${queryLabel}" Not Found`;
  return "Weather Data Unavailable";
}

export default function App() {
  const [booting, setBooting] = useState(true);
  const [replayFullIntro, setReplayFullIntro] = useState(false);
  const [activeSection, setActiveSection] = useState("overview");
  const [searchOpen, setSearchOpen] = useState(false);
  const [locating, setLocating] = useState(false);

  const [currentLocation, setCurrentLocation] = useState(null);
  const [weather, setWeather] = useState(null);
  const [favorites, setFavorites] = useState([]);
  const [history, setHistory] = useState([]);
  const [apiStatus, setApiStatus] = useState("loading"); // "loading" | "live" | "error"
  const [fetching, setFetching] = useState(false);
  const [errorState, setErrorState] = useState(null);
  const [refreshWarning, setRefreshWarning] = useState("");
  const [lastUpdated, setLastUpdated] = useState("");

  const abortRef = useRef(null);
  const requestSeqRef = useRef(0);
  const lastTargetRef = useRef(DEFAULT_LOCATION);

  const weatherTheme = useMemo(() => getWeatherThemeKey(weather), [weather]);

  const loadWeather = useCallback(
    async (
      target,
      { preserveOnError = false, refresh = false, recordHistory = false } = {}
    ) => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      const seq = ++requestSeqRef.current;

      setFetching(true);
      setRefreshWarning("");
      if (!preserveOnError) setErrorState(null);

      const label =
        typeof target === "string" ? target : target?.city || target?.query || "";

      try {
        let resultLocation;
        let resultWeather;

        if (
          target &&
          typeof target === "object" &&
          Number.isFinite(Number(target.latitude)) &&
          Number.isFinite(Number(target.longitude))
        ) {
          resultLocation = target;
          resultWeather = await fetchWeatherForLocation(target, {
            signal: controller.signal,
            refresh,
          });
        } else {
          const queryText = typeof target === "string" ? target : target?.query || "";
          const resolved = await resolveAndFetchWeather(queryText, {
            signal: controller.signal,
            refresh,
            recordHistory,
          });
          resultLocation = resolved.location;
          resultWeather = resolved.weather;
        }

        if (controller.signal.aborted || seq !== requestSeqRef.current) return;

        lastTargetRef.current = resultLocation;
        setCurrentLocation(resultLocation);
        setWeather(resultWeather);
        setApiStatus("live");
        setErrorState(null);
        setRefreshWarning("");
        setLastUpdated(new Date().toLocaleTimeString("en-GB", { hour12: false }));

        if (recordHistory) {
          getSearchHistory({ limit: 10 })
            .then((items) => setHistory(items))
            .catch(() => {});
        }
      } catch (err) {
        if (isAbortError(err) || controller.signal.aborted || seq !== requestSeqRef.current) return;

        if (preserveOnError) {
          setRefreshWarning(`Refresh failed: ${err.message} Showing last synced data.`);
          return;
        }

        setApiStatus("error");
        setErrorState({
          type: classifyErrorType(err),
          title: getErrorTitle(err, label),
          message: err.message || "Unable to load weather information.",
        });
      } finally {
        if (seq === requestSeqRef.current) setFetching(false);
      }
    },
    []
  );

  // Initial backend load: New Delhi default + hydrate saved favorites & history
  useEffect(() => {
    const controller = new AbortController();
    abortRef.current = controller;
    const seq = ++requestSeqRef.current;

    fetchWeatherForLocation(DEFAULT_LOCATION, { signal: controller.signal })
      .then((liveWeather) => {
        if (controller.signal.aborted || seq !== requestSeqRef.current) return;
        lastTargetRef.current = DEFAULT_LOCATION;
        setCurrentLocation(DEFAULT_LOCATION);
        setWeather(liveWeather);
        setApiStatus("live");
        setErrorState(null);
        setRefreshWarning("");
        setLastUpdated(new Date().toLocaleTimeString("en-GB", { hour12: false }));
      })
      .catch((err) => {
        if (isAbortError(err) || controller.signal.aborted || seq !== requestSeqRef.current) return;
        setApiStatus("error");
        setErrorState({
          type: classifyErrorType(err),
          title: getErrorTitle(err, DEFAULT_LOCATION.city),
          message: err.message || "Unable to load weather information.",
        });
      });

    Promise.all([
      listFavorites({ signal: controller.signal }).catch(() => null),
      getSearchHistory({ limit: 10, signal: controller.signal }).catch(() => null),
    ]).then(([favs, hist]) => {
      if (controller.signal.aborted) return;
      if (favs !== null) setFavorites(favs);
      if (hist !== null) setHistory(hist);
    });

    return () => controller.abort();
  }, []);

  // Global Cmd+K / Ctrl+K opens floating command search
  useEffect(() => {
    if (booting) return undefined;
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [booting]);

  // Scroll-spy highlights active floating navigation pill
  useEffect(() => {
    if (booting || !weather || typeof IntersectionObserver === "undefined") return undefined;
    const ids = ["overview", "conditions", "forecast", "intelligence"];
    const els = ids.map((id) => document.getElementById(id)).filter(Boolean);
    if (!els.length) return undefined;

    const obs = new IntersectionObserver(
      (entries) => {
        const top = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (top?.target?.id) setActiveSection(top.target.id);
      },
      { rootMargin: "-25% 0px -55% 0px", threshold: [0.1, 0.35, 0.6] }
    );

    els.forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, [booting, weather]);

  const handleBootComplete = useCallback(() => {
    setBooting(false);
    setReplayFullIntro(false);
  }, []);

  const handleReplayIntro = useCallback(() => {
    setReplayFullIntro(true);
    setBooting(true);
  }, []);

  const handleSearch = useCallback(
    (selection) => {
      if (!selection) return;
      if (typeof selection === "string") {
        const cleaned = selection.trim();
        if (cleaned) loadWeather(cleaned, { recordHistory: true });
        return;
      }
      if (selection.query !== undefined) {
        const cleaned = String(selection.query).trim();
        if (cleaned) loadWeather(cleaned, { recordHistory: true });
        return;
      }
      loadWeather(selection, { recordHistory: false });
    },
    [loadWeather]
  );

  const handleUseCurrentLocation = useCallback(() => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setRefreshWarning("Geolocation unavailable in this browser. Showing New Delhi fallback.");
      loadWeather(DEFAULT_LOCATION, { preserveOnError: Boolean(weather) });
      return;
    }

    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const lat = pos.coords.latitude;
          const lon = pos.coords.longitude;
          const resolved = await reverseGeocodeLocation(lat, lon);
          await loadWeather(resolved, { preserveOnError: Boolean(weather) });
        } catch {
          loadWeather(DEFAULT_LOCATION, { preserveOnError: Boolean(weather) });
        } finally {
          setLocating(false);
        }
      },
      () => {
        setLocating(false);
        setRefreshWarning("Location permission denied. Using New Delhi fallback.");
        loadWeather(DEFAULT_LOCATION, { preserveOnError: Boolean(weather) });
      },
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 300000 }
    );
  }, [loadWeather, weather]);

  const activeFavorite = useMemo(() => {
    if (!weather) return null;
    const latKey = Number(weather.latitude).toFixed(2);
    const lonKey = Number(weather.longitude).toFixed(2);
    return (
      favorites.find(
        (f) => Number(f.latitude).toFixed(2) === latKey && Number(f.longitude).toFixed(2) === lonKey
      ) || null
    );
  }, [favorites, weather]);

  const handleToggleFavorite = useCallback(async () => {
    if (!weather) return;
    try {
      if (activeFavorite) {
        await deleteFavorite(activeFavorite.id);
        setFavorites((prev) => prev.filter((f) => f.id !== activeFavorite.id));
      } else {
        const created = await addFavorite({
          city: weather.city,
          country: weather.country,
          admin1: weather.admin1,
          latitude: weather.latitude,
          longitude: weather.longitude,
          timezone: weather.timezone,
        });
        setFavorites((prev) => [created, ...prev.filter((f) => f.id !== created.id)]);
      }
    } catch {
      setRefreshWarning("Unable to update saved favorites on the backend.");
    }
  }, [activeFavorite, weather]);

  const handleClearHistory = useCallback(async () => {
    try {
      await clearSearchHistory();
      setHistory([]);
    } catch {
      // Ignore transient error
    }
  }, []);

  const handleRefresh = useCallback(() => {
    const target = currentLocation || lastTargetRef.current || DEFAULT_LOCATION;
    loadWeather(target, { preserveOnError: Boolean(weather), refresh: true });
  }, [currentLocation, loadWeather, weather]);

  const handleRetry = useCallback(() => {
    const target = currentLocation || lastTargetRef.current || DEFAULT_LOCATION;
    loadWeather(target, { refresh: true });
  }, [currentLocation, loadWeather]);

  const cacheStatusLabel = weather?.isStale
    ? "STALE CACHE"
    : weather?.cache?.status === "hit"
      ? `CACHED (${Math.round(weather.cache.age_seconds || 0)}s)`
      : "LIVE";

  return (
    <div className={`at-root mood-${weatherTheme}`}>
      {/* Full-bleed Photorealistic Atmospheric World */}
      <AtmosphericBackdrop weather={weatherTheme} paused={booting} />

      {/* Finished AAA Cinematic Intro — STRICTLY UNTOUCHED */}
      <AnimatePresence>
        {booting && (
          <WeatherLoader
            weather={weatherTheme}
            isDemoMode={false}
            apiStatus={apiStatus}
            forceFull={replayFullIntro}
            onComplete={handleBootComplete}
          />
        )}
      </AnimatePresence>

      {/* Floating Capsule Navigation + Mobile Dock */}
      <FloatingNav
        timezone={weather?.timezone || currentLocation?.timezone || ""}
        activeSection={activeSection}
        onNavigate={setActiveSection}
        onOpenSearch={() => setSearchOpen(true)}
        onRefresh={handleRefresh}
        refreshing={fetching}
        apiStatus={apiStatus}
      />

      {/* Global Command Search Palette */}
      <CommandSearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        onSelect={handleSearch}
        onUseCurrentLocation={handleUseCurrentLocation}
        locating={locating}
        quickCities={QUICK_CITIES}
        favorites={favorites}
        history={history}
        onClearHistory={handleClearHistory}
        activeCity={weather?.city || ""}
        loading={fetching}
      />

      {/* Non-destructive refresh / geolocation notice */}
      {refreshWarning && (
        <div role="status" className="at-warning">
          <AlertTriangle size={14} aria-hidden="true" />
          <span>{refreshWarning}</span>
        </div>
      )}

      {/* Editorial Full-Viewport Experience */}
      <main className="at-content">
        <AnimatePresence mode="wait">
          {errorState ? (
            <motion.div
              key="error"
              className="at-error-wrap"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.28 }}
            >
              <WeatherError
                type={errorState.type}
                title={errorState.title}
                message={errorState.message}
                onRetry={handleRetry}
                onSelectCity={handleSearch}
                suggestedCities={QUICK_CITIES.slice(0, 6)}
              />
            </motion.div>
          ) : !weather ? (
            <motion.div
              key="skeleton"
              className="at-skeleton-hero"
              aria-label="Loading live atmospheric telemetry"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <div className="at-skel" style={{ width: 220, height: 14 }} />
              <div className="at-skel" style={{ width: 320, height: 52 }} />
              <div className="at-skel" style={{ width: 260, height: 132 }} />
              <div className="at-skel" style={{ width: "min(560px, 90%)", height: 24 }} />
            </motion.div>
          ) : (
            <motion.div
              key={`${weather.city}-${weather.latitude}-${weather.longitude}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.45, ease: "easeOut" }}
            >
              <WorldHero
                data={weather}
                quickCities={QUICK_CITIES}
                onSelectCity={handleSearch}
                isFavorite={Boolean(activeFavorite)}
                onToggleFavorite={handleToggleFavorite}
              />

              <div className="at-below-fold">
                <LiveConditions data={weather} />
                <HourlyJourney data={weather} />
                <FiveDayLedger data={weather} />
                <AtmosphericIntelligence data={weather} />

                <footer className="at-footer">
                  <span className="at-footer-brand">NEXUS WEATHER // OMEGA X</span>
                  <span>
                    {cacheStatusLabel} · OPENWEATHERMAP{lastUpdated ? ` · SYNCED ${lastUpdated}` : ""}
                  </span>
                  <div className="at-footer-actions">
                    <button
                      type="button"
                      className="at-pill-btn"
                      onClick={handleReplayIntro}
                    >
                      REPLAY INTRO
                    </button>
                  </div>
                </footer>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
