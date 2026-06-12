import { vi } from "vitest";

export class TFile {
	path: string;
	basename: string;
	extension: string;
	stat: { ctime: number; mtime: number; size: number };

	constructor(path: string) {
		this.path = path;
		this.basename = path
			.split("/")
			.pop()!
			.replace(/\.[^.]+$/, "");
		this.extension = path.split(".").pop() || "";
		this.stat = { ctime: 1000, mtime: 2000, size: 100 };
	}
}

export class TFolder {
	path: string;
	constructor(path: string) {
		this.path = path;
	}
}

export class EventRef {}

export class Plugin {
	app: any;
	manifest: any;

	registerEvent(_ref: EventRef): void {}
	onunload(): void {}
}

export function createMockApp() {
	const workspaceCallbacks: Record<string, Function[]> = {};

	return {
		vault: {
			getMarkdownFiles: vi.fn(() => []),
			getAbstractFileByPath: vi.fn((_path: string) => null),
			read: vi.fn(async () => ""),
			cachedRead: vi.fn(async () => ""),
			modify: vi.fn(async () => {}),
			create: vi.fn(async (path: string) => new TFile(path)),
		},
		workspace: {
			on: vi.fn((event: string, cb: Function) => {
				if (!workspaceCallbacks[event]) workspaceCallbacks[event] = [];
				workspaceCallbacks[event].push(cb);
				return new EventRef();
			}),
		},
		plugins: {
			enabledPlugins: new Set<string>(),
		},
	};
}
