/**
 * NEXUS WEATHER — OMEGA X Frontend Weather Service
 * Connects the React UI to the centralized FastAPI backend API.
 * Preserves all existing data shapes used by the UI components.
 * Zero hardcoded weather demo values in production data paths.
 */

import { apiRequest } from "./apiClient";

export const QUICK_CITIES = [
  "New Delhi",
  "London",
  "Tokyo",
  "New York",
  "Dubai",
  "Paris",
  "Singapore",
  "Sydney",
];

export const DEFAULT_LOCATION = {
  id: "default-new-delhi",
  city: "New Delhi",
  country: "India",
  admin1: "National Capital Territory of Delhi",
  latitude: 28.62137,
  longitude: 77.2148,
  timezone: "Asia/Kolkata",
};

export class WeatherApiError extends Error {
  constructor(message, code = "UNKNOWN", status = null) {
    super(message);
    this.name = "WeatherApiError";
    this.code = code;
    this.status = status;
  }
}

export function isAbortError(error) {
  return error?.name === "AbortError" || error?.code === "ABORTED";
}

function wrapError(err) {
  if (err instanceof WeatherApiError) return err;
  return new WeatherApiError(
    err?.message || "Unable to complete weather request.",
    err?.code || "NETWORK",
    err?.status ?? null
  );
}

export function formatCoordinates(lat, lon) {
  const latNum = Number(lat);
  const lonNum = Number(lon);
  if (!Number.isFinite(latNum) || !Number.isFinite(lonNum)) return "";
  const latDir = latNum >= 0 ? "N" : "S";
  const lonDir = lonNum >= 0 ? "E" : "W";
  return `${Math.abs(latNum).toFixed(2)}° ${latDir} · ${Math.abs(lonNum).toFixed(2)}° ${lonDir}`;
}

export async function getBackendHealth({ signal } = {}) {
  return apiRequest("/api/health", { signal });
}

export async function searchLocations(query, { signal, count = 8, recordHistory = false } = {}) {
  const cleaned = String(query || "").trim();
  if (cleaned.length < 2) return [];
  try {
    const data = await apiRequest("/api/geocoding/search", {
      params: { q: cleaned, count, record_history: recordHistory ? "true" : undefined },
      signal,
      includeUserId: recordHistory,
    });
    const list = Array.isArray(data?.results) ? data.results : [];
    return list.map((item) => ({
      id: item.id,
      city: item.city,
      country: item.country || "",
      countryCode: item.country_code || "",
      admin1: item.admin1 || "",
      latitude: Number(item.latitude),
      longitude: Number(item.longitude),
      timezone: item.timezone || "auto",
    }));
  } catch (err) {
    throw wrapError(err);
  }
}

export async function reverseGeocodeLocation(latitude, longitude, { signal } = {}) {
  try {
    const data = await apiRequest("/api/geocoding/reverse", {
      params: { lat: latitude, lon: longitude },
      signal,
    });
    const loc = data?.location;
    return {
      id: loc?.id || `rev-${latitude},${longitude}`,
      city: loc?.city || "Current Location",
      country: loc?.country || "",
      countryCode: loc?.country_code || "",
      admin1: loc?.admin1 || "",
      latitude: Number(latitude),
      longitude: Number(longitude),
      timezone: loc?.timezone || "auto",
      provider: loc?.provider || "nominatim",
    };
  } catch (err) {
    throw wrapError(err);
  }
}

export async function fetchWeatherForLocation(location, { signal, refresh = false } = {}) {
  const lat = Number(location?.latitude);
  const lon = Number(location?.longitude);
  if (
    !Number.isFinite(lat) ||
    !Number.isFinite(lon) ||
    lat < -90 ||
    lat > 90 ||
    lon < -180 ||
    lon > 180
  ) {
    throw new WeatherApiError("Invalid location coordinates provided.", "INVALID_COORDS");
  }

  try {
    const commonParams = { lat, lon, refresh: refresh ? "true" : undefined };
    const [curRes, hourlyRes, dailyRes, aqiRes] = await Promise.all([
      apiRequest("/api/weather/current", { params: commonParams, signal }),
      apiRequest("/api/weather/hourly", { params: { ...commonParams, hours: 12 }, signal }),
      apiRequest("/api/weather/forecast", { params: { ...commonParams, days: 5 }, signal }),
      apiRequest("/api/air-quality", { params: commonParams, signal }).catch(() => null),
    ]);

    const c = curRes.current || {};
    const hourlySlots = (hourlyRes.hours || []).map((h) => ({
      time: h.time,
      rawTime: h.raw_time,
      temp: h.temperature,
      icon: h.icon,
      condition: h.condition,
      type: h.type,
      isDay: h.is_day,
      uvIndex: h.uv_index,
      rain: h.precipitation_probability,
    }));

    const forecastDays = (dailyRes.daily || []).map((d) => ({
      day: d.day,
      date: d.date,
      rawDate: d.raw_date,
      min: d.min_temp,
      max: d.max_temp,
      rainChance: d.precipitation_probability_max,
      icon: d.icon,
      condition: d.condition,
      type: d.type,
    }));

    const cacheMeta = curRes.cache || {
      status: "miss",
      is_live: true,
      is_stale: false,
      age_seconds: 0,
      ttl_seconds: 300,
    };

    return {
      city: location.city || "Unknown Location",
      country: location.country || "",
      admin1: location.admin1 || "",
      latitude: lat,
      longitude: lon,
      gridLatitude: curRes.grid_latitude ?? null,
      gridLongitude: curRes.grid_longitude ?? null,
      elevation: curRes.elevation_m ?? null,
      timezone: curRes.timezone || location.timezone || "UTC",
      timezoneAbbreviation: curRes.timezone_abbreviation || "",
      apiTimestamp: curRes.api_timestamp || null,
      coordinates: curRes.coordinates || formatCoordinates(lat, lon),
      temperature: c.temperature,
      temperatureRaw: c.temperature_raw,
      feelsLike: c.apparent_temperature,
      feelsLikeRaw: c.apparent_temperature_raw,
      condition: c.condition || "Unknown Conditions",
      weatherCode: c.weather_code,
      type: c.type || "cloudy",
      icon: c.icon || "cloud",
      isDay: Boolean(c.is_day),
      high: c.high,
      low: c.low,
      humidity: c.humidity,
      wind: c.wind_speed,
      windDirection: c.wind_direction,
      windDirectionLabel: c.wind_direction_label,
      windGusts: c.wind_gusts,
      cloudCover: c.cloud_cover,
      dewPoint: c.dew_point,
      pressure: c.pressure_msl,
      precipitation: c.precipitation,
      visibility: c.visibility_km,
      uvIndex: c.uv_index_max,
      currentUvIndex: c.uv_index_current,
      sunrise: c.sunrise,
      sunset: c.sunset,
      sunriseRaw: c.sunrise_raw,
      sunsetRaw: c.sunset_raw,
      hourly: hourlySlots,
      forecast: forecastDays,
      derived: curRes.derived || {},
      hourlyDerived: hourlyRes.derived || {},
      dailyDerived: dailyRes.derived || {},
      airQuality: aqiRes?.available
        ? {
            available: true,
            owmAqi: aqiRes.metrics?.owm_aqi ?? null,
            usAqi: aqiRes.metrics?.us_aqi ?? null,
            europeanAqi: aqiRes.metrics?.european_aqi ?? null,
            pm25: aqiRes.metrics?.pm2_5 ?? null,
            pm10: aqiRes.metrics?.pm10 ?? null,
            ozone: aqiRes.metrics?.ozone ?? null,
            no2: aqiRes.metrics?.nitrogen_dioxide ?? null,
            co: aqiRes.metrics?.carbon_monoxide ?? null,
            so2: aqiRes.metrics?.sulphur_dioxide ?? null,
            nh3: aqiRes.metrics?.ammonia ?? null,
            category: aqiRes.metrics?.category ?? null,
            units: aqiRes.units || {},
            cacheStatus: aqiRes.cache?.status || "miss",
          }
        : { available: false },
      forecastInterval: hourlyRes.interval || "3h",
      timezoneOffsetSeconds: curRes.timezone_offset_seconds ?? null,
      source: curRes.source || "OpenWeatherMap",
      model: curRes.model || "weather_2.5",
      cache: cacheMeta,
      isLive: Boolean(cacheMeta.is_live),
      isStale: Boolean(cacheMeta.is_stale),
      fetchedAt: new Date().toISOString(),
    };
  } catch (err) {
    throw wrapError(err);
  }
}

export async function resolveAndFetchWeather(
  cityQuery,
  { signal, refresh = false, recordHistory = false } = {}
) {
  const cleaned = String(cityQuery || "").trim();
  if (!cleaned) {
    throw new WeatherApiError("Please enter a city name.", "NOT_FOUND");
  }
  const results = await searchLocations(cleaned, { signal, count: 5, recordHistory });
  if (!results.length) {
    throw new WeatherApiError(
      `No matching location found for "${cleaned}". Try checking the spelling or searching another city.`,
      "NOT_FOUND"
    );
  }
  const bestMatch = results[0];
  const weather = await fetchWeatherForLocation(bestMatch, { signal, refresh });
  return { location: bestMatch, weather };
}

export async function listFavorites({ signal } = {}) {
  const data = await apiRequest("/api/favorites", { signal, includeUserId: true });
  return Array.isArray(data?.items) ? data.items : [];
}

export async function addFavorite(location, { signal } = {}) {
  return apiRequest("/api/favorites", {
    method: "POST",
    body: {
      city: location.city,
      country: location.country || "",
      admin1: location.admin1 || "",
      latitude: Number(location.latitude),
      longitude: Number(location.longitude),
      timezone: location.timezone || "auto",
    },
    signal,
    includeUserId: true,
  });
}

export async function deleteFavorite(favoriteId, { signal } = {}) {
  return apiRequest(`/api/favorites/${favoriteId}`, {
    method: "DELETE",
    signal,
    includeUserId: true,
  });
}

export async function getSearchHistory({ limit = 10, signal } = {}) {
  const data = await apiRequest("/api/history", {
    params: { limit },
    signal,
    includeUserId: true,
  });
  return Array.isArray(data?.items) ? data.items : [];
}

export async function clearSearchHistory({ signal } = {}) {
  return apiRequest("/api/history", {
    method: "DELETE",
    signal,
    includeUserId: true,
  });
}
