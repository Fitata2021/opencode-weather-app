import { describe, expect, it } from "bun:test";
import { cityKey } from "../../src/types/City.ts";

describe("cityKey", () => {
  it("usa latitud y longitud como identidad estable", () => {
    expect(cityKey({ name: "Ottawa", latitude: 45.4, longitude: -75.7 })).toBe("45.4,-75.7");
  });

  it("no depende del nombre de la ciudad", () => {
    const a = { name: "Ottawa", latitude: 45.4, longitude: -75.7 };
    const b = { name: "Ottawa (Ontario)", latitude: 45.4, longitude: -75.7 };
    expect(cityKey(a)).toBe(cityKey(b));
  });

  it("distingue ciudades con coordenadas distintas", () => {
    expect(cityKey({ name: "Rota", latitude: 36.6, longitude: -6.4 })).not.toBe(
      cityKey({ name: "Ottawa", latitude: 45.4, longitude: -75.7 }),
    );
  });
});
