import { route } from "../../routes.mjs";
import * as store from "../../hostedStore.mjs";
export const config = { path: "/api/*" };
function json(status, body) {
  return Response.json(body, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}
export default async function api(request) {
  let body;
  if (request.method === "POST") {
    const bytes = await request.arrayBuffer();
    if (bytes.byteLength > 8192)
      return json(413, { error: "Request too large." });
    try {
      body = JSON.parse(new TextDecoder().decode(bytes));
    } catch {
      return json(400, { error: "Invalid request." });
    }
  }
  try {
    return json(
      ...(await route(request.method, new URL(request.url), body, store)),
    );
  } catch {
    return json(503, { error: "Storage unavailable. Please retry." });
  }
}
