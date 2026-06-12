import { describe, it, expect } from "vitest";
import { execSync } from "child_process";
import { resolve } from "path";
import { readFileSync } from "fs";

const API_KEY_PATH = resolve(
	process.env.HOME || "~",
	".claude-templates/obsidian-vault-api/obsidian-vault-api.key"
);
const BASE = "https://127.0.0.1:27124";

function isObsidianRunning(): boolean {
	try {
		const apiKey = readFileSync(API_KEY_PATH, "utf-8").trim();
		execSync(
			`curl -sk -o /dev/null -w '%{http_code}' -H "Authorization: Bearer ${apiKey}" ${BASE}/`,
			{ timeout: 3000 }
		);
		return true;
	} catch {
		return false;
	}
}

describe.skipIf(!isObsidianRunning())("integration (test.sh)", () => {
	it("all integration tests pass", () => {
		const scriptPath = resolve(__dirname, "..", "test.sh");
		const result = execSync(`bash ${scriptPath}`, {
			encoding: "utf-8",
			timeout: 30000,
		});

		// If test.sh exits non-zero, execSync throws — so reaching here means pass
		expect(result).toContain("passed");
		expect(result).not.toContain("FAIL");
	});
});
