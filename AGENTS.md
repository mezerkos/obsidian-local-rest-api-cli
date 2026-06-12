# AGENTS.md

## Project Overview

Obsidian plugin extending [Local REST API](https://github.com/coddingtonbear/obsidian-local-rest-api) with task management and daily note endpoints under `/cli/`.

## Commands

```bash
npm run build        # tsc type-check + esbuild production bundle
npm run dev          # esbuild watch mode
npm test             # vitest (unit + integration)
npm run test:watch   # vitest watch
./test.sh            # integration tests against live Obsidian (curl)
```

## Project Structure

```
main.ts               # Plugin source — routes registered in registerRoutes()
openapi-generator.ts   # Generates OpenAPI spec from endpoint metadata
tests/                 # Vitest unit + integration tests
  parseTasks.test.ts   # parseTasks() pure logic tests
  routes.test.ts       # Route handler tests with mocked vault
  integration.test.ts  # Wraps test.sh, skips if Obsidian not running
mocks/                 # Test mocks for obsidian, REST API, express
test.sh                # Standalone integration tests (curl)
cli-openapi.yaml       # Generated OpenAPI spec (regenerate with tsx)
```

## Architecture

- `registerRoutes()` registers Express-style handlers via `this.api.addRoute()`
- `parseTasks()` is the core parser — regex `^(\s*)- \[(.)\] (.+)$` matches any checkbox status character
- Only `x`/`X` → `completed: true`; all other statuses → `completed: false` with `status` field
- OpenAPI spec is auto-generated from `CLI_ENDPOINTS` array in `openapi-generator.ts`

## Key Routes

| Method | Path | Description |
|---|---|---|
| GET | `/cli/tasks` | List tasks (optional `?path=` for single file) |
| POST | `/cli/task` | Show/toggle/update task by line number |
| GET | `/cli/daily/tasks` | List today's daily note tasks |
| POST | `/cli/daily/tasks/toggle` | Toggle daily note task |
| GET | `/cli/openapi.yaml` | Auto-generated OpenAPI spec |

## Testing

- `tests/` and `mocks/` are excluded from `tsconfig.json` (vitest handles its own TS)
- `vitest.config.ts` aliases `obsidian` and `obsidian-local-rest-api` to local mocks
- Integration test (`test.sh`) auto-skips in `npm test` when Obsidian isn't running
- Mocks are local to this repo (not shared with sibling plugins)

## Deploy

```bash
npm run build
cp main.js /path/to/vault/.obsidian/plugins/obsidian-local-rest-api-cli/main.js
# Reload Obsidian
```

## Supported Task Statuses

24 statuses: ` ` `x` `X` `-` `/` `\` `>` `<` `!` `?` `*` `n` `l` `i` `I` `S` `p` `c` `b` `f` `k` `w` `u` `d`

Full descriptions in README.md.
