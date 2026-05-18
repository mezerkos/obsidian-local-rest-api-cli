import { Plugin, TFile, TFolder } from "obsidian";
import { getAPI, LocalRestApiPublicApi } from "obsidian-local-rest-api";
import { generateOpenApiYaml } from "./openapi-generator";

interface Task {
	line: number;
	completed: boolean;
	content: string;
	raw: string;
	indent: number;
}

export default class ObsidianLocalRESTAPICliPlugin extends Plugin {
	private api: LocalRestApiPublicApi;

	registerRoutes() {
		this.api = getAPI(this.app, this.manifest);

		// Serve OpenAPI spec (auto-generated)
		this.api.addRoute("/cli/openapi.yaml").get((req, res) => {
			res.header("Content-Type", "application/yaml");
			res.status(200).send(generateOpenApiYaml());
		});

		// ── Daily Tasks ──────────────────────────────────────────────────
		
		// GET /cli/daily/tasks - List tasks in today's daily note
		this.api.addRoute("/cli/daily/tasks").get(async (req, res) => {
			try {
				const dailyNote = await this.getDailyNote();
				if (!dailyNote) {
					return res.status(404).json({
						success: false,
						error: "Daily note not found",
					});
				}

				const content = await this.app.vault.read(dailyNote);
				const tasks = this.parseTasks(content, dailyNote.path);

				res.status(200).json({
					success: true,
					data: { tasks, total: tasks.length, path: dailyNote.path },
				});
			} catch (error) {
				res.status(500).json({
					success: false,
					error: error instanceof Error ? error.message : String(error),
				});
			}
		});

		// POST /cli/daily/tasks/toggle - Toggle task in daily note
		this.api.addRoute("/cli/daily/tasks/toggle").post(async (req, res) => {
			try {
				const { line, done } = req.body;
				if (line === undefined) {
					return res.status(400).json({
						success: false,
						error: "Missing required parameter: line",
					});
				}

				const dailyNote = await this.getDailyNote(true);
				if (!dailyNote) {
					return res.status(500).json({
						success: false,
						error: "Could not create or find daily note",
					});
				}

				const fileContent = await this.app.vault.read(dailyNote);
				const lines = fileContent.split("\n");
				const lineIdx = parseInt(line) - 1;

				if (lineIdx < 0 || lineIdx >= lines.length) {
					return res.status(400).json({
						success: false,
						error: "Invalid line number",
					});
				}

				const taskRegex = /^(\s*)- \[([ xX])\] (.+)$/;
				const match = lines[lineIdx].match(taskRegex);
				
				if (!match) {
					return res.status(400).json({
						success: false,
						error: "Line is not a task",
					});
				}

				const [, indent, check, taskContent] = match;
				const newCheck = done !== undefined ? (done ? "x" : " ") : check === " " ? "x" : " ";
				lines[lineIdx] = `${indent}- [${newCheck}] ${taskContent}`;

				await this.app.vault.modify(dailyNote, lines.join("\n"));

				res.status(200).json({
					success: true,
					data: {
						path: dailyNote.path,
						line: lineIdx + 1,
						completed: newCheck !== " ",
						content: taskContent,
					},
				});
			} catch (error) {
				res.status(500).json({
					success: false,
					error: error instanceof Error ? error.message : String(error),
				});
			}
		});
	}

	// Helper: Parse tasks from content
	private parseTasks(content: string, filePath: string): Task[] {
		const lines = content.split("\n");
		const tasks: Task[] = [];
		const taskRegex = /^(\s*)- \[([ xX])\] (.+)$/;

		lines.forEach((line, idx) => {
			const match = line.match(taskRegex);
			if (match) {
				const [, indent, check, taskContent] = match;
				tasks.push({
					line: idx + 1,
					completed: check !== " ",
					content: taskContent,
					raw: line,
					indent: indent.length,
				});
			}
		});

		return tasks.map(t => ({ ...t, file: filePath } as any));
	}

	// Helper: Get daily note
	private async getDailyNote(createIfMissing = false): Promise<TFile | null> {
		const today = new Date();
		const year = today.getFullYear();
		const month = String(today.getMonth() + 1).padStart(2, "0");
		const day = String(today.getDate()).padStart(2, "0");
		
		const possiblePaths = [
			`${year}.${month}.${day}.md`,
			`${year}-${month}-${day}.md`,
			`Intakes/Dailies/${year}.${month}.${day}.md`,
		];

		for (const path of possiblePaths) {
			const file = this.app.vault.getAbstractFileByPath(path);
			if (file instanceof TFile) {
				return file;
			}
		}

		if (createIfMissing) {
			const path = `Intakes/Dailies/${year}.${month}.${day}.md`;
			try {
				return await this.app.vault.create(path, `# ${year}.${month}.${day}\n\n`);
			} catch (e) {
				return null;
			}
		}

		return null;
	}

	//
	//
	//
	//
	// Everything below this point can be left as it is -- this is just
	// setting up machinery to properly register your routes with
	// Obsidian Local REST API
	//
	//
	//
	//

	async onload() {
		if (this.app.plugins.enabledPlugins.has("obsidian-local-rest-api")) {
			this.registerRoutes();
		}

		this.registerEvent(
			this.app.workspace.on(
				"obsidian-local-rest-api:loaded",
				this.registerRoutes.bind(this)
			)
		);
	}

	onunload() {
		if (this.api) {
			this.api.unregister();
		}
	}
}

declare module "obsidian" {
	interface App {
		plugins: {
			enabledPlugins: Set<string>;
		};
	}
	interface Workspace {
		on(
			name: "obsidian-local-rest-api:loaded",
			callback: () => void,
			ctx?: any
		): EventRef;
	}
}
