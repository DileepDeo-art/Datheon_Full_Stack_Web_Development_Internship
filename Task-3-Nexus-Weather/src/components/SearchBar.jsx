import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Search, MapPin, X, Loader2 } from "lucide-react";

import { isAbortError, searchLocations } from "../services/weatherService";

const DEBOUNCE_MS = 300;

export default function SearchBar({ onSearch, loading = false }) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState("");
  const [highlightedIndex, setHighlightedIndex] = useState(0);

  const inputRef = useRef(null);
  const abortRef = useRef(null);
  const requestSeqRef = useRef(0);

  useEffect(() => {
    const cleaned = query.trim();

    if (cleaned.length < 2) {
      abortRef.current?.abort();
      return undefined;
    }

    const seq = ++requestSeqRef.current;
    const timer = setTimeout(async () => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      setSearching(true);
      setSearchError("");

      try {
        const items = await searchLocations(cleaned, {
          signal: controller.signal,
          count: 8,
        });
        if (seq !== requestSeqRef.current) return;
        setResults(items);
        setHighlightedIndex(0);
      } catch (err) {
        if (isAbortError(err) || seq !== requestSeqRef.current) return;
        setResults([]);
        setSearchError(err.message || "Unable to search locations right now.");
      } finally {
        if (seq === requestSeqRef.current) {
          setSearching(false);
        }
      }
    }, DEBOUNCE_MS);

    return () => {
      clearTimeout(timer);
    };
  }, [query]);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const handleSelectLocation = (location) => {
    const displayName = location.city || "";
    setQuery(displayName);
    setOpen(false);
    setHighlightedIndex(0);
    setSearchError("");
    onSearch?.(location);
  };

  const handleSubmitRawQuery = () => {
    const cleaned = query.trim();
    if (!cleaned) return;
    setOpen(false);
    setHighlightedIndex(0);
    onSearch?.({ query: cleaned });
  };

  const handleKeyDown = (event) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setOpen(true);
      if (results.length > 0) {
        setHighlightedIndex((prev) => (prev + 1) % results.length);
      }
      return;
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();
      setOpen(true);
      if (results.length > 0) {
        setHighlightedIndex((prev) => (prev - 1 + results.length) % results.length);
      }
      return;
    }

    if (event.key === "Enter") {
      event.preventDefault();
      if (open && results[highlightedIndex]) {
        handleSelectLocation(results[highlightedIndex]);
      } else {
        handleSubmitRawQuery();
      }
      return;
    }

    if (event.key === "Escape") {
      setOpen(false);
      inputRef.current?.blur();
    }
  };

  const showBusy = loading || searching;
  const shouldShowDropdown = open && query.trim().length >= 2;

  return (
    <div
      className="ox-search-wrapper"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) {
          setOpen(false);
        }
      }}
    >
      <div className="ox-search-box">
        {showBusy ? (
          <Loader2
            size={18}
            className="ox-search-icon spin-icon"
            aria-hidden="true"
          />
        ) : (
          <Search size={18} className="ox-search-icon" aria-hidden="true" />
        )}

        <input
          ref={inputRef}
          type="text"
          value={query}
          placeholder="Search any city worldwide..."
          aria-label="Search city"
          aria-expanded={shouldShowDropdown}
          aria-autocomplete="list"
          onChange={(e) => {
            const val = e.target.value;
            setQuery(val);
            if (val.trim().length < 2) {
              abortRef.current?.abort();
              setResults([]);
              setSearching(false);
              setSearchError("");
              setHighlightedIndex(0);
            }
            setOpen(true);
          }}
          onFocus={() => {
            if (query.trim().length >= 2) setOpen(true);
          }}
          onKeyDown={handleKeyDown}
        />

        {query && (
          <button
            type="button"
            className="ox-search-clear"
            aria-label="Clear search"
            onClick={() => {
              abortRef.current?.abort();
              setQuery("");
              setResults([]);
              setSearchError("");
              setOpen(false);
              inputRef.current?.focus();
            }}
          >
            <X size={14} />
          </button>
        )}

        <span className="ox-search-kbd" aria-hidden="true">
          ENTER ↵
        </span>
      </div>

      <AnimatePresence>
        {shouldShowDropdown && (
          <motion.div
            className="ox-search-dropdown"
            role="listbox"
            aria-label="Global city suggestions"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
            transition={{ duration: 0.18 }}
          >
            {searching ? (
              <div className="ox-search-empty">
                Searching global locations...
              </div>
            ) : searchError ? (
              <div className="ox-search-empty" style={{ color: "var(--signal-alert)" }}>
                {searchError}
              </div>
            ) : results.length > 0 ? (
              results.map((item, idx) => {
                const subLabel = [item.admin1, item.country]
                  .filter(Boolean)
                  .join(", ");
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="option"
                    aria-selected={idx === highlightedIndex}
                    className={`ox-search-option${
                      idx === highlightedIndex ? " highlighted" : ""
                    }`}
                    onMouseEnter={() => setHighlightedIndex(idx)}
                    onClick={() => handleSelectLocation(item)}
                  >
                    <MapPin size={16} aria-hidden="true" />
                    <span className="ox-search-option-text">
                      <strong>{item.city}</strong>
                      <small>{subLabel || item.timezone}</small>
                    </span>
                    <span className="ox-search-coords">
                      {item.latitude.toFixed(1)}°, {item.longitude.toFixed(1)}°
                    </span>
                    {item.countryCode && (
                      <span className="ox-search-badge">
                        {item.countryCode.toUpperCase()}
                      </span>
                    )}
                  </button>
                );
              })
            ) : (
              <div className="ox-search-empty">
                No matching locations found for &ldquo;{query.trim()}&rdquo;.
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
