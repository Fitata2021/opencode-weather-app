import { describe, expect, it } from "bun:test";
import { center, cityLabel, formatDayLabel, formatTemperature, unitSymbol } from "../../src/utils/format.ts";

describe("formatTemperature", () => {
  it("usa un decimal y el símbolo de la unidad", () => {
    expect(formatTemperature(22.35, "celsius")).toBe("22.4 °C");
    expect(formatTemperature(72, "fahrenheit")).toBe("72.0 °F");
  });
});

describe("cityLabel", () => {
  it("incluye región y país cuando existen", () => {
    expect(cityLabel({ name: "Ottawa", latitude: 45.4, longitude: -75.7, admin1: "Ontario", countryCode: "CA" })).toBe("Ottawa (Ontario, CA)");
    expect(cityLabel({ name: "Rota", latitude: 36.6, longitude: -6.4 })).toBe("Rota");
  });
});

describe("unitSymbol", () => {
  it("devuelve el símbolo de cada unidad", () => {
    expect(unitSymbol("celsius")).toBe("°C");
    expect(unitSymbol("fahrenheit")).toBe("°F");
  });
});

describe("center", () => {
  it("centra el texto dentro del ancho del menú", () => {
    const centered = center("WEATHER CLI");
    expect(centered).toBe(`              WEATHER CLI`);
  });

  it("no recorta textos más anchos que el menú", () => {
    const text = "X".repeat(60);
    expect(center(text)).toBe(text);
  });
});

describe("formatDayLabel", () => {
  it("formatea la fecha en español y respeta fechas inválidas", () => {
    expect(formatDayLabel("2026-12-04")).toContain("04/12");
    expect(formatDayLabel("no-es-fecha")).toBe("no-es-fecha");
  });
});
