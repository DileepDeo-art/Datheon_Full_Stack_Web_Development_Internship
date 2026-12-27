/* Demo dataset — clearly separated from live API data.
 * Existing keys ("New Delhi", "London", "Tokyo") and fields are preserved
 * for full backwards compatibility.
 */

export const weatherData = {
  "New Delhi": {
    city: "New Delhi",
    country: "India",
    coordinates: "28.61° N · 77.21° E",
    temperature: 24,
    feelsLike: 26,
    condition: "Partly Cloudy",
    high: 28,
    low: 18,
    humidity: 48,
    wind: 12,
    pressure: 1013,
    visibility: 10,
    uvIndex: 5,
    sunrise: "06:58 AM",
    sunset: "05:28 PM",
    type: "sunny",
    hourly: [
      { time: "Now", temp: 24, icon: "cloud-sun", condition: "Partly Cloudy", rain: 10 },
      { time: "01 PM", temp: 26, icon: "sun", condition: "Sunny", rain: 5 },
      { time: "02 PM", temp: 27, icon: "sun", condition: "Clear", rain: 0 },
      { time: "03 PM", temp: 26, icon: "cloud-sun", condition: "Partly Cloudy", rain: 10 },
      { time: "04 PM", temp: 24, icon: "cloud", condition: "Cloudy", rain: 15 },
      { time: "05 PM", temp: 22, icon: "sunset", condition: "Dusk", rain: 10 },
    ],
    forecast: [
      { day: "Monday", date: "Day 1", min: 18, max: 26, icon: "cloud-sun", condition: "Partly Cloudy" },
      { day: "Tuesday", date: "Day 2", min: 17, max: 23, icon: "cloud-rain", condition: "Light Rain" },
      { day: "Wednesday", date: "Day 3", min: 16, max: 25, icon: "cloud", condition: "Mostly Cloudy" },
      { day: "Thursday", date: "Day 4", min: 18, max: 28, icon: "sun", condition: "Clear Sky" },
      { day: "Friday", date: "Day 5", min: 19, max: 27, icon: "cloud-sun", condition: "Partly Cloudy" },
    ],
  },

  London: {
    city: "London",
    country: "United Kingdom",
    coordinates: "51.51° N · 0.13° W",
    temperature: 12,
    feelsLike: 10,
    condition: "Light Rain",
    high: 14,
    low: 8,
    humidity: 82,
    wind: 18,
    pressure: 1008,
    visibility: 6,
    uvIndex: 1,
    sunrise: "08:05 AM",
    sunset: "04:02 PM",
    type: "rainy",
    hourly: [
      { time: "Now", temp: 12, icon: "cloud-rain", condition: "Light Rain", rain: 75 },
      { time: "01 PM", temp: 13, icon: "cloud-rain", condition: "Showers", rain: 80 },
      { time: "02 PM", temp: 12, icon: "cloud", condition: "Overcast", rain: 45 },
      { time: "03 PM", temp: 11, icon: "cloud-rain", condition: "Drizzle", rain: 65 },
      { time: "04 PM", temp: 10, icon: "cloud", condition: "Cloudy", rain: 35 },
      { time: "05 PM", temp: 9, icon: "cloud", condition: "Mist", rain: 25 },
    ],
    forecast: [
      { day: "Monday", date: "Day 1", min: 8, max: 13, icon: "cloud-rain", condition: "Light Rain" },
      { day: "Tuesday", date: "Day 2", min: 7, max: 12, icon: "cloud", condition: "Overcast" },
      { day: "Wednesday", date: "Day 3", min: 6, max: 11, icon: "cloud-rain", condition: "Showers" },
      { day: "Thursday", date: "Day 4", min: 8, max: 14, icon: "cloud-sun", condition: "Partly Cloudy" },
      { day: "Friday", date: "Day 5", min: 9, max: 15, icon: "cloud", condition: "Cloudy" },
    ],
  },

  Tokyo: {
    city: "Tokyo",
    country: "Japan",
    coordinates: "35.68° N · 139.65° E",
    temperature: 16,
    feelsLike: 15,
    condition: "Clear Sky",
    high: 19,
    low: 11,
    humidity: 42,
    wind: 9,
    pressure: 1018,
    visibility: 10,
    uvIndex: 3,
    sunrise: "06:48 AM",
    sunset: "04:35 PM",
    type: "sunny",
    hourly: [
      { time: "Now", temp: 16, icon: "sun", condition: "Clear Sky", rain: 0 },
      { time: "01 PM", temp: 17, icon: "sun", condition: "Clear Sky", rain: 0 },
      { time: "02 PM", temp: 18, icon: "sun", condition: "Sunny", rain: 0 },
      { time: "03 PM", temp: 17, icon: "cloud-sun", condition: "Fair", rain: 5 },
      { time: "04 PM", temp: 15, icon: "cloud-sun", condition: "Fair", rain: 5 },
      { time: "05 PM", temp: 13, icon: "moon", condition: "Clear Evening", rain: 0 },
    ],
    forecast: [
      { day: "Monday", date: "Day 1", min: 11, max: 18, icon: "sun", condition: "Clear Sky" },
      { day: "Tuesday", date: "Day 2", min: 12, max: 17, icon: "cloud-sun", condition: "Partly Cloudy" },
      { day: "Wednesday", date: "Day 3", min: 10, max: 16, icon: "cloud", condition: "Cloudy" },
      { day: "Thursday", date: "Day 4", min: 9, max: 17, icon: "sun", condition: "Clear Sky" },
      { day: "Friday", date: "Day 5", min: 12, max: 19, icon: "cloud-sun", condition: "Partly Cloudy" },
    ],
  },
};

export const DEMO_DATA_MODE = false;

export function getWeatherThemeKey(data) {
  const raw = `${data?.type || ""} ${data?.condition || ""}`.toLowerCase();

  if (/thunder|storm|lightning/.test(raw)) return "storm";
  if (/snow|sleet|blizzard|flurr/.test(raw)) return "snow";
  if (/rain|drizzle|shower/.test(raw)) return "rain";
  if (/fog|mist|haze|smoke/.test(raw)) return "fog";
  if (/partly/.test(raw)) return "clear";
  if (/cloud|overcast/.test(raw)) return "cloudy";
  return "clear";
}

export function getConditionLabel(iconOrType, fallback = "Partly Cloudy") {
  const key = String(iconOrType || "").toLowerCase();
  if (/thunder|storm/.test(key)) return "Storm";
  if (/snow/.test(key)) return "Snow";
  if (/rain|drizzle|shower/.test(key)) return "Rain";
  if (/fog|mist|haze/.test(key)) return "Fog";
  if (/sunset|dusk/.test(key)) return "Sunset";
  if (/moon|night/.test(key)) return "Clear Night";
  if (/cloud-sun|partly/.test(key)) return "Partly Cloudy";
  if (/cloud|overcast/.test(key)) return "Cloudy";
  if (/sun|clear/.test(key)) return "Clear";
  return fallback;
}
