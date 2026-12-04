import { addCity } from "../actions/addCity.ts";
import { getAllWeather } from "../actions/getAllWeather.ts";
import { getForecast } from "../actions/getForecast.ts";
import { getWeather } from "../actions/getWeather.ts";
import { listCities } from "../actions/listCities.ts";
import { removeCity } from "../actions/removeCity.ts";
import { setDefaultCity } from "../actions/setDefaultCity.ts";
import { toggleUnit } from "../actions/toggleUnit.ts";
import type { Config } from "../types/Config.ts";
import type { MenuChoice, MenuOption } from "../types/MenuOption.ts";
import { bold, cyan, red } from "../utils/colors.ts";
import { WIDTH } from "../utils/constants.ts";
import { center, unitSymbol } from "../utils/format.ts";
import { errorMessage, logLine, pause } from "./output.ts";

const EXIT_CHOICE: MenuChoice = "9";

const OPTIONS: MenuOption[] = [
  { key: "1", label: () => "1. Clima de ciudad default", run: getWeather },
  {
    key: "2",
    label: (config) => `2. Clima de todas las ciudades (${config.cities.length})`,
    run: getAllWeather,
  },
  { key: "3", label: () => "3. Buscar y agregar ciudad", run: addCity },
  { key: "4", label: () => "4. Eliminar ciudad", run: removeCity },
  { key: "5", label: () => "5. Establecer ciudad default", run: setDefaultCity },
  { key: "6", label: () => "6. Pronóstico 7 días (todas)", run: getForecast },
  { key: "7", label: () => "7. Listar ciudades", run: listCities },
  { key: "8", label: (config) => `8. Ajustes (${unitSymbol(config.unit)})`, run: toggleUnit },
];

export function renderMenu(config: Config): string {
  const separator = cyan("═".repeat(WIDTH));
  const options = OPTIONS.map((option) => cyan(`  ${option.label(config)}`));
  const exit = cyan(`  ${EXIT_CHOICE}. Salir`);

  return ["", cyan(bold(center("WEATHER CLI"))), separator, ...options, exit, separator].join("\n");
}

export async function runChoice(choice: string, config: Config): Promise<boolean> {
  if (choice === EXIT_CHOICE) return false;

  const option = OPTIONS.find((candidate) => candidate.key === choice);
  if (!option) {
    logLine("Opción inválida.", red);
    pause();
    return true;
  }

  try {
    await option.run(config);
  } catch (error) {
    logLine(errorMessage(error), red);
    pause();
  }

  return true;
}
