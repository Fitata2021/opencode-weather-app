import { getCurrentTemperature } from "../api/weather.ts";
import { errorMessage, logLine, pause, renderWeather } from "../presentation/output.ts";
import type { Config } from "../types/Config.ts";
import { red, yellow } from "../utils/colors.ts";
import { cityLabel } from "../utils/format.ts";

export async function getAllWeather(config: Config): Promise<void> {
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
