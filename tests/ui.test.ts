import { describe, expect, it } from "bun:test";
import { cityLabel, formatTemperature, renderMenu } from "../src/ui.ts";
import type { Config } from "../src/types.ts";

const config: Config = {
  defaultCityKey: "45.4,-75.7",
  cities: [{ name: "Ottawa", latitude: 45.4, longitude: -75.7, admin1: "Ontario", countryCode: "CA" }],
  unit: "celsius",
};

describe("renderMenu", () => {
  it("refleja el conteo de ciudades y la unidad activa", () => {
    const menu = renderMenu(config);

    expect(menu).toContain("Clima de todas las ciudades (1)");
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
