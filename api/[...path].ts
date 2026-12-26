import { get, put } from "@vercel/blob";
import type { IncomingMessage, ServerResponse } from "node:http";
import { resolve } from "node:path";
import { err, ok } from "../src/result";
import { dispatch } from "../src/server/framework/router";
import { routes } from "../src/server/routes";
import { startService, type PersistenceAdapter } from "../src/server/service";
import { readJsonFile } from "../src/server/persistence";

const DATA_BLOB = "venn/application-data.json";

type VercelRequest = IncomingMessage & { body?: unknown };

const blobPersistence: PersistenceAdapter = {
	read: async () => {
		try {
			const saved = await get(DATA_BLOB, { access: "private", useCache: false });
			if (!saved) {
				return await readJsonFile(resolve(process.cwd(), "data/restaurants.json"));
			}

			if (!saved.stream) {
				return err("Could not read saved Venn data from Blob storage.");
			}

			try {
				return ok(JSON.parse(await new Response(saved.stream).text()) as unknown);
			} catch {
				return err("Saved Venn data is not valid JSON.");
			}
		} catch (error) {
			return err("Could not read Venn data from Blob storage: " + String(error));
		}
	},
	write: async (_path, value) => {
		try {
			await put(DATA_BLOB, JSON.stringify(value, null, 2), {
				access: "private",
				allowOverwrite: true,
				contentType: "application/json",
				cacheControlMaxAge: 60,
			});
			return ok(undefined);
		} catch (error) {
			return err("Could not save Venn data to Blob storage: " + String(error));
		}
	},
};

export default async function handler(request: VercelRequest, response: ServerResponse): Promise<void> {
	try {
		if (!process.env.BLOB_READ_WRITE_TOKEN && !process.env.BLOB_STORE_ID) {
			response.statusCode = 503;
			response.setHeader("Cache-Control", "no-store");
			response.setHeader("Content-Type", "application/json; charset=utf-8");
			response.end(JSON.stringify({ error: "Connect a private Vercel Blob store to enable shared data." }));
			return;
		}

		const method = request.method;
		if (method !== "GET" && method !== "POST" && method !== "PUT" && method !== "DELETE") {
			response.statusCode = 405;
			response.setHeader("Allow", "GET, POST, PUT, DELETE");
			response.setHeader("Content-Type", "application/json");
			response.end(JSON.stringify({ error: "Unsupported method." }));
			return;
		}

		const incomingUrl = new URL(request.url ?? "/", "http://localhost");
		const path = incomingUrl.pathname.replace(/^\/api(?=\/|$)/, "") || "/";
		const service = await startService("vercel-blob", blobPersistence);
		const result = await dispatch(routes, service, method, path + incomingUrl.search, request.body);

		response.statusCode = result.status;
		response.setHeader("Cache-Control", "no-store");
		response.setHeader("Content-Type", "application/json; charset=utf-8");
		response.end(JSON.stringify(result.body ?? null));
	} catch (error) {
		response.statusCode = 500;
		response.setHeader("Cache-Control", "no-store");
		response.setHeader("Content-Type", "application/json; charset=utf-8");
		response.end(JSON.stringify({ error: "Backend request failed: " + String(error) }));
	}
}
