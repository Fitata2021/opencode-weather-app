import { getCurrentTemperature, searchCity, WeatherError } from "./src/api.ts";
import { loadConfig, saveConfig } from "./src/storage.ts";
import { cityKey, type Config } from "./src/types.ts";
import {
  ask,
  cityLabel,
  pause,
  renderCities,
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
    const choice = ask("  Selecciona una opción: ");
    running = await handleChoice(choice, config);
  }
}

async function handleChoice(choice: string, config: Config): Promise<boolean> {
  if (choice === "9") return false;

  try {
    await runAction(choice, config);
  } catch (error) {
    console.log(`\n  ${errorMessage(error)}`);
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
    case "8":
      await toggleUnit(config);
      return;
    default:
      console.log("\n  Opción inválida.");
      pause();
  }
}

async function showDefaultWeather(config: Config): Promise<void> {
  const city = config.cities.find((saved) => cityKey(saved) === config.defaultCityKey);
  if (!city) {
    console.log("\n  No hay ciudad default. Agregá una con la opción 3.");
    pause();
    return;
  }

  const temperature = await getCurrentTemperature(city, config.unit);
  console.log(`\n${renderWeather(city, temperature, config.unit)}`);
  pause();
}

async function showAllWeather(config: Config): Promise<void> {
  if (config.cities.length === 0) {
    console.log("\n  Todavía no hay ciudades registradas.");
    pause();
    return;
  }

  for (const city of config.cities) {
    try {
      const temperature = await getCurrentTemperature(city, config.unit);
      console.log(`\n${renderWeather(city, temperature, config.unit)}`);
    } catch (error) {
      console.log(`\n  ${cityLabel(city)}: ${errorMessage(error)}`);
    }
  }

  pause();
}

async function addCity(config: Config): Promise<void> {
  const name = ask("  Nombre de la ciudad: ");
  if (!name) {
    console.log("\n  Ingresá un nombre de ciudad.");
    pause();
    return;
  }

  const city = await searchCity(name);
  if (!city) {
    console.log(`\n  No se encontró "${name}".`);
    pause();
    return;
  }

  const key = cityKey(city);
  if (config.cities.some((saved) => cityKey(saved) === key)) {
    console.log(`\n  ${cityLabel(city)} ya está registrada.`);
    pause();
    return;
  }

  config.cities.push(city);
  const isDefault = config.defaultCityKey === null;
  if (isDefault) config.defaultCityKey = key;
  await saveConfig(config);

  console.log(`\n  ${cityLabel(city)} agregada${isDefault ? " como ciudad default" : ""}.`);
  pause();
}

async function removeCity(config: Config): Promise<void> {
  if (config.cities.length === 0) {
    console.log("\n  Todavía no hay ciudades registradas.");
    pause();
    return;
  }

  console.log(`\n${renderCities(config)}`);
  const index = pickIndex(config.cities.length, ask("\n  Número de ciudad a eliminar: "));
  const removed = index === null ? undefined : config.cities.splice(index, 1)[0];
  if (!removed) {
    console.log("\n  Selección inválida.");
    pause();
    return;
  }

  if (cityKey(removed) === config.defaultCityKey) {
    const next = config.cities[0];
    config.defaultCityKey = next ? cityKey(next) : null;
  }
  await saveConfig(config);

  console.log(`\n  ${cityLabel(removed)} eliminada.`);
  pause();
}

async function setDefaultCity(config: Config): Promise<void> {
  if (config.cities.length === 0) {
    console.log("\n  Todavía no hay ciudades registradas.");
    pause();
    return;
  }

  console.log(`\n${renderCities(config)}`);
  const index = pickIndex(config.cities.length, ask("\n  Número de ciudad default: "));
  const city = index === null ? undefined : config.cities[index];
  if (!city) {
    console.log("\n  Selección inválida.");
    pause();
    return;
  }

  config.defaultCityKey = cityKey(city);
  await saveConfig(config);

  console.log(`\n  Ciudad default: ${cityLabel(city)}.`);
  pause();
}

async function toggleUnit(config: Config): Promise<void> {
  config.unit = config.unit === "celsius" ? "fahrenheit" : "celsius";
  await saveConfig(config);

  console.log(`\n  Unidad cambiada a ${unitSymbol(config.unit)}.`);
  pause();
}

function pickIndex(count: number, input: string): number | null {
  if (!/^\d+$/.test(input)) return null;
  const index = Number.parseInt(input, 10) - 1;
  return index >= 0 && index < count ? index : null;
}

function errorMessage(error: unknown): string {
  if (error instanceof WeatherError) return error.message;
  return "Ocurrió un error inesperado.";
}

main().catch((error) => {
  console.error(`\n  ${errorMessage(error)}`);
  process.exitCode = 1;
});
