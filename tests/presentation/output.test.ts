import { describe, expect, it } from "bun:test";
import { WeatherError } from "../../src/api/http.ts";
import { errorMessage, renderCities, renderForecast, renderWeather } from "../../src/presentation/output.ts";
import type { Config } from "../../src/types/Config.ts";

const ottawa = { name: "Ottawa", latitude: 45.4, longitude: -75.7, admin1: "Ontario", countryCode: "CA" };
const rota = { name: "Rota", latitude: 36.6, longitude: -6.4 };

describe("renderCities", () => {
  it("numera las ciudades y marca la default", () => {
    const config: Config = { defaultCityKey: "45.4,-75.7", cities: [ottawa, rota], unit: "celsius" };

    expect(renderCities(config)).toBe(
      ["  1. Ottawa (Ontario, CA) *", "  2. Rota"].join("\n"),
    );
  });

  it("no marca nada cuando no hay ciudad default", () => {
    const config: Config = { defaultCityKey: null, cities: [rota], unit: "celsius" };

    expect(renderCities(config)).toBe("  1. Rota");
  });

  it("devuelve cadena vacía sin ciudades", () => {
    expect(renderCities({ defaultCityKey: null, cities: [], unit: "celsius" })).toBe("");
  });
});

describe("renderWeather", () => {
  it("muestra la ciudad y la temperatura con la unidad activa", () => {
    const output = renderWeather(ottawa, 12.34, "fahrenheit");

    expect(output).toContain("Ottawa (Ontario, CA)");
    expect(output).toContain("12.3 °F");
  });
});

describe("renderForecast", () => {
  it("muestra los días con máximas y mínimas", () => {
    const forecast = renderForecast(
      ottawa,
      [{ date: "2026-12-04", maxTemperature: 12.3, minTemperature: 3.4 }],
      "celsius",
    );

    expect(forecast).toContain("Ottawa (Ontario, CA)");
    expect(forecast).toContain("04/12");
    expect(forecast).toContain("12.3 °C");
    expect(forecast).toContain("3.4 °C");
  });
});

describe("errorMessage", () => {
  it("usa el mensaje de WeatherError", () => {
    expect(errorMessage(new WeatherError("sin conexión"))).toBe("sin conexión");
  });

  it("oculta el detalle de errores inesperados", () => {
    expect(errorMessage(new Error("stack interno"))).toBe("Ocurrió un error inesperado.");
    expect(errorMessage("texto")).toBe("Ocurrió un error inesperado.");
  });
});
