# Obsidian Local REST API CLI Extension

Extends [Obsidian Local REST API](https://github.com/coddingtonbear/obsidian-local-rest-api) with task management and daily note endpoints under `/cli/`.

## Prerequisites

- [Obsidian Local REST API](https://github.com/coddingtonbear/obsidian-local-rest-api) plugin installed and enabled

## Installation

```bash
npm install
npm run build
```

Copy or symlink the plugin directory into your vault:

```bash
ln -s /path/to/obsidian-local-rest-api-cli /path/to/vault/.obsidian/plugins/obsidian-local-rest-api-cli
```

Enable "Local REST API CLI Extension" in Obsidian Settings → Community Plugins.

## API Endpoints

All endpoints require the same `Authorization: Bearer <key>` header as the parent REST API.

### Tasks

#### `GET /cli/tasks`

List tasks in the vault or a specific file.

| Parameter | In | Required | Description |
|---|---|---|---|
| `path` | query | no | Vault path to filter to a specific file. Omit for vault-wide. |

```bash
# All tasks in a file
curl -H "Authorization: Bearer $KEY" "https://127.0.0.1:27124/cli/tasks?path=Intakes/Dailies/2026.06.11.md"

# All tasks in vault
curl -H "Authorization: Bearer $KEY" "https://127.0.0.1:27124/cli/tasks"
```

Response:

```json
{
  "success": true,
  "data": {
    "tasks": [
      {
        "line": 3,
        "completed": false,
        "status": " ",
        "content": "Buy milk",
        "raw": "- [ ] Buy milk",
        "indent": 0,
        "file": "todo.md"
      }
    ],
    "total": 1,
    "path": "todo.md"
  }
}
```

#### `POST /cli/task`

Show or update a task by line number.

| Parameter | In | Required | Description |
|---|---|---|---|
| `path` | body | **yes** | Vault path to file |
| `line` | body | no | Line number (1-indexed). Omit to list all tasks. |
| `done` | body | no | Set completion status (`true` → `[x]`, `false` → `[ ]`). Overridden by `status`. |
| `status` | body | no | Set arbitrary status character (see [Supported Statuses](#supported-statuses)). |
| `content` | body | no | Update task text content. |

```bash
# Toggle a task done
curl -X POST "https://127.0.0.1:27124/cli/task" \
  -H "Authorization: Bearer $KEY" \
  -H "Content-Type: application/json" \
  -d '{"path": "todo.md", "line": 3, "done": true}'

# Cancel a task
curl -X POST "https://127.0.0.1:27124/cli/task" \
  -H "Authorization: Bearer $KEY" \
  -H "Content-Type: application/json" \
  -d '{"path": "todo.md", "line": 3, "status": "-"}'

# Update task content
curl -X POST "https://127.0.0.1:27124/cli/task" \
  -H "Authorization: Bearer $KEY" \
  -H "Content-Type: application/json" \
  -d '{"path": "todo.md", "line": 3, "content": "Buy oat milk"}'
```

### Daily Notes

#### `GET /cli/daily/tasks`

List tasks in today's daily note.

#### `POST /cli/daily/tasks/toggle`

Toggle a task in today's daily note.

| Parameter | In | Required | Description |
|---|---|---|---|
| `line` | body | **yes** | Line number (1-indexed) |
| `done` | body | no | Set explicit completion status |

### OpenAPI Spec

#### `GET /cli/openapi.yaml`

Returns the auto-generated OpenAPI 3.0 specification.

## Supported Statuses

The plugin recognizes any single character inside `- [x]` checkbox syntax. These statuses are supported with CSS icons (via the Minimal theme and `bujo_bullets.css` snippet):

| Syntax | Character | Meaning | `completed` |
|---|---|---|---|
| `- [ ]` | ` ` | Unchecked | `false` |
| `- [x]` | `x` | Checked | `true` |
| `- [X]` | `X` | Checked | `true` |
| `- [-]` | `-` | Cancelled | `false` |
| `- [/]` | `/` | In Progress | `false` |
| `- [\]` | `\` | Almost Done | `false` |
| `- [>]` | `>` | Rescheduled | `false` |
| `- [<]` | `<` | Scheduled | `false` |
| `- [!]` | `!` | Important | `false` |
| `- [?]` | `?` | Question | `false` |
| `- [*]` | `*` | Star | `false` |
| `- [n]` | `n` | Note | `false` |
| `- [l]` | `l` | Location | `false` |
| `- [i]` | `i` | Information | `false` |
| `- [I]` | `I` | Idea | `false` |
| `- [S]` | `S` | Amount | `false` |
| `- [p]` | `p` | Pro | `false` |
| `- [c]` | `c` | Con | `false` |
| `- [b]` | `b` | Bookmark | `false` |
| `- [f]` | `f` | Fire | `false` |
| `- [k]` | `k` | Key | `false` |
| `- [w]` | `w` | Win | `false` |
| `- [u]` | `u` | Up | `false` |
| `- [d]` | `d` | Down | `false` |

Only `x`/`X` are considered `completed: true`. All other statuses return `completed: false` with the `status` field indicating the actual character.

## Development

```bash
npm run dev      # Watch mode
npm run build    # Production build
npm test         # Unit + integration tests
npm run test:watch  # Watch mode
```

### Testing

- **Unit tests** (`tests/`): Run with `npm test`. Mock Obsidian APIs via `mocks/`.
- **Integration tests** (`test.sh`): Run against a live Obsidian instance. Auto-skipped when Obsidian isn't running.

### Adding Routes

Add routes in `registerRoutes()` in `main.ts`:

```typescript
this.api.addRoute("/cli/my-route").get(async (req, res) => {
  res.status(200).json({ success: true, data: { ... } });
});
```

Update `openapi-generator.ts` to include the new endpoint in the auto-generated spec.

## License

MIT
