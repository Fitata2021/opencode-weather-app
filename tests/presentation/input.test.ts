import { afterEach, describe, expect, it } from "bun:test";
import { ask, pickIndex } from "../../src/presentation/input.ts";

const realPrompt = globalThis.prompt;

afterEach(() => {
  globalThis.prompt = realPrompt;
});

function stubPrompt(answer: string | null): void {
  globalThis.prompt = (() => answer) as unknown as typeof prompt;
}

describe("ask", () => {
  it("recorta espacios del valor ingresado", () => {
    stubPrompt("  Ottawa  ");
    expect(ask("Ciudad: ")).toBe("Ottawa");
  });

  it("devuelve cadena vacía cuando no hay respuesta", () => {
    stubPrompt(null);
    expect(ask("Ciudad: ")).toBe("");
  });
});

describe("pickIndex", () => {
  it("convierte una entrada 1-based a un índice 0-based", () => {
    expect(pickIndex(3, "1")).toBe(0);
    expect(pickIndex(3, "3")).toBe(2);
  });

  it("rechaza índices fuera de rango", () => {
    expect(pickIndex(3, "0")).toBeNull();
    expect(pickIndex(3, "4")).toBeNull();
    expect(pickIndex(0, "1")).toBeNull();
  });

  it("rechaza entradas que no son números enteros", () => {
    expect(pickIndex(3, "")).toBeNull();
    expect(pickIndex(3, "-1")).toBeNull();
    expect(pickIndex(3, "1.5")).toBeNull();
    expect(pickIndex(3, "abc")).toBeNull();
  });
});
