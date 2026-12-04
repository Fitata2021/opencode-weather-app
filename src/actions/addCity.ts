import { searchCity } from "../api/geocoding.ts";
import { ask } from "../presentation/input.ts";
import { logLine, pause } from "../presentation/output.ts";
import { addCity as persistCity, hasCity } from "../storage/citiesStorage.ts";
import type { Config } from "../types/Config.ts";
import { green, red, yellow } from "../utils/colors.ts";
import { cityLabel } from "../utils/format.ts";

export async function addCity(config: Config): Promise<void> {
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

  if (hasCity(config, city)) {
    logLine(`${cityLabel(city)} ya está registrada.`, yellow);
    pause();
    return;
  }

  const isDefault = await persistCity(config, city);
  logLine(`${cityLabel(city)} agregada${isDefault ? " como ciudad default" : ""}.`, green);
  pause();
}
