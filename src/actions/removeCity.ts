import { ask, pickIndex } from "../presentation/input.ts";
import { logLine, pause } from "../presentation/output.ts";
import { removeCityAt } from "../storage/citiesStorage.ts";
import type { Config } from "../types/Config.ts";
import { green, red, yellow } from "../utils/colors.ts";
import { cityLabel } from "../utils/format.ts";
import { showCities } from "./listCities.ts";

export async function removeCity(config: Config): Promise<void> {
  if (config.cities.length === 0) {
    logLine("Todavía no hay ciudades registradas.", yellow);
    pause();
    return;
  }

  showCities(config);
  const index = pickIndex(config.cities.length, ask("\n  Número de ciudad a eliminar: "));
  const removed = index === null ? undefined : await removeCityAt(config, index);
  if (!removed) {
    logLine("Selección inválida.", red);
    pause();
    return;
  }

  logLine(`${cityLabel(removed)} eliminada.`, green);
  pause();
}
