import test from "node:test";
import assert from "node:assert/strict";
import api from "./netlify/functions/api.mjs";
const send = (path, body) =>
  api(new Request("https://example.org/api/" + path, { method: "POST", body }));
test("Netlify adapter checks credentials and rejects bad input before storage", async () => {
  assert.equal(
    (
      await send(
        "login",
        JSON.stringify({
          email: "demo@ventureflow.test",
          password: "Explore24!",
        }),
      )
    ).status,
    200,
  );
  assert.equal((await send("deals", "{")).status, 400);
  assert.equal((await send("deals", "{}")).status, 422);
  assert.equal((await send("deals", "a".repeat(8193))).status, 413);
});
