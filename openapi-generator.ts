/**
 * OpenAPI 3.0 specification generator for CLI extension
 * Dynamically generates the API spec from route definitions
 */

export interface CliEndpoint {
	command: string;
	path: string;
	method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
	category: string;
	description: string;
	summary?: string;
	params?: Array<{
		name: string;
		in: 'query' | 'path' | 'body';
		required: boolean;
		type: string;
		description?: string;
	}>;
}

export const CLI_ENDPOINTS: CliEndpoint[] = [
	// General
	{
		command: 'version',
		path: '/cli/version',
		method: 'GET',
		category: 'general',
		description: 'Show Obsidian version number',
		summary: 'Show Obsidian version',
	},
	{
		command: 'reload',
		path: '/cli/reload',
		method: 'POST',
		category: 'general',
		description: 'Reload the app window',
		summary: 'Reload the app window',
	},

	// Vault
	{
		command: 'vault',
		path: '/cli/vault',
		method: 'GET',
		category: 'vault',
		description: 'Show vault info',
		summary: 'Show vault info',
	},
	{
		command: 'vaults',
		path: '/cli/vaults',
		method: 'GET',
		category: 'vault',
		description: 'List known vaults',
		summary: 'List known vaults',
	},

	// Files
	{
		command: 'files',
		path: '/cli/files',
		method: 'GET',
		category: 'files',
		description: 'List files in the vault',
		summary: 'List files in the vault',
	},
	{
		command: 'folders',
		path: '/cli/folders',
		method: 'GET',
		category: 'files',
		description: 'List folders in the vault',
		summary: 'List folders in the vault',
	},
	{
		command: 'file',
		path: '/cli/file',
		method: 'GET',
		category: 'files',
		description: 'Show file info (defaults to active file)',
		summary: 'Show file info',
		params: [
			{ name: 'path', in: 'query', required: false, type: 'string', description: 'Vault path to file' },
		],
	},
	{
		command: 'open',
		path: '/cli/open',
		method: 'POST',
		category: 'files',
		description: 'Open a file',
		summary: 'Open a file',
		params: [
			{ name: 'path', in: 'body', required: true, type: 'string', description: 'Vault path to file' },
		],
	},
	{
		command: 'create',
		path: '/cli/create',
		method: 'POST',
		category: 'files',
		description: 'Create a new file',
		summary: 'Create a new file',
		params: [
			{ name: 'path', in: 'body', required: true, type: 'string', description: 'Vault path for new file' },
			{ name: 'content', in: 'body', required: false, type: 'string', description: 'Initial file content' },
		],
	},
	{
		command: 'read',
		path: '/cli/read',
		method: 'GET',
		category: 'files',
		description: 'Read file content (defaults to active file)',
		summary: 'Read file content',
		params: [
			{ name: 'path', in: 'query', required: false, type: 'string', description: 'Vault path to file' },
		],
	},
	{
		command: 'append',
		path: '/cli/append',
		method: 'POST',
		category: 'files',
		description: 'Append content to a file',
		summary: 'Append to a file',
		params: [
			{ name: 'path', in: 'body', required: false, type: 'string', description: 'Vault path (defaults to active file)' },
			{ name: 'content', in: 'body', required: true, type: 'string', description: 'Content to append' },
		],
	},
	{
		command: 'prepend',
		path: '/cli/prepend',
		method: 'POST',
		category: 'files',
		description: 'Prepend content to a file',
		summary: 'Prepend to a file',
		params: [
			{ name: 'path', in: 'body', required: false, type: 'string', description: 'Vault path (defaults to active file)' },
			{ name: 'content', in: 'body', required: true, type: 'string', description: 'Content to prepend' },
		],
	},
	{
		command: 'move',
		path: '/cli/move',
		method: 'POST',
		category: 'files',
		description: 'Move/rename a file, updating backlinks',
		summary: 'Move/rename a file',
		params: [
			{ name: 'path', in: 'body', required: true, type: 'string', description: 'Current vault path' },
			{ name: 'newPath', in: 'body', required: true, type: 'string', description: 'New vault path' },
		],
	},
	{
		command: 'rename',
		path: '/cli/rename',
		method: 'POST',
		category: 'files',
		description: 'Rename a file',
		summary: 'Rename a file',
		params: [
			{ name: 'path', in: 'body', required: true, type: 'string' },
			{ name: 'newPath', in: 'body', required: false, type: 'string', description: 'New path or filename' },
			{ name: 'name', in: 'body', required: false, type: 'string', description: 'Alternative to newPath' },
		],
	},
	{
		command: 'delete',
		path: '/cli/delete',
		method: 'DELETE',
		category: 'files',
		description: 'Delete a file from the vault',
		summary: 'Delete a file',
		params: [
			{ name: 'path', in: 'query', required: true, type: 'string', description: 'Vault path' },
		],
	},

	// Search
	{
		command: 'search',
		path: '/cli/search',
		method: 'GET',
		category: 'search',
		description: 'Full-text search across the vault',
		summary: 'Full-text search',
		params: [
			{ name: 'query', in: 'query', required: true, type: 'string', description: 'Search query' },
			{ name: 'q', in: 'query', required: false, type: 'string', description: 'Alias for query' },
		],
	},

	// Tasks
	{
		command: 'tasks',
		path: '/cli/tasks',
		method: 'GET',
		category: 'tasks',
		description: 'List tasks in the vault or specific file',
		summary: 'List tasks',
		params: [
			{ name: 'path', in: 'query', required: false, type: 'string', description: 'Filter to specific file' },
		],
	},
	{
		command: 'task',
		path: '/cli/task',
		method: 'POST',
		category: 'tasks',
		description: 'Show or update a task by line number',
		summary: 'Show or update a task',
		params: [
			{ name: 'path', in: 'body', required: true, type: 'string', description: 'Vault path to file' },
			{ name: 'line', in: 'body', required: false, type: 'number', description: 'Line number (1-indexed) to toggle' },
			{ name: 'done', in: 'body', required: false, type: 'boolean', description: 'Set completion status (sets x or space). Overridden by status if both provided' },
			{ name: 'status', in: 'body', required: false, type: 'string', description: 'Set status character: " " (unchecked), x (checked), - (cancelled), / (in progress), \\ (almost done), > (rescheduled), < (scheduled), ! (important), ? (question), * (star), n (note), l (location), i (info), I (idea), S (amount), p (pro), c (con), b (bookmark), f (fire), k (key), w (win), u (up), d (down)' },
			{ name: 'content', in: 'body', required: false, type: 'string', description: 'Update task content' },
		],
	},

	// Daily Notes
	{
		command: 'daily/read',
		path: '/cli/daily/read',
		method: 'GET',
		category: 'daily',
		description: "Read today's daily note",
		summary: "Read today's daily note",
	},
	{
		command: 'daily/append',
		path: '/cli/daily/append',
		method: 'POST',
		category: 'daily',
		description: "Append to today's daily note (creates if doesn't exist)",
		summary: 'Append to daily note',
		params: [
			{ name: 'content', in: 'body', required: true, type: 'string', description: 'Content to append' },
		],
	},
	{
		command: 'daily/prepend',
		path: '/cli/daily/prepend',
		method: 'POST',
		category: 'daily',
		description: "Prepend to today's daily note (creates if doesn't exist)",
		summary: 'Prepend to daily note',
		params: [
			{ name: 'content', in: 'body', required: true, type: 'string', description: 'Content to prepend' },
		],
	},

	// Properties
	{
		command: 'properties',
		path: '/cli/properties',
		method: 'GET',
		category: 'properties',
		description: 'List all frontmatter property keys used in the vault',
		summary: 'List all properties',
	},
	{
		command: 'property/read',
		path: '/cli/property/read',
		method: 'GET',
		category: 'properties',
		description: 'Read a frontmatter property from a file',
		summary: 'Read a property value',
		params: [
			{ name: 'path', in: 'query', required: false, type: 'string', description: 'Defaults to active file' },
			{ name: 'property', in: 'query', required: false, type: 'string', description: 'Property name (returns all if omitted)' },
			{ name: 'name', in: 'query', required: false, type: 'string', description: 'Alias for property' },
		],
	},
	{
		command: 'property/set',
		path: '/cli/property/set',
		method: 'POST',
		category: 'properties',
		description: 'Set a frontmatter property on a file',
		summary: 'Set a property',
		params: [
			{ name: 'path', in: 'body', required: false, type: 'string', description: 'Defaults to active file' },
			{ name: 'property', in: 'body', required: true, type: 'string' },
			{ name: 'name', in: 'body', required: false, type: 'string', description: 'Alias for property' },
			{ name: 'value', in: 'body', required: true, type: 'any', description: 'Property value' },
		],
	},
	{
		command: 'property/remove',
		path: '/cli/property/remove',
		method: 'DELETE',
		category: 'properties',
		description: 'Remove a frontmatter property from a file',
		summary: 'Remove a property',
		params: [
			{ name: 'path', in: 'query', required: false, type: 'string' },
			{ name: 'property', in: 'query', required: false, type: 'string' },
			{ name: 'name', in: 'query', required: false, type: 'string' },
		],
	},
	{
		command: 'aliases',
		path: '/cli/aliases',
		method: 'GET',
		category: 'properties',
		description: 'List all files with aliases',
		summary: 'List aliases',
	},

	// Tags
	{
		command: 'tags',
		path: '/cli/tags',
		method: 'GET',
		category: 'tags',
		description: 'List all tags used in the vault',
		summary: 'List all tags',
	},
	{
		command: 'tag',
		path: '/cli/tag',
		method: 'GET',
		category: 'tags',
		description: 'Get files containing a specific tag',
		summary: 'Get tag info',
		params: [
			{ name: 'tag', in: 'query', required: true, type: 'string', description: 'Tag name (with or without #)' },
			{ name: 'name', in: 'query', required: false, type: 'string', description: 'Alias for tag' },
		],
	},

	// Links
	{
		command: 'links',
		path: '/cli/links',
		method: 'GET',
		category: 'links',
		description: 'Get outgoing links from a file',
		summary: 'Get outgoing links',
		params: [
			{ name: 'path', in: 'query', required: false, type: 'string', description: 'Defaults to active file' },
		],
	},
	{
		command: 'backlinks',
		path: '/cli/backlinks',
		method: 'GET',
		category: 'links',
		description: 'Get backlinks to a file',
		summary: 'Get backlinks',
		params: [
			{ name: 'path', in: 'query', required: false, type: 'string', description: 'Defaults to active file' },
		],
	},

	// Outline
	{
		command: 'outline',
		path: '/cli/outline',
		method: 'GET',
		category: 'outline',
		description: 'Get headings outline of a file',
		summary: 'Get document outline',
		params: [
			{ name: 'path', in: 'query', required: false, type: 'string', description: 'Defaults to active file' },
		],
	},
];

/**
 * Generate OpenAPI 3.0 specification from endpoint definitions
 */
export function generateOpenApiSpec(): string {
	const categories = [...new Set(CLI_ENDPOINTS.map(e => e.category))].sort();
	
	const spec: any = {
		openapi: '3.0.2',
		info: {
			title: 'Local REST API — CLI Extension',
			version: '1.0.0',
			description: `CLI extension for Obsidian Local REST API. Provides endpoints for tasks, daily notes,
files, search, properties, tags, and more.

This plugin implements a subset of the [obsidian-cli-rest](https://github.com/dsebastien/obsidian-cli-rest)
API as a Local REST API extension, running on the same port as the parent API.

**Authentication** is handled by the parent Local REST API plugin — use the same
API key via \`Authorization: Bearer <key>\`.

**Base URL:** All endpoints are prefixed with \`/cli/\`

## Categories

${categories.map(cat => `- **${cat.charAt(0).toUpperCase() + cat.slice(1)}** - ${getCategoryDescription(cat)}`).join('\n')}

## Generated

This specification is auto-generated from the endpoint registry.
Last generated: ${new Date().toISOString()}`,
		},
		servers: [
			{ url: 'https://127.0.0.1:27124', description: 'Local REST API server' }
		],
		tags: categories.map(cat => ({
			name: cat,
			description: `${cat} commands`
		})),
		paths: {},
		components: {
			schemas: {
				SuccessResponse: {
					type: 'object',
					properties: {
						success: { type: 'boolean', example: true },
						data: { type: 'object', description: 'Response data (varies by endpoint)' }
					}
				},
				ErrorResponse: {
					type: 'object',
					properties: {
						success: { type: 'boolean', example: false },
						error: { type: 'string', description: 'Error message', example: 'File not found' },
						message: { type: 'string', description: 'Optional detailed message' }
					}
				},
				FileInfo: {
					type: 'object',
					properties: {
						path: { type: 'string', example: '1-Projects/TODO.md' },
						name: { type: 'string', example: 'TODO.md' },
						basename: { type: 'string', example: 'TODO' },
						extension: { type: 'string', example: 'md' },
						size: { type: 'number', example: 1024 },
						ctime: { type: 'number', description: 'Creation timestamp' },
						mtime: { type: 'number', description: 'Modification timestamp' }
					}
				},
				Task: {
					type: 'object',
					properties: {
						line: { type: 'number', description: 'Line number (1-indexed)', example: 42 },
						completed: { type: 'boolean', description: 'True only for x/X status', example: false },
						status: { type: 'string', description: 'Status character inside brackets: " " (unchecked), x/X (checked), - (cancelled), / (in progress), \\ (almost done), > (rescheduled), < (scheduled), ! (important), ? (question), * (star), n (note), l (location), i (information), I (idea), S (amount), p (pro), c (con), b (bookmark), f (fire), k (key), w (win), u (up), d (down)', example: ' ' },
						content: { type: 'string', description: 'Task content without checkbox', example: 'Buy milk' },
						raw: { type: 'string', description: 'Full raw line', example: '- [ ] Buy milk' },
						indent: { type: 'number', description: 'Indentation level (spaces)', example: 0 },
						file: { type: 'string', description: 'File path', example: '1-Projects/TODO.md' }
					}
				}
			}
		}
	};

	// Build paths from endpoints
	for (const endpoint of CLI_ENDPOINTS) {
		if (!spec.paths[endpoint.path]) {
			spec.paths[endpoint.path] = {};
		}

		const operation: any = {
			tags: [endpoint.category],
			summary: endpoint.summary || endpoint.description,
			description: endpoint.description,
			operationId: endpoint.command.replace(/[/:]/g, '_'),
			responses: {
				'200': {
					description: 'Success',
					content: {
						'application/json': {
							schema: { $ref: '#/components/schemas/SuccessResponse' }
						}
					}
				},
				'400': {
					description: 'Bad request',
					content: {
						'application/json': {
							schema: { $ref: '#/components/schemas/ErrorResponse' }
						}
					}
				},
				'404': {
					description: 'Not found',
					content: {
						'application/json': {
							schema: { $ref: '#/components/schemas/ErrorResponse' }
						}
					}
				},
				'500': {
					description: 'Server error',
					content: {
						'application/json': {
							schema: { $ref: '#/components/schemas/ErrorResponse' }
						}
					}
				}
			}
		};

		// Add parameters
		if (endpoint.params && endpoint.params.length > 0) {
			const queryParams = endpoint.params.filter(p => p.in === 'query');
			if (queryParams.length > 0) {
				operation.parameters = queryParams.map(p => ({
					name: p.name,
					in: 'query',
					required: p.required,
					schema: { type: p.type === 'any' ? 'object' : p.type },
					description: p.description
				}));
			}

			const bodyParams = endpoint.params.filter(p => p.in === 'body');
			if (bodyParams.length > 0 && (endpoint.method === 'POST' || endpoint.method === 'PUT' || endpoint.method === 'PATCH')) {
				operation.requestBody = {
					required: bodyParams.some(p => p.required),
					content: {
						'application/json': {
							schema: {
								type: 'object',
								properties: Object.fromEntries(
									bodyParams.map(p => [
										p.name,
										{
											type: p.type === 'any' ? 'object' : p.type,
											description: p.description
										}
									])
								),
								required: bodyParams.filter(p => p.required).map(p => p.name)
							}
						}
					}
				};
			}
		}

		spec.paths[endpoint.path][endpoint.method.toLowerCase()] = operation;
	}

	// Add OpenAPI spec endpoint
	spec.paths['/cli/openapi.yaml'] = {
		get: {
			tags: ['general'],
			summary: 'Get OpenAPI specification',
			description: 'Returns this OpenAPI specification as YAML',
			operationId: 'getOpenApiSpec',
			responses: {
				'200': {
					description: 'OpenAPI spec in YAML format',
					content: {
						'application/yaml': {
							schema: { type: 'string' }
						}
					}
				}
			}
		}
	};

	return JSON.stringify(spec, null, 2);
}

/**
 * Generate YAML format (simple JSON to YAML conversion for basic structures)
 */
export function generateOpenApiYaml(): string {
	const spec = JSON.parse(generateOpenApiSpec());
	return jsonToYaml(spec);
}

function getCategoryDescription(cat: string): string {
	const descriptions: Record<string, string> = {
		general: 'Version info and app control',
		vault: 'Vault information',
		files: 'File and folder operations',
		search: 'Full-text search',
		tasks: 'Task management',
		daily: 'Daily note operations',
		properties: 'Frontmatter manipulation',
		tags: 'Tag queries',
		links: 'Link and backlink queries',
		outline: 'Document structure',
	};
	return descriptions[cat] || `${cat} commands`;
}

function jsonToYaml(obj: any, indent = 0): string {
	const spaces = '  '.repeat(indent);
	
	if (obj === null) return 'null';
	if (typeof obj === 'boolean') return obj.toString();
	if (typeof obj === 'number') return obj.toString();
	if (typeof obj === 'string') {
		if (obj.includes('\n')) {
			return '|\n' + obj.split('\n').map(line => spaces + '  ' + line).join('\n');
		}
		if (obj.includes(':') || obj.includes('#') || obj.includes('*') || obj.includes('&') || obj.includes('{') || obj.includes('}')) {
			return JSON.stringify(obj);
		}
		return obj;
	}
	
	if (Array.isArray(obj)) {
		if (obj.length === 0) return '[]';
		return '\n' + obj.map(item => spaces + '- ' + jsonToYaml(item, indent + 1).trimStart()).join('\n');
	}
	
	if (typeof obj === 'object') {
		const keys = Object.keys(obj);
		if (keys.length === 0) return '{}';
		return '\n' + keys.map(key => {
			const value = jsonToYaml(obj[key], indent + 1);
			if (value.startsWith('\n')) {
				return spaces + key + ':' + value;
			}
			return spaces + key + ': ' + value;
		}).join('\n');
	}
	
	return String(obj);
}
