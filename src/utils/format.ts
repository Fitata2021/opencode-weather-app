import type { City } from "../types/City.ts";
import type { Unit } from "../types/Weather.ts";
import { WIDTH } from "./constants.ts";

const DAY_FORMAT = new Intl.DateTimeFormat("es", {
  weekday: "short",
  day: "2-digit",
  month: "2-digit",
  timeZone: "UTC",
});

export function unitSymbol(unit: Unit): string {
  return unit === "celsius" ? "°C" : "°F";
}

export function cityLabel(city: City): string {
  const location = [city.admin1, city.countryCode].filter(Boolean).join(", ");
  return location ? `${city.name} (${location})` : city.name;
}

export function formatTemperature(value: number, unit: Unit): string {
  return `${value.toFixed(1)} ${unitSymbol(unit)}`;
}

export function formatDayLabel(date: string): string {
  const parsed = new Date(`${date}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return date;
  return DAY_FORMAT.format(parsed).replace(/[.,]/g, "");
}

export function center(text: string): string {
  const padding = Math.max(0, Math.floor((WIDTH - text.length) / 2));
  return `${" ".repeat(padding)}${text}`;
}
