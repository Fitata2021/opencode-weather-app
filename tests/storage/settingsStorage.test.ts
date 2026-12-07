import { afterEach, beforeEach, describe, expect, it } from "bun:test";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { loadConfig } from "../../src/storage/configStorage.ts";
import { toggleUnit } from "../../src/storage/settingsStorage.ts";

let baseDir: string;

beforeEach(async () => {
  baseDir = await mkdtemp(join(tmpdir(), "weather-cli-"));
});

afterEach(async () => {
  await rm(baseDir, { recursive: true, force: true });
});

describe("settingsStorage", () => {
  it("alterna la unidad y persiste", async () => {
    const config = await loadConfig(baseDir);

    expect(await toggleUnit(config, baseDir)).toBe("fahrenheit");
    expect((await loadConfig(baseDir)).unit).toBe("fahrenheit");
    expect(await toggleUnit(config, baseDir)).toBe("celsius");
  });
});
