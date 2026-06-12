import { describe, it, expect, beforeEach } from "vitest";
import Plugin from "../main";
import { createMockApp } from "../mocks/obsidian";

describe("parseTasks", () => {
	let plugin: Plugin;

	beforeEach(() => {
		plugin = new Plugin();
		plugin.app = createMockApp() as any;
		plugin.manifest = { id: "obsidian-local-rest-api-cli" } as any;
	});

	/** Access private method */
	function parseTasks(content: string, filePath: string) {
		return (plugin as any).parseTasks(content, filePath);
	}

	it("parses unchecked tasks", () => {
		const tasks = parseTasks("- [ ] Buy milk", "test.md");
		expect(tasks).toHaveLength(1);
		expect(tasks[0]).toMatchObject({
			line: 1,
			completed: false,
			status: " ",
			content: "Buy milk",
			raw: "- [ ] Buy milk",
			indent: 0,
			file: "test.md",
		});
	});

	it("parses checked tasks (lowercase x)", () => {
		const tasks = parseTasks("- [x] Done item", "test.md");
		expect(tasks).toHaveLength(1);
		expect(tasks[0].completed).toBe(true);
	});

	it("parses checked tasks (uppercase X)", () => {
		const tasks = parseTasks("- [X] Done item", "test.md");
		expect(tasks).toHaveLength(1);
		expect(tasks[0].completed).toBe(true);
	});

	it("parses indented tasks with correct indent level", () => {
		const content = "- [ ] Parent\n\t- [ ] Child\n\t\t- [ ] Grandchild";
		const tasks = parseTasks(content, "test.md");
		expect(tasks).toHaveLength(3);
		expect(tasks[0].indent).toBe(0);
		expect(tasks[1].indent).toBe(1);
		expect(tasks[2].indent).toBe(2);
	});

	it("handles space-indented tasks", () => {
		const content = "- [ ] Top\n    - [ ] Indented";
		const tasks = parseTasks(content, "test.md");
		expect(tasks).toHaveLength(2);
		expect(tasks[0].indent).toBe(0);
		expect(tasks[1].indent).toBe(4);
	});

	it("assigns correct line numbers (1-indexed)", () => {
		const content = "# Heading\n\n- [ ] First\n- [ ] Second\n\nSome text\n- [ ] Third";
		const tasks = parseTasks(content, "test.md");
		expect(tasks).toHaveLength(3);
		expect(tasks[0].line).toBe(3);
		expect(tasks[1].line).toBe(4);
		expect(tasks[2].line).toBe(7);
	});

	it("ignores non-task lines", () => {
		const content = "# Heading\n- Regular list item\n- [ ] Task\n> Blockquote\nParagraph";
		const tasks = parseTasks(content, "test.md");
		expect(tasks).toHaveLength(1);
		expect(tasks[0].content).toBe("Task");
	});

	it("returns empty array for content with no tasks", () => {
		const tasks = parseTasks("# Just a heading\n\nSome paragraph.", "test.md");
		expect(tasks).toEqual([]);
	});

	it("returns empty array for empty content", () => {
		const tasks = parseTasks("", "test.md");
		expect(tasks).toEqual([]);
	});

	it("preserves raw line content", () => {
		const tasks = parseTasks("\t- [x] [[Wiki Link]] task", "test.md");
		expect(tasks[0].raw).toBe("\t- [x] [[Wiki Link]] task");
	});

	it("attaches file path to every task", () => {
		const content = "- [ ] A\n- [ ] B";
		const tasks = parseTasks(content, "Intakes/Dailies/2026.06.11.md");
		expect(tasks).toHaveLength(2);
		tasks.forEach((t: any) => {
			expect(t.file).toBe("Intakes/Dailies/2026.06.11.md");
		});
	});

	it("handles mixed completed and incomplete tasks", () => {
		const content = "- [ ] Todo\n- [x] Done\n- [ ] Also todo\n- [X] Also done";
		const tasks = parseTasks(content, "test.md");
		expect(tasks.map((t: any) => t.completed)).toEqual([false, true, false, true]);
	});

	it("parses cancelled tasks ([-])", () => {
		const tasks = parseTasks("- [-] Cancelled item", "test.md");
		expect(tasks).toHaveLength(1);
		expect(tasks[0].completed).toBe(false);
		expect(tasks[0].status).toBe("-");
	});

	it("parses alternative task statuses", () => {
		const content = "- [/] In progress\n- [>] Deferred\n- [?] Question\n- [!] Important";
		const tasks = parseTasks(content, "test.md");
		expect(tasks).toHaveLength(4);
		expect(tasks.map((t: any) => t.status)).toEqual(["/", ">", "?", "!"]);
		expect(tasks.every((t: any) => t.completed === false)).toBe(true);
	});

	it("only marks x/X as completed", () => {
		const content = "- [x] Done\n- [X] Also done\n- [-] Cancelled\n- [/] In progress\n- [ ] Todo";
		const tasks = parseTasks(content, "test.md");
		expect(tasks.map((t: any) => t.completed)).toEqual([true, true, false, false, false]);
	});

	it("parses all supported bullet types", () => {
		const allStatuses = [
			{ char: " ", label: "Unchecked" },
			{ char: "x", label: "Checked" },
			{ char: "X", label: "Checked upper" },
			{ char: "-", label: "Cancelled" },
			{ char: "/", label: "In Progress" },
			{ char: "\\", label: "Almost Done" },
			{ char: ">", label: "Rescheduled" },
			{ char: "<", label: "Scheduled" },
			{ char: "!", label: "Important" },
			{ char: "?", label: "Question" },
			{ char: "*", label: "Star" },
			{ char: "n", label: "Note" },
			{ char: "l", label: "Location" },
			{ char: "i", label: "Information" },
			{ char: "I", label: "Idea" },
			{ char: "S", label: "Amount" },
			{ char: "p", label: "Pro" },
			{ char: "c", label: "Con" },
			{ char: "b", label: "Bookmark" },
			{ char: "f", label: "Fire" },
			{ char: "k", label: "Key" },
			{ char: "w", label: "Win" },
			{ char: "u", label: "Up" },
			{ char: "d", label: "Down" },
		];

		const content = allStatuses
			.map(s => `- [${s.char}] ${s.label}`)
			.join("\n");

		const tasks = parseTasks(content, "test.md");
		expect(tasks).toHaveLength(allStatuses.length);

		allStatuses.forEach((s, i) => {
			expect(tasks[i].status).toBe(s.char);
			expect(tasks[i].content).toBe(s.label);
			expect(tasks[i].completed).toBe(s.char === "x" || s.char === "X");
		});
	});
});
