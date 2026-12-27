import { validate, types } from "./validation.mjs";
export async function route(method, url, body, store) {
  const path = url.pathname;
  if (path === "/api/login" && method === "POST") {
    return body?.email === "demo@ventureflow.test" &&
      body.password === "Explore24!"
      ? [200, { ok: true }]
      : [401, { error: "Check your email and password." }];
  }
  if (path === "/api/deals" && method === "GET") {
    const filters = url.searchParams.getAll("type");
    if (filters.length > 1 || (filters.length && !types.includes(filters[0])))
      return [400, { error: "Unknown funding type." }];
    const rows = await store.list();
    return [200, rows.filter((d) => !filters.length || d.type === filters[0])];
  }
  if (path === "/api/deals" && method === "POST") {
    const data = validate(body);
    return typeof data === "string"
      ? [422, { error: data }]
      : [201, await store.insert(data)];
  }
  return [404, { error: "Unknown API route." }];
}
