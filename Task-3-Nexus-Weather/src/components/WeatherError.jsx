import { motion } from "framer-motion";
import { CloudOff, RefreshCw, WifiOff, MapPin } from "lucide-react";

export default function WeatherError({
  type = "notFound",
  title,
  message,
  onRetry,
  onSelectCity,
  suggestedCities = [],
}) {
  const isNetworkError = type === "network";
  const Icon = isNetworkError ? WifiOff : CloudOff;

  return (
    <motion.section
      className="ox-error-panel"
      role="alert"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
    >
      <div className="ox-error-icon" aria-hidden="true">
        <Icon size={30} strokeWidth={1.6} />
      </div>

      <span className="ox-eyebrow">
        <span className="ox-eyebrow-dot" />
        {isNetworkError ? "CONNECTION ALERT" : "LOCATION ALERT"}
      </span>

      <h2>
        {title ||
          (isNetworkError ? "Connection Interrupted" : "City Not Found")}
      </h2>

      <p>
        {message ||
          (isNetworkError
            ? "Unable to reach the weather source. Check your connection and try again."
            : "We couldn't find a weather dataset for that location. Try another city from the available list below.")}
      </p>

      <div className="ox-error-actions">
        {onRetry && (
          <button
            type="button"
            className="ox-btn ox-btn-primary"
            onClick={onRetry}
          >
            <RefreshCw size={14} />
            RETRY
          </button>
        )}
      </div>

      {suggestedCities.length > 0 && onSelectCity && (
        <div className="ox-error-suggestions">
          {suggestedCities.map((city) => (
            <button
              key={city}
              type="button"
              className="ox-quick-chip"
              onClick={() => onSelectCity(city)}
            >
              <MapPin size={11} style={{ display: "inline", marginRight: 4 }} />
              {city}
            </button>
          ))}
        </div>
      )}
    </motion.section>
  );
}
