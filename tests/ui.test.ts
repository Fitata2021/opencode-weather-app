import { describe, expect, it } from "bun:test";
import { renderMenu } from "../src/presentation/menu.ts";
import { renderForecast } from "../src/presentation/output.ts";
import type { Config } from "../src/types/Config.ts";
import { cityLabel, formatDayLabel, formatTemperature } from "../src/utils/format.ts";

const config: Config = {
  defaultCityKey: "45.4,-75.7",
  cities: [{ name: "Ottawa", latitude: 45.4, longitude: -75.7, admin1: "Ontario", countryCode: "CA" }],
  unit: "celsius",
};

describe("renderMenu", () => {
  it("refleja el conteo de ciudades y la unidad activa", () => {
    const menu = renderMenu(config);

    expect(menu).toContain("Clima de todas las ciudades (1)");
    expect(menu).toContain("6. Pronóstico 7 días");
    expect(menu).toContain("7. Listar ciudades");
    expect(menu).toContain("Ajustes (°C)");
    expect(menu).toContain("9. Salir");
  });
});

describe("formatTemperature", () => {
  it("usa un decimal y el símbolo de la unidad", () => {
    expect(formatTemperature(22.35, "celsius")).toBe("22.4 °C");
    expect(formatTemperature(72, "fahrenheit")).toBe("72.0 °F");
  });
});

describe("cityLabel", () => {
  it("incluye región y país cuando existen", () => {
    expect(cityLabel(config.cities[0]!)).toBe("Ottawa (Ontario, CA)");
    expect(cityLabel({ name: "Rota", latitude: 36.6, longitude: -6.4 })).toBe("Rota");
  });
});

describe("renderForecast", () => {
  it("muestra los días con máximas y mínimas", () => {
    const forecast = renderForecast(
      config.cities[0]!,
      [{ date: "2026-12-04", maxTemperature: 12.3, minTemperature: 3.4 }],
      "celsius",
    );

    expect(forecast).toContain("Ottawa (Ontario, CA)");
    expect(forecast).toContain("04/12");
    expect(forecast).toContain("12.3 °C");
    expect(forecast).toContain("3.4 °C");
  });
});

describe("formatDayLabel", () => {
  it("formatea la fecha en español y respeta fechas inválidas", () => {
    expect(formatDayLabel("2026-12-04")).toContain("04/12");
    expect(formatDayLabel("no-es-fecha")).toBe("no-es-fecha");
  });
});
