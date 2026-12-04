import { WeatherError } from "../api/http.ts";
import type { City } from "../types/City.ts";
import { cityKey } from "../types/City.ts";
import type { Config } from "../types/Config.ts";
import type { DailyForecast, Unit } from "../types/Weather.ts";
import { cyan, yellow } from "../utils/colors.ts";
import { WIDTH } from "../utils/constants.ts";
import { cityLabel, formatDayLabel, formatTemperature } from "../utils/format.ts";
import { ask } from "./input.ts";

export function pause(message = "Presioná Enter para continuar..."): void {
  ask(`\n  ${message}`);
}

export function logLine(message: string, paint: (text: string) => string): void {
  console.log(`\n  ${paint(message)}`);
}

export function errorMessage(error: unknown): string {
  if (error instanceof WeatherError) return error.message;
  return "Ocurrió un error inesperado.";
}

export function renderCities(config: Config): string {
  return config.cities
    .map((city, index) => {
      const marker = cityKey(city) === config.defaultCityKey ? " *" : "";
      return `  ${index + 1}. ${cityLabel(city)}${marker}`;
    })
    .join("\n");
}

export function renderWeather(city: City, temperature: number, unit: Unit): string {
  const line = divider();
  return [
    line,
    `  ${cyan(cityLabel(city))}`,
    `  ${yellow(formatTemperature(temperature, unit))}`,
    line,
  ].join("\n");
}

export function renderForecast(city: City, days: DailyForecast[], unit: Unit): string {
  const line = divider();
  const header = `  ${"Día".padEnd(10)}${"Máx".padStart(7)}${"Mín".padStart(9)}`;
  const rows = days.map((day) => {
    const label = formatDayLabel(day.date).padEnd(10);
    const max = formatTemperature(day.maxTemperature, unit).padStart(7);
    const min = formatTemperature(day.minTemperature, unit).padStart(9);
    return `  ${cyan(label)}${yellow(max)}${yellow(min)}`;
  });

  return [line, `  ${cyan(cityLabel(city))}`, line, cyan(header), ...rows, line].join("\n");
}

function divider(): string {
  return cyan("─".repeat(WIDTH));
}
