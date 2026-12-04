import type { City } from "../types/City.ts";
import type { DailyForecast, Unit } from "../types/Weather.ts";
import { request, WeatherError } from "./http.ts";

const FORECAST_URL = "https://api.open-meteo.com/v1/forecast";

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
