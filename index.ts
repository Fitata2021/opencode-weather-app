import { getCurrentTemperature, getDailyForecast, searchCity, WeatherError } from "./src/api.ts";
import { cyan, green, red, yellow } from "./src/colors.ts";
import { loadConfig, saveConfig } from "./src/storage.ts";
import { cityKey, type Config } from "./src/types.ts";
import {
  ask,
  cityLabel,
  pause,
  renderCities,
  renderForecast,
  renderMenu,
  renderWeather,
  unitSymbol,
} from "./src/ui.ts";

async function main(): Promise<void> {
  const config = await loadConfig();

  let running = true;
  while (running) {
    console.clear();
    console.log(renderMenu(config));
    const choice = ask(cyan("  Selecciona una opción: "));
    running = await handleChoice(choice, config);
  }
}

async function handleChoice(choice: string, config: Config): Promise<boolean> {
  if (choice === "9") return false;

  try {
    await runAction(choice, config);
  } catch (error) {
    logLine(errorMessage(error), red);
    pause();
  }
  return true;
}

async function runAction(choice: string, config: Config): Promise<void> {
  switch (choice) {
    case "1":
      await showDefaultWeather(config);
      return;
    case "2":
      await showAllWeather(config);
      return;
    case "3":
      await addCity(config);
      return;
    case "4":
      await removeCity(config);
      return;
    case "5":
      await setDefaultCity(config);
      return;
    case "6":
      await showAllForecasts(config);
      return;
    case "8":
      await toggleUnit(config);
      return;
    default:
      logLine("Opción inválida.", red);
      pause();
  }
}

async function showDefaultWeather(config: Config): Promise<void> {
  const city = config.cities.find((saved) => cityKey(saved) === config.defaultCityKey);
  if (!city) {
    logLine("No hay ciudad default. Agregá una con la opción 3.", yellow);
    pause();
    return;
  }

  const temperature = await getCurrentTemperature(city, config.unit);
  console.log(`\n${renderWeather(city, temperature, config.unit)}`);
  pause();
}

async function showAllWeather(config: Config): Promise<void> {
  if (config.cities.length === 0) {
    logLine("Todavía no hay ciudades registradas.", yellow);
    pause();
    return;
  }

  for (const city of config.cities) {
    try {
      const temperature = await getCurrentTemperature(city, config.unit);
      console.log(`\n${renderWeather(city, temperature, config.unit)}`);
    } catch (error) {
      logLine(`${cityLabel(city)}: ${errorMessage(error)}`, red);
    }
  }

  pause();
}

async function showAllForecasts(config: Config): Promise<void> {
  if (config.cities.length === 0) {
    logLine("Todavía no hay ciudades registradas.", yellow);
    pause();
    return;
  }

  for (const city of config.cities) {
    try {
      const days = await getDailyForecast(city, config.unit);
      console.log(`\n${renderForecast(city, days, config.unit)}`);
    } catch (error) {
      logLine(`${cityLabel(city)}: ${errorMessage(error)}`, red);
    }
  }

  pause();
}

async function addCity(config: Config): Promise<void> {
  const name = ask("  Nombre de la ciudad: ");
  if (!name) {
    logLine("Ingresá un nombre de ciudad.", yellow);
    pause();
    return;
  }

  const city = await searchCity(name);
  if (!city) {
    logLine(`No se encontró "${name}".`, red);
    pause();
    return;
  }

  const key = cityKey(city);
  if (config.cities.some((saved) => cityKey(saved) === key)) {
    logLine(`${cityLabel(city)} ya está registrada.`, yellow);
    pause();
    return;
  }

  config.cities.push(city);
  const isDefault = config.defaultCityKey === null;
  if (isDefault) config.defaultCityKey = key;
  await saveConfig(config);

  logLine(`${cityLabel(city)} agregada${isDefault ? " como ciudad default" : ""}.`, green);
  pause();
}

async function removeCity(config: Config): Promise<void> {
  if (config.cities.length === 0) {
    logLine("Todavía no hay ciudades registradas.", yellow);
    pause();
    return;
  }

  console.log(`\n${renderCities(config)}`);
  const index = pickIndex(config.cities.length, ask("\n  Número de ciudad a eliminar: "));
  const removed = index === null ? undefined : config.cities.splice(index, 1)[0];
  if (!removed) {
    logLine("Selección inválida.", red);
    pause();
    return;
  }

  if (cityKey(removed) === config.defaultCityKey) {
    const next = config.cities[0];
    config.defaultCityKey = next ? cityKey(next) : null;
  }
  await saveConfig(config);

  logLine(`${cityLabel(removed)} eliminada.`, green);
  pause();
}

async function setDefaultCity(config: Config): Promise<void> {
  if (config.cities.length === 0) {
    logLine("Todavía no hay ciudades registradas.", yellow);
    pause();
    return;
  }

  console.log(`\n${renderCities(config)}`);
  const index = pickIndex(config.cities.length, ask("\n  Número de ciudad default: "));
  const city = index === null ? undefined : config.cities[index];
  if (!city) {
    logLine("Selección inválida.", red);
    pause();
    return;
  }

  config.defaultCityKey = cityKey(city);
  await saveConfig(config);

  logLine(`Ciudad default: ${cityLabel(city)}.`, green);
  pause();
}

async function toggleUnit(config: Config): Promise<void> {
  config.unit = config.unit === "celsius" ? "fahrenheit" : "celsius";
  await saveConfig(config);

  logLine(`Unidad cambiada a ${unitSymbol(config.unit)}.`, green);
  pause();
}

function pickIndex(count: number, input: string): number | null {
  if (!/^\d+$/.test(input)) return null;
  const index = Number.parseInt(input, 10) - 1;
  return index >= 0 && index < count ? index : null;
}

function logLine(message: string, paint: (text: string) => string): void {
  console.log(`\n  ${paint(message)}`);
}

function errorMessage(error: unknown): string {
  if (error instanceof WeatherError) return error.message;
  return "Ocurrió un error inesperado.";
}

main().catch((error) => {
  console.error(`\n  ${red(errorMessage(error))}`);
  process.exitCode = 1;
});
