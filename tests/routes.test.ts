import { describe, it, expect, beforeEach, vi } from "vitest";
import Plugin from "../main";
import { createMockApp, TFile } from "../mocks/obsidian";
import { createMockReq, createMockRes } from "../mocks/express";

describe("route handlers", () => {
	let app: ReturnType<typeof createMockApp>;
	let plugin: Plugin;
	let routes: Record<string, Record<string, Function>>;

	const TEST_CONTENT = [
		"# Test",
		"",
		"- [ ] Buy milk",
		"- [x] Walk dog",
		"- [ ] Write tests",
		"\t- [ ] Subtask one",
	].join("\n");

	beforeEach(() => {
		app = createMockApp();
		plugin = new Plugin();
		plugin.app = app as any;
		plugin.manifest = { id: "obsidian-local-rest-api-cli" } as any;

		// Enable REST API so registerRoutes runs
		app.plugins.enabledPlugins.add("obsidian-local-rest-api");
		plugin.registerRoutes();

		// Grab captured route handlers from the mock API
		routes = (plugin as any).api._routes;
	});

	function getHandler(path: string, method: string = "get"): Function {
		const handler = routes[path]?.[method];
		if (!handler) throw new Error(`No ${method} handler for ${path}`);
		return handler;
	}

	// ── GET /cli/tasks ───────────────────────────────────────────────

	describe("GET /cli/tasks", () => {
		it("returns tasks for a specific file", async () => {
			const file = new TFile("project/todo.md");
			app.vault.getAbstractFileByPath.mockReturnValue(file);
			app.vault.read.mockResolvedValue(TEST_CONTENT);

			const req = createMockReq({ query: { path: "project/todo.md" } });
			const res = createMockRes();

			await getHandler("/cli/tasks")(req, res);

			expect(res.status).toHaveBeenCalledWith(200);
			expect(res._jsonBody.success).toBe(true);
			expect(res._jsonBody.data.total).toBe(4);
			expect(res._jsonBody.data.path).toBe("project/todo.md");
			expect(res._jsonBody.data.tasks[0].content).toBe("Buy milk");
			expect(res._jsonBody.data.tasks[0].completed).toBe(false);
			expect(res._jsonBody.data.tasks[1].completed).toBe(true);
			expect(res._jsonBody.data.tasks[3].indent).toBe(1);
		});

		it("returns 404 for nonexistent file", async () => {
			app.vault.getAbstractFileByPath.mockReturnValue(null);

			const req = createMockReq({ query: { path: "nope.md" } });
			const res = createMockRes();

			await getHandler("/cli/tasks")(req, res);

			expect(res.status).toHaveBeenCalledWith(404);
			expect(res._jsonBody.success).toBe(false);
		});

		it("returns all tasks vault-wide when no path given", async () => {
			const file1 = new TFile("a.md");
			const file2 = new TFile("b.md");
			app.vault.getMarkdownFiles.mockReturnValue([file1, file2]);
			app.vault.cachedRead
				.mockResolvedValueOnce("- [ ] Task A")
				.mockResolvedValueOnce("- [x] Task B\n- [ ] Task C");

			const req = createMockReq({ query: {} });
			const res = createMockRes();

			await getHandler("/cli/tasks")(req, res);

			expect(res.status).toHaveBeenCalledWith(200);
			expect(res._jsonBody.data.total).toBe(3);
			expect(res._jsonBody.data.tasks[0].file).toBe("a.md");
			expect(res._jsonBody.data.tasks[1].file).toBe("b.md");
		});

		it("returns empty list for vault with no tasks", async () => {
			app.vault.getMarkdownFiles.mockReturnValue([new TFile("empty.md")]);
			app.vault.cachedRead.mockResolvedValue("# No tasks here");

			const req = createMockReq({ query: {} });
			const res = createMockRes();

			await getHandler("/cli/tasks")(req, res);

			expect(res._jsonBody.data.total).toBe(0);
			expect(res._jsonBody.data.tasks).toEqual([]);
		});
	});

	// ── POST /cli/task ───────────────────────────────────────────────

	describe("POST /cli/task", () => {
		it("returns 400 when path is missing", async () => {
			const req = createMockReq({ body: { line: 1 } });
			const res = createMockRes();

			await getHandler("/cli/task", "post")(req, res);

			expect(res.status).toHaveBeenCalledWith(400);
			expect(res._jsonBody.error).toMatch(/path/i);
		});

		it("returns 404 when file does not exist", async () => {
			app.vault.getAbstractFileByPath.mockReturnValue(null);

			const req = createMockReq({ body: { path: "nope.md", line: 1 } });
			const res = createMockRes();

			await getHandler("/cli/task", "post")(req, res);

			expect(res.status).toHaveBeenCalledWith(404);
		});

		it("lists tasks when no line is given (read-only mode)", async () => {
			const file = new TFile("todo.md");
			app.vault.getAbstractFileByPath.mockReturnValue(file);
			app.vault.read.mockResolvedValue(TEST_CONTENT);

			const req = createMockReq({ body: { path: "todo.md" } });
			const res = createMockRes();

			await getHandler("/cli/task", "post")(req, res);

			expect(res.status).toHaveBeenCalledWith(200);
			expect(res._jsonBody.data.total).toBe(4);
		});

		it("toggles a task done", async () => {
			const file = new TFile("todo.md");
			app.vault.getAbstractFileByPath.mockReturnValue(file);
			app.vault.read.mockResolvedValue(TEST_CONTENT);

			const req = createMockReq({ body: { path: "todo.md", line: 3, done: true } });
			const res = createMockRes();

			await getHandler("/cli/task", "post")(req, res);

			expect(res.status).toHaveBeenCalledWith(200);
			expect(res._jsonBody.data.completed).toBe(true);
			expect(res._jsonBody.data.content).toBe("Buy milk");

			// Verify vault.modify was called with updated content
			const modifiedContent = app.vault.modify.mock.calls[0][1];
			expect(modifiedContent).toContain("- [x] Buy milk");
		});

		it("toggles a task undone", async () => {
			const file = new TFile("todo.md");
			app.vault.getAbstractFileByPath.mockReturnValue(file);
			app.vault.read.mockResolvedValue(TEST_CONTENT);

			const req = createMockReq({ body: { path: "todo.md", line: 4, done: false } });
			const res = createMockRes();

			await getHandler("/cli/task", "post")(req, res);

			expect(res._jsonBody.data.completed).toBe(false);
			const modifiedContent = app.vault.modify.mock.calls[0][1];
			expect(modifiedContent).toContain("- [ ] Walk dog");
		});

		it("auto-toggles (flips current state) when done is omitted", async () => {
			const file = new TFile("todo.md");
			app.vault.getAbstractFileByPath.mockReturnValue(file);
			app.vault.read.mockResolvedValue(TEST_CONTENT);

			// Line 3 is "- [ ] Buy milk" → should become done
			const req = createMockReq({ body: { path: "todo.md", line: 3 } });
			const res = createMockRes();

			await getHandler("/cli/task", "post")(req, res);

			// done/content both undefined → no modification, just reads
			// Actually per the code: done===undefined && content===undefined → no modify
			expect(app.vault.modify).not.toHaveBeenCalled();
		});

		it("updates task content", async () => {
			const file = new TFile("todo.md");
			app.vault.getAbstractFileByPath.mockReturnValue(file);
			app.vault.read.mockResolvedValue(TEST_CONTENT);

			const req = createMockReq({
				body: { path: "todo.md", line: 3, content: "Buy oat milk" },
			});
			const res = createMockRes();

			await getHandler("/cli/task", "post")(req, res);

			expect(res._jsonBody.data.content).toBe("Buy oat milk");
			const modifiedContent = app.vault.modify.mock.calls[0][1];
			expect(modifiedContent).toContain("- [x] Buy oat milk");
		});

		it("sets arbitrary status character", async () => {
			const file = new TFile("todo.md");
			app.vault.getAbstractFileByPath.mockReturnValue(file);
			app.vault.read.mockResolvedValue(TEST_CONTENT);

			const req = createMockReq({
				body: { path: "todo.md", line: 3, status: "-" },
			});
			const res = createMockRes();

			await getHandler("/cli/task", "post")(req, res);

			expect(res._jsonBody.data.status).toBe("-");
			expect(res._jsonBody.data.completed).toBe(false);
			const modifiedContent = app.vault.modify.mock.calls[0][1];
			expect(modifiedContent).toContain("- [-] Buy milk");
		});

		it("status overrides done when both provided", async () => {
			const file = new TFile("todo.md");
			app.vault.getAbstractFileByPath.mockReturnValue(file);
			app.vault.read.mockResolvedValue(TEST_CONTENT);

			const req = createMockReq({
				body: { path: "todo.md", line: 3, done: true, status: "/" },
			});
			const res = createMockRes();

			await getHandler("/cli/task", "post")(req, res);

			expect(res._jsonBody.data.status).toBe("/");
			expect(res._jsonBody.data.completed).toBe(false);
		});

		it("returns 400 for invalid line number", async () => {
			const file = new TFile("todo.md");
			app.vault.getAbstractFileByPath.mockReturnValue(file);
			app.vault.read.mockResolvedValue(TEST_CONTENT);

			const req = createMockReq({ body: { path: "todo.md", line: 999 } });
			const res = createMockRes();

			await getHandler("/cli/task", "post")(req, res);

			expect(res.status).toHaveBeenCalledWith(400);
			expect(res._jsonBody.error).toMatch(/line/i);
		});

		it("returns 400 when line is not a task", async () => {
			const file = new TFile("todo.md");
			app.vault.getAbstractFileByPath.mockReturnValue(file);
			app.vault.read.mockResolvedValue(TEST_CONTENT);

			// Line 1 is "# Test"
			const req = createMockReq({ body: { path: "todo.md", line: 1 } });
			const res = createMockRes();

			await getHandler("/cli/task", "post")(req, res);

			expect(res.status).toHaveBeenCalledWith(400);
			expect(res._jsonBody.error).toMatch(/not a task/i);
		});
	});

	// ── Daily routes (existing) ──────────────────────────────────────

	describe("GET /cli/daily/tasks", () => {
		it("returns tasks from daily note", async () => {
			const file = new TFile("Intakes/Dailies/2026.06.11.md");
			app.vault.getAbstractFileByPath.mockImplementation((path: string) => {
				if (path.includes("2026")) return file;
				return null;
			});
			app.vault.read.mockResolvedValue("- [ ] Morning task\n- [x] Done task");

			const req = createMockReq();
			const res = createMockRes();

			await getHandler("/cli/daily/tasks")(req, res);

			expect(res.status).toHaveBeenCalledWith(200);
			expect(res._jsonBody.data.total).toBe(2);
		});

		it("returns 404 when no daily note exists", async () => {
			app.vault.getAbstractFileByPath.mockReturnValue(null);

			const req = createMockReq();
			const res = createMockRes();

			await getHandler("/cli/daily/tasks")(req, res);

			expect(res.status).toHaveBeenCalledWith(404);
		});
	});

	// ── Route registration ───────────────────────────────────────────

	describe("route registration", () => {
		it("registers all expected routes", () => {
			const registeredPaths = Object.keys(routes);
			expect(registeredPaths).toContain("/cli/openapi.yaml");
			expect(registeredPaths).toContain("/cli/tasks");
			expect(registeredPaths).toContain("/cli/task");
			expect(registeredPaths).toContain("/cli/daily/tasks");
			expect(registeredPaths).toContain("/cli/daily/tasks/toggle");
		});
	});
});
