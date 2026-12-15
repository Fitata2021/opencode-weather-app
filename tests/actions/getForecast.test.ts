import { afterEach, beforeEach, describe, expect, it } from "bun:test";
import { testHome } from "../setup.ts";
import { rm } from "node:fs/promises";
import { getForecast } from "../../src/actions/getForecast.ts";
import { configPath } from "../../src/storage/configStorage.ts";
import type { City } from "../../src/types/City.ts";
import { cityKey } from "../../src/types/City.ts";
import type { Config } from "../../src/types/Config.ts";

const ottawa: City = { name: "Ottawa", latitude: 45.4, longitude: -75.7, admin1: "Ontario", countryCode: "CA" };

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
});

afterEach(() => {
  globalThis.fetch = realFetch;
  console.log = realLog;
});

function stubFetch(payload: unknown, status = 200): void {
  const fake = async () => Response.json(payload, { status });
  globalThis.fetch = fake as unknown as typeof fetch;
}

function makeConfig(overrides: Partial<Config> = {}): Config {
  return { defaultCityKey: null, cities: [], unit: "celsius", ...overrides };
}

function output(): string {
  return logs.join("\n");
}

describe("getForecast", () => {
  const daily = {
    daily: {
      time: ["2026-12-04"],
      temperature_2m_max: [12.3],
      temperature_2m_min: [3.4],
    },
  };

  it("avisa cuando no hay ciudades registradas", async () => {
    await getForecast(makeConfig());
    expect(output()).toContain("Todavía no hay ciudades registradas.");
  });

  it("muestra el pronóstico de cada ciudad", async () => {
    stubFetch(daily);
    const config = makeConfig({ defaultCityKey: cityKey(ottawa), cities: [ottawa] });

    await getForecast(config);

    expect(output()).toContain("Ottawa (Ontario, CA)");
    expect(output()).toContain("12.3 °C");
    expect(output()).toContain("3.4 °C");
  });

  it("informa el error de una ciudad sin cortar el resto", async () => {
    stubFetch({}, 500);
    const config = makeConfig({ defaultCityKey: cityKey(ottawa), cities: [ottawa] });

    await getForecast(config);

    expect(output()).toContain("Ottawa (Ontario, CA): Open-Meteo respondió con error 500.");
  });
});
