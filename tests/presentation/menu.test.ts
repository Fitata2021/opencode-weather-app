import { afterEach, beforeEach, describe, expect, it } from "bun:test";
import { testHome } from "../setup.ts";
import { rm } from "node:fs/promises";
import { renderMenu, runChoice } from "../../src/presentation/menu.ts";
import { configPath, loadConfig, saveConfig } from "../../src/storage/configStorage.ts";
import type { City } from "../../src/types/City.ts";
import { cityKey } from "../../src/types/City.ts";
import type { Config } from "../../src/types/Config.ts";

const ottawa: City = { name: "Ottawa", latitude: 45.4, longitude: -75.7, admin1: "Ontario", countryCode: "CA" };

const realPrompt = globalThis.prompt;
const realFetch = globalThis.fetch;
const realLog = console.log;
let logs: string[] = [];

beforeEach(async () => {
  process.env.WEATHER_CLI_HOME = testHome;
  const path = configPath();
  if (!path.startsWith(testHome)) {
    throw new Error(`El home de tests no está aislado: ${path}`);
  }
  await rm(path, { force: true });

  logs = [];
  console.log = (...args: unknown[]) => {
    logs.push(args.map((arg) => String(arg)).join(" "));
  };
  globalThis.prompt = (() => "") as unknown as typeof prompt;
});

afterEach(() => {
  globalThis.prompt = realPrompt;
  globalThis.fetch = realFetch;
  console.log = realLog;
});

async function seed(config: Config): Promise<Config> {
  await saveConfig(config);
  return loadConfig();
}

function output(): string {
  return logs.join("\n");
}

describe("renderMenu", () => {
  it("refleja el conteo de ciudades y la unidad activa", () => {
    const config: Config = {
      defaultCityKey: cityKey(ottawa),
      cities: [ottawa],
      unit: "celsius",
    };
    const menu = renderMenu(config);

    expect(menu).toContain("Clima de todas las ciudades (1)");
    expect(menu).toContain("6. Pronóstico 7 días");
    expect(menu).toContain("7. Listar ciudades");
    expect(menu).toContain("Ajustes (°C)");
    expect(menu).toContain("9. Salir");
  });
});

describe("runChoice", () => {
  it("termina el bucle con la opción de salir", async () => {
    expect(await runChoice("9", await loadConfig())).toBe(false);
  });

  it("informa una opción inválida y continúa", async () => {
    const keepRunning = await runChoice("0", await loadConfig());

    expect(keepRunning).toBe(true);
    expect(output()).toContain("Opción inválida.");
  });

  it("despacha la acción de la opción elegida", async () => {
    const keepRunning = await runChoice("2", await loadConfig());

    expect(keepRunning).toBe(true);
    expect(output()).toContain("Todavía no hay ciudades registradas.");
  });

  it("despacha la acción de ajustes y persiste la unidad", async () => {
    const config = await seed({ defaultCityKey: null, cities: [], unit: "celsius" });

    const keepRunning = await runChoice("8", config);

    expect(keepRunning).toBe(true);
    expect(output()).toContain("Unidad cambiada a °F.");
    expect((await loadConfig()).unit).toBe("fahrenheit");
  });

  it("captura los errores de la acción y sigue en el menú", async () => {
    globalThis.fetch = (async () => {
      throw new Error("offline");
    }) as unknown as typeof fetch;
    const config = await seed({
      defaultCityKey: cityKey(ottawa),
      cities: [ottawa],
      unit: "celsius",
    });

    const keepRunning = await runChoice("1", config);

    expect(keepRunning).toBe(true);
    expect(output()).toContain("No se pudo conectar con Open-Meteo.");
  });
});
