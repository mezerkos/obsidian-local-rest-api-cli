# Obsidian Local REST API CLI Extension

This plugin extends the [Obsidian Local REST API](https://coddingtonbear.github.io/obsidian-local-rest-api) with CLI-specific routes, enabling command-line tools to interact with your Obsidian vault via HTTP API.

## Purpose

Provides RESTful API endpoints under the `/cli/` namespace for:
- File operations (create, read, update, delete notes)
- Vault search and queries
- Metadata and frontmatter manipulation
- Vault structure exploration
- Command execution

This allows external CLI tools, scripts, and automation to programmatically interact with Obsidian.

## Prerequisites

- Obsidian installed
- [Obsidian Local REST API](https://github.com/coddingtonbear/obsidian-local-rest-api) plugin installed and enabled
- Node.js and npm (for building)

## Installation

### From Source

1. Clone this repository:
   ```bash
   git clone <repository-url>
   cd obsidian-local-rest-api-cli
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Build the plugin:
   ```bash
   npm run build
   ```
   
   Or for development with auto-rebuild:
   ```bash
   npm run dev
   ```

4. Link the plugin to your Obsidian vault:
   
   **macOS/Linux:**
   ```bash
   ln -s /path/to/obsidian-local-rest-api-cli /path/to/your/vault/.obsidian/plugins/obsidian-local-rest-api-cli
   ```
   
   **Windows (PowerShell as Administrator):**
   ```powershell
   New-Item -ItemType SymbolicLink -Path "C:\path\to\your\vault\.obsidian\plugins\obsidian-local-rest-api-cli" -Target "C:\path\to\obsidian-local-rest-api-cli"
   ```

5. Enable the plugin:
   - Open Obsidian Settings
   - Go to Community Plugins
   - Enable "Local REST API CLI Extension"

## Usage

Once installed and enabled, CLI endpoints are available at:
```
http://localhost:27123/cli/
```

### Example API Calls

**List all files:**
```bash
curl http://localhost:27123/cli/files/
```

**Read a note:**
```bash
curl http://localhost:27123/cli/files/path/to/note.md
```

**Create a note:**
```bash
curl -X POST http://localhost:27123/cli/files/ \
  -H "Content-Type: application/json" \
  -d '{"path": "New Note.md", "content": "# Hello World"}'
```

**Search vault:**
```bash
curl "http://localhost:27123/cli/search/?q=search+term"
```

## Development

### Project Structure

```
.
├── main.ts           # Main plugin source - add your CLI routes here
├── manifest.json     # Plugin metadata
├── package.json      # Dependencies and build scripts
├── tsconfig.json     # TypeScript configuration
└── esbuild.config.mjs # Build configuration
```

### Adding New Routes

Edit `main.ts` and add routes in the `registerRoutes()` method:

```typescript
this.api.addRoute("/cli/my-command/").get((request, response) => {
    response.status(200).json({
        success: true,
        data: { message: "Hello from CLI" }
    });
});
```

Routes should:
- Use the `/cli/` namespace prefix
- Return JSON responses with `{ success: boolean, data?: any, error?: string }` structure
- Use appropriate HTTP status codes
- Handle errors gracefully

### Building

```bash
# Development build with watch mode
npm run dev

# Production build
npm run build
```

### Testing

Test endpoints with curl or any HTTP client:

```bash
# Get endpoint
curl http://localhost:27123/cli/your-route/

# Post with JSON body
curl -X POST http://localhost:27123/cli/your-route/ \
  -H "Content-Type: application/json" \
  -d '{"key": "value"}'
```

## API Documentation

Full Local REST API documentation: https://coddingtonbear.github.io/obsidian-local-rest-api

API extension development guide: https://coddingtonbear.github.io/obsidian-local-rest-api/docs/developing-api-extensions/

## License

MIT
