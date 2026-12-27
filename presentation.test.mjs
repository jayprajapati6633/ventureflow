import test from "node:test";
import assert from "node:assert/strict";
import { valuation, identity, moneyError } from "./presentation.mjs";
test("₹25 lakh at 5% implies ₹5 crore", () =>
  assert.equal(valuation("Equity", "2500000", "5"), 50000000));
test("rounds fractional stakes to a whole rupee", () =>
  assert.equal(valuation("Equity", "1000", "7.5"), 13333));
test("supports both limits", () => {
  assert.equal(valuation("Equity", "1000000000", "0.01"), 10000000000000);
  assert.equal(valuation("Equity", "1000", "100"), 1000);
});
test("no implied valuation for loans, grants or invalid stakes", () => {
  for (const type of ["Loan", "Grant"])
    assert.equal(valuation(type, "2500000", "5"), null);
  for (const stake of ["", "0", "101", "3.123", "1e1"])
    assert.equal(valuation("Equity", "2500000", stake), null);
});
test("rejects fractional amounts and out-of-range asks", () => {
  for (const value of ["999", "1000000001", "1250.1", "", "-1"])
    assert.ok(moneyError("amount", value));
});
test("company identity stays consistent across renders", () => {
  assert.deepEqual(identity("Solara Labs"), identity("Solara Labs"));
  assert.equal(identity("HelioGrid").initials, "HG");
  assert.equal(identity("Solara Labs").initials, "SL");
});
