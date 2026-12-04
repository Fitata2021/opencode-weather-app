# AGENTS.md

Weather CLI in Bun + TypeScript: console menu, Open-Meteo data, state persisted at `~/.weather-cli/config.json`.

## Commands

```bash
bun install
bun run dev          # run the CLI
bun test             # all tests (bun:test)
bun test tests/api.test.ts   # single file
bun run typecheck    # bun check (Bun's native checker, not tsc)
bun run build        # compiles weather.exe via bun build --compile
```

## Layout

- `index.ts` — menu loop and actions (show, add, remove, set default, toggle unit).
- `src/api.ts` — `searchCity` (geocoding) + `getCurrentTemperature` (forecast), both wrapped in `WeatherError` with Spanish messages.
- `src/storage.ts` — load/save config with atomic write; corrupt files are renamed to `config.json.bak`.
- `src/ui.ts` — menu/weather rendering and prompt helpers.
- `tests/` — API, storage, and UI formatting tests.

## Conventions

- User-facing strings are Spanish; code identifiers are English.
- Imports need the `.ts` extension; type-only imports use `import type` (`verbatimModuleSyntax`).
- Menu keeps the README mockup exactly: options `1-6, 8, 9` (no 7).
- City identity is `cityKey()` = `"lat,lon"`; no ids or database.
- Use Bun's global `prompt()` for input. `node:readline/promises` drops buffered lines when stdin is piped/redirected, so the app exits early in non-interactive runs.
- Weather flow: geocoding (`count=1&language=es`) → lat/lon → `/v1/forecast?current=temperature_2m&temperature_unit=`.
- Forecast flow: same lat/lon → `/v1/forecast?daily=temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=7`.
- Tests replace `globalThis.fetch`; cast fakes with `as unknown as typeof fetch` (Bun's fetch includes `preconnect`).
