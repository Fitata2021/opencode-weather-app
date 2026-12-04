import { afterEach, beforeEach, describe, expect, it } from "bun:test";
import { access, mkdtemp, readFile, rm, writeFile, mkdir } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { addCity, removeCityAt, setDefaultCity } from "../src/storage/citiesStorage.ts";
import { configPath, loadConfig, saveConfig } from "../src/storage/configStorage.ts";
import { toggleUnit } from "../src/storage/settingsStorage.ts";
import type { Config } from "../src/types/Config.ts";

let baseDir: string;

beforeEach(async () => {
  baseDir = await mkdtemp(join(tmpdir(), "weather-cli-"));
});

afterEach(async () => {
  await rm(baseDir, { recursive: true, force: true });
});

describe("loadConfig", () => {
  it("devuelve una configuración por defecto cuando no existe el archivo", async () => {
    expect(await loadConfig(baseDir)).toEqual({
      defaultCityKey: null,
      cities: [],
      unit: "celsius",
    });
  });

  it("sanea un archivo con datos inválidos", async () => {
    await mkdir(baseDir, { recursive: true });
    await writeFile(
      configPath(baseDir),
      JSON.stringify({
        defaultCityKey: "99,99",
        cities: [{ name: "Ottawa", latitude: 45.4, longitude: -75.7 }, { name: "Rota" }],
        unit: "kelvin",
      }),
      "utf8",
    );

    expect(await loadConfig(baseDir)).toEqual({
      defaultCityKey: null,
      cities: [{ name: "Ottawa", latitude: 45.4, longitude: -75.7 }],
      unit: "celsius",
    });
  });

  it("mueve un archivo corrupto a .bak y arranca por defecto", async () => {
    await mkdir(baseDir, { recursive: true });
    await writeFile(configPath(baseDir), "{ roto", "utf8");

    expect(await loadConfig(baseDir)).toEqual({
      defaultCityKey: null,
      cities: [],
      unit: "celsius",
    });
    await expect(access(`${configPath(baseDir)}.bak`)).resolves.toBeNull();
  });
});

describe("saveConfig", () => {
  it("persiste y recupera la configuración", async () => {
    const config: Config = {
      defaultCityKey: "45.4,-75.7",
      cities: [{ name: "Ottawa", latitude: 45.4, longitude: -75.7 }],
      unit: "fahrenheit",
    };

    await saveConfig(config, baseDir);

    expect(await loadConfig(baseDir)).toEqual(config);
    expect((await readFile(configPath(baseDir), "utf8")).endsWith("\n")).toBe(true);
  });
});

describe("citiesStorage", () => {
  const ottawa = { name: "Ottawa", latitude: 45.4, longitude: -75.7 };
  const rota = { name: "Rota", latitude: 36.6, longitude: -6.4 };

  it("agrega la primera ciudad como default y persiste", async () => {
    const config = await loadConfig(baseDir);

    const isDefault = await addCity(config, ottawa, baseDir);

    expect(isDefault).toBe(true);
    expect(config.defaultCityKey).toBe("45.4,-75.7");
    expect((await loadConfig(baseDir)).cities).toEqual([ottawa]);
  });

  it("reasigna la default al eliminar la actual", async () => {
    const config: Config = {
      defaultCityKey: "45.4,-75.7",
      cities: [ottawa, rota],
      unit: "celsius",
    };
    await saveConfig(config, baseDir);

    const removed = await removeCityAt(config, 0, baseDir);

    expect(removed).toEqual(ottawa);
    expect(config.defaultCityKey).toBe("36.6,-6.4");
    expect((await loadConfig(baseDir)).defaultCityKey).toBe("36.6,-6.4");
  });

  it("establece la ciudad default y persiste", async () => {
    const config: Config = { defaultCityKey: null, cities: [ottawa, rota], unit: "celsius" };
    await saveConfig(config, baseDir);

    await setDefaultCity(config, rota, baseDir);

    expect((await loadConfig(baseDir)).defaultCityKey).toBe("36.6,-6.4");
  });
});

describe("settingsStorage", () => {
  it("alterna la unidad y persiste", async () => {
    const config = await loadConfig(baseDir);

    expect(await toggleUnit(config, baseDir)).toBe("fahrenheit");
    expect((await loadConfig(baseDir)).unit).toBe("fahrenheit");
    expect(await toggleUnit(config, baseDir)).toBe("celsius");
  });
});
