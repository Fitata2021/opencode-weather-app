import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import type { City } from "../types/City.ts";
import { cityKey } from "../types/City.ts";
import type { Config } from "../types/Config.ts";
import type { Unit } from "../types/Weather.ts";
import { CONFIG_DIR, CONFIG_FILE } from "../utils/constants.ts";

export function configPath(baseDir = CONFIG_DIR): string {
  return join(baseDir, CONFIG_FILE);
}

export async function loadConfig(baseDir?: string): Promise<Config> {
  const path = configPath(baseDir);
  try {
    const raw = await readFile(path, "utf8");
    return normalize(JSON.parse(raw));
  } catch (error) {
    if (!isMissingFile(error)) {
      await quarantine(path);
    }
    return createDefaultConfig();
  }
}

export async function saveConfig(config: Config, baseDir?: string): Promise<void> {
  const path = configPath(baseDir);
  await mkdir(dirname(path), { recursive: true });

  const tempPath = `${path}.tmp`;
  await writeFile(tempPath, `${JSON.stringify(config, null, 2)}\n`, "utf8");
  await rename(tempPath, path);
}

function createDefaultConfig(): Config {
  return { defaultCityKey: null, cities: [], unit: "celsius" };
}

function normalize(value: unknown): Config {
  if (!isRecord(value)) {
    return createDefaultConfig();
  }

  const cities = Array.isArray(value.cities) ? value.cities.filter(isCity) : [];
  const savedKey = typeof value.defaultCityKey === "string" ? value.defaultCityKey : null;
  const defaultCityKey =
    savedKey && cities.some((city) => cityKey(city) === savedKey) ? savedKey : null;

  return {
    defaultCityKey,
    cities,
    unit: isUnit(value.unit) ? value.unit : "celsius",
  };
}

async function quarantine(path: string): Promise<void> {
  await rename(path, `${path}.bak`).catch(() => undefined);
}

function isMissingFile(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: unknown }).code === "ENOENT"
  );
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isCity(value: unknown): value is City {
  if (!isRecord(value)) return false;
  return (
    typeof value.name === "string" &&
    typeof value.latitude === "number" &&
    Number.isFinite(value.latitude) &&
    typeof value.longitude === "number" &&
    Number.isFinite(value.longitude)
  );
}

function isUnit(value: unknown): value is Unit {
  return value === "celsius" || value === "fahrenheit";
}
