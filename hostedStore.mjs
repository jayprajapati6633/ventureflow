import { getStore } from "@netlify/blobs";
import { samples } from "./examples.mjs";
const deals = () =>
  getStore({ name: "ventureflow-deals", consistency: "strong" });
export async function insert(data) {
  const id = Date.now() + "-" + crypto.randomUUID();
  const row = { ...data, id };
  await deals().setJSON(id, row);
  return row;
}
export async function list() {
  const store = deals();
  const { blobs } = await store.list();
  const rows = await Promise.all(
    blobs.map(({ key }) => store.get(key, { type: "json" })),
  );
  return [
    ...rows.filter(Boolean).sort((a, b) => b.id.localeCompare(a.id)),
    ...samples,
  ];
}
