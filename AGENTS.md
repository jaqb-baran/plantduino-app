# AGENTS.md

Guidelines for AI coding agents working in this repository.

## Project overview

Plantduino app: Ionic 9 / Angular 22 frontend (NgModule-based, Chart.js) for monitoring plants with Arduino sensor devices.

The backend lives in a separate repository (`plantduino-server`).

## Commands

- Install: `npm install`
- Dev server: `npm start` (proxies `/api` to `http://localhost:8080`, see `proxy.conf.json`)
- Test: `npm test`
- Lint: `npm run lint`
- Build: `npm run build`

Run the relevant tests and lint before finishing a change.

## Architecture (`src/app`)

- Pages/features under `tabs/` (`plants`, `boards`, `board-details`), each with its own `*.module.ts` and routing module.
- API access goes through services in `services/` (`plant.service.ts`, `board.service.ts`); do not call `HttpClient` from components.
- Shared types are in `models/plantduino.models.ts` and must match the server response DTOs.
- Environment config in `src/environments/`.
- Specs (`*.spec.ts`) sit next to the code; update them with your changes.
- Follow `.editorconfig` and ESLint rules (`eslint.config.js`).

## Code style rules

1. **No classic index-based `for` loops.**
   - Don't write `for (let i = 0; i < n; i++)`.
   - Iterate with `for...of` or collection methods such as `map`, `filter`, `forEach`, `reduce`.
   - Good: `readings.filter(reading => reading.isValid)`
   - Bad: `for (let i = 0; i < readings.length; i++) { ... readings[i] ... }`
2. **No index logic or index arithmetic.**
   - Don't compute positions such as `list[i + 1]`, `array[array.length - 1]` or `i * step`.
   - Use `at(-1)`, `find`, iterators or destructuring.
   - If neighbouring elements are needed, put that logic in a well-named helper function instead of inlining index math.
3. **No magic numbers.**
   - Extract every meaningful literal into a `const` whose name describes its purpose.
   - Example: `REFRESH_INTERVAL_MS` instead of `5000`.
   - `0`, `1` and `-1` are acceptable only when their meaning is obvious (emptiness or identity checks).
4. **Never use single-letter names.**
   - This covers variables, parameters, arrow-function parameters and catch variables (`i`, `e`, `x`, `r`, `s`).
   - Use descriptive names: `reading`, `sensor`, `error`, `plant`.
   - Arrow functions too: `sensors.forEach(sensor => ...)`, not `sensors.forEach(s => ...)`.

## General rules

- Make small, focused changes; don't refactor unrelated code.
- When the API changes, update the models/services here to match the server DTOs in `plantduino-server`.
- Never edit generated or vendored directories: `node_modules/`, `.angular/`, `www/`.
- Don't commit secrets or credentials.
- Comment only code that needs clarification.
