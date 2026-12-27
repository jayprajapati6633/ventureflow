export function moneyError(name, value) {
  if (
    name === "amount" &&
    (!/^\d+$/.test(value) || +value < 1000 || +value > 1e9)
  )
    return "Use whole rupees from ₹1,000 to ₹1,00,00,00,000.";
  if (
    name === "equity" &&
    (!/^(?:\d+|\d*\.\d{1,2})$/.test(value) || +value < 0.01 || +value > 100)
  )
    return "Use 0.01% to 100% with up to two decimal places.";
  return "";
}
export function valuation(type, amount, equity) {
  if (
    type !== "Equity" ||
    moneyError("amount", amount) ||
    moneyError("equity", equity)
  )
    return null;
  // Convert the stake to basis points before rounding to the nearest rupee.
  return Math.round(
    (Number(amount) * 10000) / Math.round(Number(equity) * 100),
  );
}
export function identity(company) {
  const parts = company
    .trim()
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .split(/[^\p{L}\p{N}\p{M}]+/u)
    .filter(Boolean);
  const glyphs = new Intl.Segmenter(undefined, { granularity: "grapheme" });
  const letters = parts.flatMap((p) =>
    [...glyphs.segment(p)]
      .slice(0, parts.length > 1 ? 1 : 2)
      .map((s) => s.segment),
  );
  const hue = Array.from(company.toLowerCase()).reduce(
    (h, c) => (h * 31 + c.codePointAt(0)) % 360,
    0,
  );
  return { hue, initials: letters.slice(0, 2).join("").toUpperCase() || "V" };
}
