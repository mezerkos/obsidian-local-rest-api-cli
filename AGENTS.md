# AGENTS.md

This file provides guidance to AI coding agents working in this repository.

## Project Overview

This is **`obsidian-local-rest-api-cli`** - a TypeScript Obsidian plugin that extends the Obsidian Local REST API with CLI-specific routes and functionality. It serves as an API extension that enables command-line interface interactions with the Obsidian vault through HTTP endpoints.

**Key Concepts:**
- **CLI Extension**: Provides HTTP API endpoints specifically designed for CLI/command-line tool integration
- Extends the `obsidian-local-rest-api` plugin with custom routes for CLI operations
- Uses Express-style route handlers via the Local REST API's `addRoute()` method
- Built with TypeScript and bundled with esbuild
- Enables external CLI tools to interact with Obsidian vault programmatically

## Build, Lint, and Test Commands

### Development Workflow

```bash
# Install dependencies (first time setup)
npm install

# Development mode with watch - rebuilds on file changes
npm run dev

# Production build - runs type checking and bundles for distribution
npm run build
```

### Build Process Details

**Development Build (`npm run dev`):**
- Runs `node esbuild.config.mjs` without arguments
- Creates `main.js` with inline source maps
- Watches for file changes and rebuilds automatically
- Use this while iterating on changes

**Production Build (`npm run build`):**
- Runs TypeScript compiler for type checking: `tsc -noEmit -skipLibCheck`
- Then bundles with esbuild in production mode
- Outputs minified `main.js` without source maps
- Always run before committing or releasing

### Linting

```bash
# ESLint is configured but no npm script is defined
# Run manually with:
npx eslint main.ts

# Or lint all TypeScript files:
npx eslint "**/*.ts"
```

**ESLint Configuration** (`.eslintrc`):
- Extends `eslint:recommended` and `@typescript-eslint/recommended`
- Rules:
  - `@typescript-eslint/no-unused-vars`: error (args ignored)
  - `@typescript-eslint/ban-ts-comment`: off
  - `no-prototype-builtins`: off
  - `@typescript-eslint/no-empty-function`: off
  - `no-unused-vars`: off (use TypeScript version instead)

### Testing

**No testing framework is currently configured.**

If adding tests for CLI routes:
- Consider Jest, Vitest, or Mocha for unit testing
- Test route handlers independently of Obsidian API
- Mock `obsidian-local-rest-api` module for route registration tests
- Test CLI-specific endpoints: file operations, search, metadata queries, vault manipulation

**Running a single test:** N/A (no tests configured)

## Code Style Guidelines

### Formatting

**EditorConfig** (`.editorconfig`):
- **Charset**: UTF-8
- **Line endings**: LF (`\n`)
- **Indent style**: Tabs
- **Indent size**: 4 spaces (tab width)
- **Final newline**: Insert at end of file

**General Formatting:**
- Use tabs for indentation (not spaces)
- 4-space tab width
- UTF-8 encoding
- Unix line endings (LF)

### TypeScript Configuration

**Compiler Options** (`tsconfig.json`):
- **Target**: ES6
- **Module**: ESNext
- **Strict null checks**: Enabled (`strictNullChecks: true`)
- **No implicit any**: Enabled (`noImplicitAny: true`)
- **Module resolution**: Node
- **Source maps**: Inline source maps and sources enabled
- **Libraries**: DOM, ES5, ES6, ES7

**Key Settings:**
- `allowJs`: true - allows JavaScript files
- `isolatedModules`: true - ensures each file can be transpiled independently
- `importHelpers`: true - uses tslib helpers

### Imports

**Import Style:**
```typescript
// ES6 imports with single quotes
import { Plugin } from "obsidian";
import { getAPI, LocalRestApiPublicApi } from "obsidian-local-rest-api";

// Group imports:
// 1. External dependencies (obsidian, node modules)
// 2. Internal modules (relative imports)

// Use named imports when possible
import { Plugin, App, Workspace } from "obsidian";

// Type-only imports (when applicable)
import type { LocalRestApiPublicApi } from "obsidian-local-rest-api";
```

**Module Resolution:**
- External dependencies: `obsidian`, `obsidian-local-rest-api`, `electron`, CodeMirror packages
- These are marked as external in esbuild config and not bundled

### Naming Conventions

**Classes:**
- PascalCase: `ObsidianLocalRESTAPISamplePlugin`
- Plugin class should extend `Plugin` from obsidian
- Suffix with `Plugin` for main plugin class

**Interfaces and Types:**
- PascalCase: `LocalRestApiPublicApi`
- Prefer interfaces for object shapes
- Use type aliases for unions or complex types

**Variables and Functions:**
- camelCase: `registerRoutes`, `api`, `request`, `response`
- Private class members: prefix with `private` keyword
- Boolean variables: use `is`, `has`, `should` prefixes (e.g., `isEnabled`, `hasAPI`)

**Constants:**
- UPPER_SNAKE_CASE for true constants
- camelCase for local constants

**Files:**
- Main entry: `main.ts`
- kebab-case or camelCase for additional files
- `.ts` extension for TypeScript source

### Types

**TypeScript Best Practices:**
- Enable strict null checks - always handle `null` and `undefined`
- Avoid `any` - use `unknown` or proper types instead
- Use union types for nullable values: `string | null`
- Leverage type inference where obvious
- Explicit return types for public methods

**Obsidian API Types:**
- Extend `App`, `Workspace`, etc. via module augmentation when needed:
```typescript
declare module "obsidian" {
    interface App {
        plugins: {
            enabledPlugins: Set<string>;
        };
    }
}
```

**Local REST API Types:**
- Import types from `obsidian-local-rest-api`:
```typescript
import { getAPI, LocalRestApiPublicApi } from "obsidian-local-rest-api";
```

### Error Handling

**Route Handlers:**
- Always send appropriate HTTP status codes
- Return JSON responses with error details:
```typescript
this.api.addRoute("/my-route/").get((request, response) => {
    try {
        // ... logic
        response.status(200).json({ success: true });
    } catch (error) {
        response.status(500).json({ 
            error: "Internal server error",
            message: error instanceof Error ? error.message : String(error)
        });
    }
});
```

**Plugin Lifecycle:**
- Check if dependencies are available before using:
```typescript
if (this.app.plugins.enabledPlugins.has("obsidian-local-rest-api")) {
    this.registerRoutes();
}
```

**Async Operations:**
- Use async/await for promises
- Always handle promise rejections
- In `onload()`, handle async setup properly

### CLI Route Patterns

**CLI extensions should provide RESTful endpoints for vault operations.**

**Basic Route:**
```typescript
this.api.addRoute("/cli/my-route/").get((request, response) => {
    response.status(200).json({ data: "value" });
});
```

**Route with Parameters:**
```typescript
this.api.addRoute("/cli/items/:id").get((request, response) => {
    const id = request.params.id;
    // ... handle request
});
```

**Multiple HTTP Methods:**
```typescript
const route = this.api.addRoute("/cli/resource/");
route.get((req, res) => { /* ... */ });    // List or get
route.post((req, res) => { /* ... */ });   // Create
route.put((req, res) => { /* ... */ });    // Update/replace
route.delete((req, res) => { /* ... */ }); // Delete
```

**Common CLI Operations:**
- **File operations**: Create, read, update, delete notes
- **Search**: Query vault content, tags, metadata
- **Metadata**: Get/set frontmatter, file stats
- **Vault info**: List files, directory structure, vault stats
- **Commands**: Execute Obsidian commands via API

### Plugin Structure

**Main Plugin Class:**
```typescript
export default class MyPlugin extends Plugin {
    private api: LocalRestApiPublicApi;

    registerRoutes() {
        this.api = getAPI(this.app, this.manifest);
        // Register routes here
    }

    async onload() {
        // Setup logic
        if (this.app.plugins.enabledPlugins.has("obsidian-local-rest-api")) {
            this.registerRoutes();
        }
        
        // Listen for API load event
        this.registerEvent(
            this.app.workspace.on(
                "obsidian-local-rest-api:loaded",
                this.registerRoutes.bind(this)
            )
        );
    }

    onunload() {
        // Cleanup
        if (this.api) {
            this.api.unregister();
        }
    }
}
```

## Project Structure

```
.
├── main.ts                 # Main plugin source code
├── manifest.json           # Plugin metadata for Obsidian
├── package.json            # Node.js dependencies and scripts
├── tsconfig.json           # TypeScript configuration
├── esbuild.config.mjs      # Build configuration
├── .eslintrc               # ESLint rules
├── .editorconfig           # Editor formatting rules
├── styles.css              # Plugin styles (if needed)
├── versions.json           # Version history
└── README.md               # Documentation
```

**Generated Files (do not edit):**
- `main.js` - Bundled output from esbuild
- `node_modules/` - Dependencies

## Development Notes

### Linking Plugin for Development

To test changes in Obsidian:

```bash
# Create symlink in your vault's plugins directory
ln -s /path/to/this/repo /path/to/your/vault/.obsidian/plugins/obsidian-local-rest-api-cli
```

Then enable "Local REST API CLI Extension" in Obsidian's Community Plugins settings.

**Prerequisites:**
1. Install and enable `obsidian-local-rest-api` plugin first
2. Configure Local REST API (set port, authentication if needed)
3. Enable this CLI extension plugin

### API Documentation

**Official Documentation:** https://coddingtonbear.github.io/obsidian-local-rest-api

The Local REST API provides Express-style routing. Additional references:
- Core API source: https://github.com/coddingtonbear/obsidian-local-rest-api/blob/main/src/requestHandler.ts
- Express Router: https://www.geeksforgeeks.org/express-js-router-route-function/
- API Extension Guide: https://coddingtonbear.github.io/obsidian-local-rest-api/docs/developing-api-extensions/

### Dependencies

**Required Peer Dependency:**
- `obsidian-local-rest-api` plugin must be installed and enabled in Obsidian

**npm Dependencies:**
- `obsidian` - Obsidian API types (latest)
- `obsidian-local-rest-api` - API extension types (latest)
- TypeScript toolchain: `typescript`, `tslib`
- Build: `esbuild`
- Linting: `@typescript-eslint/*`

### Version Management

To bump version:
```bash
npm run version
# Then manually update version in manifest.json and package.json
# Commit changes and tag
```

## CLI Extension Design

### API Namespace

**Prefix all routes with `/cli/`** to namespace CLI-specific endpoints and avoid conflicts with core Local REST API routes.

Examples:
- `/cli/files/` - File operations
- `/cli/search/` - Search functionality  
- `/cli/vault/` - Vault information
- `/cli/commands/` - Execute commands
- `/cli/metadata/` - Frontmatter operations

### CLI Route Design Principles

1. **RESTful Design**: Use appropriate HTTP methods (GET, POST, PUT, DELETE)
2. **JSON Responses**: All responses should be JSON with consistent structure
3. **Error Handling**: Return proper HTTP status codes and error messages
4. **Idempotency**: GET, PUT, DELETE operations should be idempotent
5. **Stateless**: Each request should contain all information needed

### Response Format

**Success Response:**
```typescript
response.status(200).json({
    success: true,
    data: { /* result */ }
});
```

**Error Response:**
```typescript
response.status(400).json({
    success: false,
    error: "Error type",
    message: "Human-readable message"
});
```

## Common Tasks

### Adding a New CLI Route

1. Open `main.ts`
2. In `registerRoutes()`, add your route with `/cli/` prefix:
```typescript
this.api.addRoute("/cli/your-command/").get((request, response) => {
    response.status(200).json({ message: "Hello World" });
});
```
3. Run `npm run dev` to rebuild
4. Reload plugin in Obsidian (or restart Obsidian)
5. Test with curl: `curl http://localhost:27123/cli/your-command/`

### CLI Route Examples

**List files in vault:**
```typescript
this.api.addRoute("/cli/files/").get((request, response) => {
    const files = this.app.vault.getFiles().map(f => f.path);
    response.status(200).json({ success: true, data: files });
});
```

**Read a note:**
```typescript
this.api.addRoute("/cli/files/:path").get(async (request, response) => {
    try {
        const file = this.app.vault.getAbstractFileByPath(request.params.path);
        if (!file) {
            return response.status(404).json({ 
                success: false, 
                error: "File not found" 
            });
        }
        const content = await this.app.vault.read(file);
        response.status(200).json({ success: true, data: content });
    } catch (error) {
        response.status(500).json({ 
            success: false, 
            error: error.message 
        });
    }
});
```

**Create a note:**
```typescript
this.api.addRoute("/cli/files/").post(async (request, response) => {
    try {
        const { path, content } = request.body;
        await this.app.vault.create(path, content);
        response.status(201).json({ success: true, data: { path } });
    } catch (error) {
        response.status(500).json({ 
            success: false, 
            error: error.message 
        });
    }
});
```

### Modifying Plugin Manifest

Edit `manifest.json`:
- `id`: `obsidian-local-rest-api-cli` (kebab-case, unique identifier)
- `name`: Display name (e.g., "Local REST API CLI Extension")
- `version`: Semantic version (must match package.json)
- `minAppVersion`: Minimum Obsidian version
- `description`: Brief description of CLI functionality
- `author`: Your name
- `isDesktopOnly`: Should be `true` (CLI tools typically desktop-only)

### Debugging

- Use `console.log()` - output appears in Obsidian's developer console (Ctrl+Shift+I / Cmd+Option+I)
- Check Obsidian console for errors on plugin load
- Verify `obsidian-local-rest-api` is enabled before your plugin loads

## Git Workflow

This repository uses git for version control. Standard workflow:

```bash
# Check status
git status

# Stage changes
git add .

# Commit
git commit -m "Description of changes"

# Push to remote
git push
```

**Note:** `main.js` is typically committed (as it's the distributed file), but it's generated from `main.ts`.
