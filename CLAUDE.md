# Project Instructions

Multiplayer Cluedo (3–6 players) web game. Deno + Hono backend, vanilla JS/SVG
frontend, in-memory state.

## Tech Stack

- Deno 2.x (ES modules, `.js` only, no TypeScript, no build step). Game data is
  JSON in `config/`, imported statically (`with { type: "json" }`).
- Hono 4 (`npm:hono`) for HTTP, Zod 4 for request validation
- `@std/assert`, `@std/testing/bdd` for tests
- Frontend: static HTML/CSS/JS in `public/`, board drawn as SVG, no framework

## Build & Run

- Dev (watch): `deno task dev` (port from `PORT`, default 8000)
- Test: `deno task test` (`deno test -A`)
- Coverage: `deno task coverage`
- Lint / format check: `deno lint`, `deno fmt --check`
- One-time: `deno task setup` copies `hooks/*` into `.git/hooks`

## Project Structure

- `main.js` — composition root: builds controllers and injects them, plus
  `Math.random`/`Math.ceil`, into `createApp`
- `src/app.js` — Hono app; puts controllers on the context
  (`c.get("gameController")`), mounts routes, serves `public/`, global `onError`
- `src/routes/` → `src/handlers/` → `src/controllers/` → `src/models/`
  - routes: wiring and middleware only
  - handlers: read cookies and body, call a controller, shape the JSON
  - controllers: hold the `{id: instance}` maps for lobbies and games
  - models: pure game logic (`Game`, `Board`, `Turn`, `Player`, `Pawn`,
    `DeckManager`, `Lobby`)
- `src/middleware/` — turn and permission guards (`game_validations.js`),
  `parse_body.js`
- `config/` — `game.json` (pawns, weapons, rooms) and `board.json` (geometry):
  the source of truth for game data. JSON has no comments, so the rules are
  here:
  - Pawn names, weapons and room ids reach the browser as-is, so do not rename
    them.
  - Order of `rooms` in `game.json` matters: the deck is built from it.
  - `SUSPECTS` and `boardConfig.startingPositions` are derived from `pawns`; do
    not duplicate them.
- `src/constants/` — thin modules (`game_config.js`, `board_config.js`) that
  import the JSON and export `PAWNS`, `SUSPECTS`, `WEAPONS`, `ROOMS`,
  `boardConfig` (adds each room's `id` from its key)
- `src/utils/game.js` — factories (`createGameInstance`, `createLobbyInstance`)
- `public/pages/` — HTML screens: join, waiting, setup, board, victory
- `public/scripts/` — page scripts. `api/` holds fetch and parse,
  `web-socket-connection/polling.js` polls (despite the folder name), `utils/`
  holds shared helpers
- `test/` — mirrors `src/`

## Architecture Notes

- **Identity** is two cookies, `lobbyId` and `playerId`. Handlers read them with
  `getCookie`. The lobby id doubles as the game id.
- **State sync is polling.** The client hits `GET /game` on an interval with an
  ETag (`sendRequestWithEtagEnabled`) and re-renders only when it changed. There
  is no WebSocket.
- **Game lifecycle:** `POST /lobby/create|join` → `POST /game/start` (303 →
  `setup.html`) → board loop → victory.
- **Turn flow:** `/turn/roll` → `/board/reachable-nodes` →
  `/board/update-pawn-position` or `/board/secret-passage` → `/turn/suspect` →
  `/game/disprove` → `/turn/pass` or `/turn/accuse`.
- **Errors:** throw `ValidationError` (`src/utils/custom_errors.js`).
  `app.onError` turns it into a 400 `{success:false,error}` and anything else
  into a 500.
- **Request validation:** Zod schemas live in `src/validators/schema.js`. Only
  accusation uses one so far.
- **All state is in memory.** A server restart wipes every lobby and game.

## Code Style

- Files are `snake_case.js`. Tests are `<name>_test.js`.
- Models use private `#fields` and `static create(...)` factories. Controllers
  validate their constructor args.
- Prefer arrow functions and `const`. Handlers and middleware are named exports.
- Dependencies are injected, not imported inside logic. `getRandom`, `roundUp`,
  `shuffleFn` and `parseCookie` are all parameters so tests can stub them.
  Follow this when adding randomness or I/O.
- Middleware that takes `parseCookie = getCookie` as a trailing default argument
  is the testing seam.

## Testing

- `describe`/`it`/`beforeEach` from `@std/testing/bdd` with
  `assertEquals`/`assertThrows` from `@std/assert`.
- Tests build real models with small stubbed boards (see
  `test/models/game_test.js`). They do not use the HTTP layer, apart from
  `test/app_test.js`.
- Frontend has no tests.
- Add or update the matching `test/<layer>/<name>_test.js` with every `src/`
  change.

## Git Conventions

- The commit-msg hook **rejects** messages not matching:
  `[#<story>] | <message> | <author>/<pair>`
  - Example: `[#41] | Adds envelope shimmer effect | Umar/Vismaya`
  - Use `[#0]` when no story applies.
- pre-commit and pre-push both run `deno lint`, `deno fmt --check`,
  `deno task test` and `deno task coverage`. The pre-commit hook also fails on
  unstaged changes, so stage everything or stash.
- Work is on `main` (CI runs lint and tests on push to `main`). Pairs co-author,
  so ask who the pair is before committing.

## Known Gaps (verify before relying on)

- `GameController` methods such as `getDisprovablePlayer` index `#games[gameId]`
  without the "Invalid game id" check that `getGameState` has. A bad id can
  surface as a 500.
- `parseBody` reads `content-type` without a null check.
- The cookie-based identity is not signed, so any client can claim any
  `playerId`.
