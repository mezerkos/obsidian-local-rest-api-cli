import { vi } from "vitest";

export function createMockReq(overrides: Record<string, any> = {}) {
	return {
		query: overrides.query || {},
		body: overrides.body || {},
		...overrides,
	};
}

export function createMockRes() {
	const res: any = {
		statusCode: 200,
		_jsonBody: undefined as any,
		_body: undefined as any,
		_headers: {} as Record<string, string>,
	};

	res.status = vi.fn((code: number) => {
		res.statusCode = code;
		return res;
	});
	res.json = vi.fn((body: any) => {
		res._jsonBody = body;
		return res;
	});
	res.send = vi.fn((body?: any) => {
		if (body !== undefined) res._body = body;
		return res;
	});
	res.header = vi.fn((name: string, value: string) => {
		res._headers[name] = value;
		return res;
	});

	return res;
}
