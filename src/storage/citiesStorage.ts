import type { City } from "../types/City.ts";
import { cityKey } from "../types/City.ts";
import type { Config } from "../types/Config.ts";
import { saveConfig } from "./configStorage.ts";

export function findCity(config: Config, key: string): City | undefined {
  return config.cities.find((city) => cityKey(city) === key);
}

export function getDefaultCity(config: Config): City | undefined {
  return config.defaultCityKey ? findCity(config, config.defaultCityKey) : undefined;
}

export function hasCity(config: Config, city: City): boolean {
  const key = cityKey(city);
  return config.cities.some((saved) => cityKey(saved) === key);
}

export async function addCity(config: Config, city: City, baseDir?: string): Promise<boolean> {
  config.cities.push(city);

  const isDefault = config.defaultCityKey === null;
  if (isDefault) config.defaultCityKey = cityKey(city);

  await saveConfig(config, baseDir);
  return isDefault;
}

export async function removeCityAt(
  config: Config,
  index: number,
  baseDir?: string,
): Promise<City | undefined> {
  if (index < 0 || index >= config.cities.length) return undefined;

  const [removed] = config.cities.splice(index, 1);
  if (!removed) return undefined;

  if (cityKey(removed) === config.defaultCityKey) {
    const next = config.cities[0];
    config.defaultCityKey = next ? cityKey(next) : null;
  }

  await saveConfig(config, baseDir);
  return removed;
}

export async function setDefaultCity(
  config: Config,
  city: City,
  baseDir?: string,
): Promise<void> {
  config.defaultCityKey = cityKey(city);
  await saveConfig(config, baseDir);
}
