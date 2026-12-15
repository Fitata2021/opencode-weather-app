import { afterEach, beforeEach, describe, expect, it } from "bun:test";
import { rm } from "node:fs/promises";
import { getWeather } from "../../src/actions/getWeather.ts";
import { configPath } from "../../src/storage/configStorage.ts";
import type { City } from "../../src/types/City.ts";
import { cityKey } from "../../src/types/City.ts";
import type { Config } from "../../src/types/Config.ts";
import { testHome } from "../setup.ts";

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

describe("getWeather", () => {
  it("avisa cuando no hay ciudad default", async () => {
    await getWeather(makeConfig());
    expect(output()).toContain("No hay ciudad default.");
  });

  it("muestra la temperatura de la ciudad default", async () => {
    stubFetch({ current: { temperature_2m: 12.5 } });
    const config = makeConfig({ defaultCityKey: cityKey(ottawa), cities: [ottawa] });

    await getWeather(config);

    expect(output()).toContain("Ottawa (Ontario, CA)");
    expect(output()).toContain("12.5 °C");
  });
});
