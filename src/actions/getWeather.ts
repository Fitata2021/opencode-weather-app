import { getCurrentTemperature } from "../api/weather.ts";
import { logLine, pause, renderWeather } from "../presentation/output.ts";
import { getDefaultCity } from "../storage/citiesStorage.ts";
import type { Config } from "../types/Config.ts";
import { yellow } from "../utils/colors.ts";

export async function getWeather(config: Config): Promise<void> {
  const city = getDefaultCity(config);
  if (!city) {
    logLine("No hay ciudad default. Agregá una con la opción 3.", yellow);
    pause();
    return;
  }

  const temperature = await getCurrentTemperature(city, config.unit);
  console.log(`\n${renderWeather(city, temperature, config.unit)}`);
  pause();
}
