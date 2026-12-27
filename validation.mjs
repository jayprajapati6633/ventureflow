export const types = ["Equity", "Loan", "Grant"];
export const fields = {
  company: ["Company", 60],
  founder: ["Founder", 60],
  sector: ["Sector", 35],
  pitch: ["One-line pitch", 140],
};
export function validate(body) {
  const deal = {};
  for (const [key, [label, max]] of Object.entries(fields)) {
    const v = body?.[key];
    if (
      typeof v !== "string" ||
      !v.trim() ||
      v.length > max ||
      /[\r\n]/.test(v)
    )
      return label + " must contain 1–" + max + " characters on one line.";
    deal[key] = v.trim();
  }
  const { amount, type, equity } = body;
  if (!types.includes(type)) return "Choose a funding type.";
  if (!Number.isSafeInteger(amount) || amount < 1000 || amount > 1e9)
    return "Enter whole rupees between ₹1,000 and ₹1,00,00,00,000.";
  if (type === "Equity") {
    if (
      !Number.isFinite(equity) ||
      equity < 0.01 ||
      equity > 100 ||
      Number(equity.toFixed(2)) !== equity
    )
      return "Enter 0.01–100% equity with up to two decimal places.";
    deal.equity = equity;
  } else if (equity != null) return "Only equity deals can offer shares.";
  return { ...deal, amount, type };
}
