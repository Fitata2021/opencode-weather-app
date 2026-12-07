import { describe, expect, it } from "bun:test";
import { cyan, red, supportsColor } from "../../src/utils/colors.ts";

describe("supportsColor", () => {
  it("desactiva el color sin TTY, con NO_COLOR o con TERM=dumb", () => {
    expect(supportsColor({}, false)).toBe(false);
    expect(supportsColor({ NO_COLOR: "1" }, true)).toBe(false);
    expect(supportsColor({ TERM: "dumb" }, true)).toBe(false);
  });

  it("activa el color con TTY", () => {
    expect(supportsColor({}, true)).toBe(true);
  });

  it("da prioridad a FORCE_COLOR", () => {
    expect(supportsColor({ FORCE_COLOR: "1", NO_COLOR: "1" }, false)).toBe(true);
    expect(supportsColor({ FORCE_COLOR: "0" }, true)).toBe(false);
  });
});

describe("paint helpers", () => {
  it("devuelve texto plano cuando el color está apagado", () => {
    withForceColor("0", () => {
      expect(cyan("hola")).toBe("hola");
      expect(red("error")).toBe("error");
    });
  });

  it("envuelve el texto en códigos ANSI cuando está encendido", () => {
    withForceColor("1", () => {
      expect(cyan("hola")).toBe("\x1b[36mhola\x1b[0m");
    });
  });
});

function withForceColor(value: string, run: () => void): void {
  const previous = process.env.FORCE_COLOR;
  process.env.FORCE_COLOR = value;
  try {
    run();
  } finally {
    if (previous === undefined) delete process.env.FORCE_COLOR;
    else process.env.FORCE_COLOR = previous;
  }
}
