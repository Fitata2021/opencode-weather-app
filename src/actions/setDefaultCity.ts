import { ask, pickIndex } from "../presentation/input.ts";
import { logLine, pause } from "../presentation/output.ts";
import { setDefaultCity as persistDefaultCity } from "../storage/citiesStorage.ts";
import type { Config } from "../types/Config.ts";
import { green, red, yellow } from "../utils/colors.ts";
import { cityLabel } from "../utils/format.ts";
import { showCities } from "./listCities.ts";

export async function setDefaultCity(config: Config): Promise<void> {
  if (config.cities.length === 0) {
    logLine("Todavía no hay ciudades registradas.", yellow);
    pause();
    return;
  }

  showCities(config);
  const index = pickIndex(config.cities.length, ask("\n  Número de ciudad default: "));
  const city = index === null ? undefined : config.cities[index];
  if (!city) {
    logLine("Selección inválida.", red);
    pause();
    return;
  }

  await persistDefaultCity(config, city);
  logLine(`Ciudad default: ${cityLabel(city)}.`, green);
  pause();
}
