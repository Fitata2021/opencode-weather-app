import type { City, DailyForecast, Unit } from "./types.ts";

const GEOCODING_URL = "https://geocoding-api.open-meteo.com/v1/search";
const FORECAST_URL = "https://api.open-meteo.com/v1/forecast";

interface GeocodingResult {
  name?: unknown;
  latitude?: unknown;
  longitude?: unknown;
  admin1?: unknown;
  country_code?: unknown;
}

interface GeocodingResponse {
  results?: GeocodingResult[];
}

interface ForecastResponse {
  current?: {
    temperature_2m?: unknown;
  };
  daily?: {
    time?: unknown;
    temperature_2m_max?: unknown;
    temperature_2m_min?: unknown;
  };
}

export class WeatherError extends Error {}

export async function searchCity(name: string): Promise<City | null> {
  const query = name.trim();
  if (!query) {
    throw new WeatherError("Ingresá el nombre de una ciudad.");
  }

  const url = new URL(GEOCODING_URL);
  url.searchParams.set("name", query);
  url.searchParams.set("count", "1");
  url.searchParams.set("language", "es");
  url.searchParams.set("format", "json");

  const data = await request<GeocodingResponse>(url);
  const result = data.results?.[0];
  if (!result) return null;

  if (
    typeof result.name !== "string" ||
    typeof result.latitude !== "number" ||
    typeof result.longitude !== "number"
  ) {
    throw new WeatherError("Open-Meteo devolvió una ciudad inválida.");
  }

  return {
    name: result.name,
    latitude: result.latitude,
    longitude: result.longitude,
    admin1: typeof result.admin1 === "string" ? result.admin1 : undefined,
    countryCode: typeof result.country_code === "string" ? result.country_code : undefined,
  };
}

export async function getCurrentTemperature(city: City, unit: Unit): Promise<number> {
  const url = new URL(FORECAST_URL);
  url.searchParams.set("latitude", String(city.latitude));
  url.searchParams.set("longitude", String(city.longitude));
  url.searchParams.set("current", "temperature_2m");
  url.searchParams.set("temperature_unit", unit);

  const data = await request<ForecastResponse>(url);
  const temperature = data.current?.temperature_2m;
  if (typeof temperature !== "number") {
    throw new WeatherError(`No se pudo leer la temperatura de ${city.name}.`);
  }
  return temperature;
}

export async function getDailyForecast(city: City, unit: Unit): Promise<DailyForecast[]> {
  const url = new URL(FORECAST_URL);
  url.searchParams.set("latitude", String(city.latitude));
  url.searchParams.set("longitude", String(city.longitude));
  url.searchParams.set("daily", "temperature_2m_max,temperature_2m_min");
  url.searchParams.set("temperature_unit", unit);
  url.searchParams.set("timezone", "auto");
  url.searchParams.set("forecast_days", "7");

  const data = await request<ForecastResponse>(url);
  const days = data.daily;
  const dates = days?.time;
  const maxes = days?.temperature_2m_max;
  const mins = days?.temperature_2m_min;

  if (
    !Array.isArray(dates) ||
    !Array.isArray(maxes) ||
    !Array.isArray(mins) ||
    dates.length === 0 ||
    maxes.length !== dates.length ||
    mins.length !== dates.length
  ) {
    throw new WeatherError(`No se pudo leer el pronóstico de ${city.name}.`);
  }

  return dates.map((date, index) => {
    const max = maxes[index];
    const min = mins[index];
    if (typeof date !== "string" || typeof max !== "number" || typeof min !== "number") {
      throw new WeatherError(`No se pudo leer el pronóstico de ${city.name}.`);
    }
    return { date, maxTemperature: max, minTemperature: min };
  });
}

async function request<T>(url: URL): Promise<T> {
  let response: Response;
  try {
    response = await fetch(url);
  } catch {
    throw new WeatherError("No se pudo conectar con Open-Meteo. Revisá tu conexión.");
  }

  if (!response.ok) {
    throw new WeatherError(`Open-Meteo respondió con error ${response.status}.`);
  }

  try {
    return (await response.json()) as T;
  } catch {
    throw new WeatherError("La respuesta de Open-Meteo no es válida.");
  }
}
