import { afterEach, beforeEach, describe, expect, it } from "bun:test";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { addCity, removeCityAt, setDefaultCity } from "../../src/storage/citiesStorage.ts";
import { loadConfig, saveConfig } from "../../src/storage/configStorage.ts";
import type { Config } from "../../src/types/Config.ts";

let baseDir: string;

beforeEach(async () => {
  baseDir = await mkdtemp(join(tmpdir(), "weather-cli-"));
});

afterEach(async () => {
  await rm(baseDir, { recursive: true, force: true });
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
