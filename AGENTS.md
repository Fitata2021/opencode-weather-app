# AGENTS.md

Weather CLI in Bun + TypeScript: console menu, Open-Meteo data, state persisted at `~/.weather-cli/config.json`.

## Commands

```bash
bun install
bun run dev          # run the CLI
bun test             # all tests (bun:test), preload aísla el home en tests/setup.ts
bun test tests/api/geocoding.test.ts   # single file
bun run typecheck    # bun check (Bun's native checker, not tsc)
bun run build        # bun test && bun build --compile (no compila si falla un test)
```

## Layout

- `src/index.ts` — entry point: loads config and runs the menu loop.
- `src/actions/` — user actions: weather, forecast, city management, list, settings.
- `src/presentation/` — menu rendering/dispatch (`menu.ts`), console output (`output.ts`), input (`input.ts`).
- `src/storage/` — `configStorage` (atomic load/save, corrupt files → `config.json.bak`), plus `citiesStorage` and `settingsStorage`.
- `src/types/` — shared types (`City`, `Config`, `Weather`, `MenuOption`).
- `src/api/` — `http` (`WeatherError`, `request`), `geocoding` (`searchCity`), `weather` (current + daily).
- `src/utils/` — colors, formatting, and constants.
- `tests/` — mirrors `src/` by folder and module (`actions/`, `api/`, `presentation/`, `storage/`, `types/`, `utils/`). `tests/setup.ts` (preload in `bunfig.toml`) redirects `HOME`/`USERPROFILE` to a temp dir so tests never touch the real `~/.weather-cli`.

## Conventions

- User-facing strings are Spanish; code identifiers are English.
- Imports need the `.ts` extension; type-only imports use `import type` (`verbatimModuleSyntax`).
- Menu keeps the README mockup exactly: options `1-8, 9`.
- City identity is `cityKey()` = `"lat,lon"`; no ids or database.
- Use Bun's global `prompt()` for input. `node:readline/promises` drops buffered lines when stdin is piped/redirected, so the app exits early in non-interactive runs.
- Weather flow: geocoding (`count=1&language=es`) → lat/lon → `/v1/forecast?current=temperature_2m&temperature_unit=`.
- Forecast flow: same lat/lon → `/v1/forecast?daily=temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=7`.
- Tests replace `globalThis.fetch`; cast fakes with `as unknown as typeof fetch` (Bun's fetch includes `preconnect`).
