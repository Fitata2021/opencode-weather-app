# AGENTS.md

Weather CLI built with Bun and TypeScript. Single-file app at `index.ts`; currently a placeholder (`console.log`) while the features in `README.md` are implemented.

## Commands

```bash
bun install          # install deps (bun.lock is the lockfile)
bun run index.ts     # run the CLI
bun run typecheck    # = `bun check` (Bun's native type checker, not tsc)
```

There are no build, lint, or test scripts yet. Add them to `package.json` rather than documenting one-off commands.

## Conventions

- `README.md` and the CLI menu are in Spanish; keep user-facing strings in Spanish until told otherwise.
- Imports must include the `.ts` extension (`allowImportingTsExtensions`) and type-only imports must use `import type` (`verbatimModuleSyntax`).
- `strict` + `noUncheckedIndexedAccess`: array/object index access yields `T | undefined`, handle it.
- Executable binary output is a project goal (see `README.md`); when producing one, use `bun build --compile`.

## Domain

- Weather data comes from Open-Meteo in two steps: geocoding (`geocoding-api.open-meteo.com/v1/search`) to get lat/lon, then forecast (`api.open-meteo.com/v1/forecast`). See `README.md` for exact example URLs.
- Persistent state (default city, saved cities, unit settings) is part of the planned feature set; no storage layer exists yet.
