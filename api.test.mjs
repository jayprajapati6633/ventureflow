import test from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
test("create, validate, filter and read after restart", async (t) => {
  const dir = mkdtempSync(join(tmpdir(), "ventureflow-"));
  let child, url;
  async function start() {
    child = spawn(process.execPath, ["server.mjs"], {
      env: {
        ...process.env,
        HOST: "127.0.0.1",
        PORT: "0",
        DB_PATH: join(dir, "test.db"),
      },
    });
    const [message] = await Promise.race([
      once(child.stdout, "data"),
      once(child, "exit").then(() => {
        throw Error("Server exited");
      }),
    ]);
    url =
      "http://127.0.0.1:" +
      message.toString().trim().split(" ").at(-1) +
      "/api/deals";
  }
  async function stop() {
    if (child?.kill()) await once(child, "exit");
  }
  t.after(async () => {
    await stop();
    rmSync(dir, { recursive: true, force: true });
  });
  await start();

  const post = (data) =>
    fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
  const deal = {
    company: "Test",
    founder: "Sam",
    sector: "Energy",
    pitch: "Home batteries",
    amount: 150000,
    type: "Equity",
    equity: 4,
  };

  await t.test(
    "demo credentials succeed and incorrect credentials fail",
    async () => {
      for (const [password, status] of [
        ["Explore24!", 200],
        ["wrong", 401],
      ]) {
        const r = await fetch(url.replace("/deals", "/login"), {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: "demo@ventureflow.test", password }),
        });
        assert.equal(r.status, status);
      }
    },
  );
  await t.test(
    "rejects invalid filters, unknown routes and malformed JSON",
    async () => {
      assert.equal((await fetch(url + "?type=Unknown")).status, 400);
      assert.equal((await fetch(url + "/missing")).status, 404);
      assert.equal(
        (
          await fetch(url, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: "{",
          })
        ).status,
        400,
      );
    },
  );
  await t.test(
    "all three filter results match the original six deals",
    async () => {
      const all = await (await fetch(url)).json();
      assert.equal(all.length, 6);
      for (const type of ["Equity", "Grant", "Loan"]) {
        const subset = await (await fetch(url + "?type=" + type)).json();
        assert.equal(subset.length, 2);
        assert.deepEqual(
          subset,
          all.filter((d) => d.type === type),
        );
      }
    },
  );
  await t.test("loan and grant requests persist without equity", async () => {
    for (const type of ["Grant", "Loan"]) {
      const r = await post({ ...deal, type, equity: undefined });
      assert.equal(r.status, 201);
      const row = await r.json();
      assert.equal("equity" in row, false);
      assert.deepEqual((await (await fetch(url)).json())[0], row);
    }
  });
  for (const bad of [
    {},
    { ...deal, equity: 101 },
    { ...deal, type: "Loan" },
    { ...deal, amount: -1 },
  ])
    assert.equal((await post(bad)).status, 422);
  const r = await post(deal);
  assert.equal(r.status, 201);
  const created = await r.json();
  await stop();
  await start();
  const rows = await (await fetch(url + "?type=Equity")).json();
  assert.deepEqual(rows[0], created);
  assert(rows.every((d) => d.type === "Equity"));
});
import { validate } from "./validation.mjs";
const base = {
  company: "  Sol  ",
  founder: "Anya",
  sector: "Energy",
  pitch: "Clean energy for clinics",
  amount: 1000,
  type: "Loan",
};
for (const [name, changes] of [
  ["blank company", { company: "   " }],
  ["multiline pitch", { pitch: "a\nb" }],
  ["141-character pitch", { pitch: "a".repeat(141) }],
  ["unknown funding type", { type: "Other" }],
  ["fractional rupees", { amount: 1000.5 }],
  ["amount below minimum", { amount: 999 }],
  ["amount above maximum", { amount: 1000000001 }],
  ["missing equity percentage", { type: "Equity" }],
  ["excess equity precision", { type: "Equity", equity: 1.001 }],
  ["zero equity", { type: "Equity", equity: 0 }],
  ["equity on a grant", { type: "Grant", equity: 2 }],
])
  test("rejects " + name, () =>
    assert.equal(typeof validate({ ...base, ...changes }), "string"),
  );
test("trims whitespace and excludes unexpected fields", () => {
  assert.deepEqual(validate({ ...base, id: 42 }), { ...base, company: "Sol" });
});
test("accepts boundary amounts and equity percentages", () => {
  for (const amount of [1000, 1e9])
    for (const equity of [0.01, 100]) {
      const result = validate({ ...base, amount, type: "Equity", equity });
      assert.equal(result.amount, amount);
      assert.equal(result.equity, equity);
    }
});
