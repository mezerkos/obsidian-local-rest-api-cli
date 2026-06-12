import { defineConfig } from "vitest/config";
import { resolve } from "path";

export default defineConfig({
	test: {
		include: ["tests/**/*.test.ts"],
	},
	resolve: {
		extensions: [".ts", ".js", ".mjs", ".json"],
		alias: {
			obsidian: resolve(__dirname, "mocks/obsidian.ts"),
			"obsidian-local-rest-api": resolve(
				__dirname,
				"mocks/obsidian-local-rest-api.ts"
			),
		},
	},
});
