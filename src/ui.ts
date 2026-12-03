import { cityKey, type City, type Config, type Unit } from "./types.ts";

const WIDTH = 40;

export function ask(message: string): string {
  return (prompt(message) ?? "").trim();
}

export function pause(message = "Presioná Enter para continuar..."): void {
  ask(`\n  ${message}`);
}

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

export function renderMenu(config: Config): string {
  return `
${center("WEATHER CLI")}
${"═".repeat(WIDTH)}
  1. Clima de ciudad default
  2. Clima de todas las ciudades (${config.cities.length})
  3. Buscar y agregar ciudad
  4. Eliminar ciudad
  5. Establecer ciudad default
  8. Ajustes (${unitSymbol(config.unit)})
  9. Salir
${"═".repeat(WIDTH)}`;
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
  const line = "─".repeat(WIDTH);
  return [line, `  ${cityLabel(city)}`, `  ${formatTemperature(temperature, unit)}`, line].join(
    "\n",
  );
}

function center(text: string): string {
  const padding = Math.max(0, Math.floor((WIDTH - text.length) / 2));
  return `${" ".repeat(padding)}${text}`;
}
