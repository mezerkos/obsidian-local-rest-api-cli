import { vi } from "vitest";

export interface LocalRestApiPublicApi {
	addRoute(path: string): any;
	unregister(): void;
}

/**
 * Creates a mock API that captures route handlers for testing.
 * Access captured handlers via api._routes[path][method].
 */
export function getAPI(_app: any, _manifest: any): LocalRestApiPublicApi & { _routes: Record<string, Record<string, Function>> } {
	const routes: Record<string, Record<string, Function>> = {};

	return {
		_routes: routes,
		addRoute: vi.fn((path: string) => {
			routes[path] = routes[path] || {};
			return {
				get: vi.fn((handler: Function) => { routes[path].get = handler; }),
				post: vi.fn((handler: Function) => { routes[path].post = handler; }),
				put: vi.fn((handler: Function) => { routes[path].put = handler; }),
				delete: vi.fn((handler: Function) => { routes[path].delete = handler; }),
			};
		}),
		unregister: vi.fn(),
	};
}
