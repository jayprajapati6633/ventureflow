import { samples } from "./examples.mjs";
import { DatabaseSync } from "node:sqlite";
const db = new DatabaseSync(process.env.DB_PATH || "deals.sqlite");
db.exec(
  "CREATE TABLE IF NOT EXISTS deals(id INTEGER PRIMARY KEY, data TEXT NOT NULL)",
);
export function list() {
  return db
    .prepare("SELECT * FROM deals ORDER BY id DESC")
    .all()
    .map(({ id, data }) => ({ ...JSON.parse(data), id }));
}
export function insert(data) {
  return {
    ...data,
    id: db
      .prepare("INSERT INTO deals(data) VALUES (?)")
      .run(JSON.stringify(data)).lastInsertRowid,
  };
}
if (!db.prepare("SELECT 1 FROM deals LIMIT 1").get()) {
  for (const { id, ...data } of [...samples].reverse()) insert(data);
}
