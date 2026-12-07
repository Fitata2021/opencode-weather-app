import { afterEach, beforeEach, describe, expect, it } from "bun:test";
import { access, mkdtemp, readFile, rm, writeFile, mkdir } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { configPath, loadConfig, saveConfig } from "../../src/storage/configStorage.ts";
import type { Config } from "../../src/types/Config.ts";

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
