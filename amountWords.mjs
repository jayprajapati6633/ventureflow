const units =
  "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split(
    " ",
  );
const tens = [
  "",
  "",
  "twenty",
  "thirty",
  "forty",
  "fifty",
  "sixty",
  "seventy",
  "eighty",
  "ninety",
];
function words(n) {
  if (n < 20) return units[n];
  if (n < 100)
    return tens[Math.floor(n / 10)] + (n % 10 ? "-" + units[n % 10] : "");
  for (const [scale, label] of [
    [10000000, "crore"],
    [100000, "lakh"],
    [1000, "thousand"],
    [100, "hundred"],
  ]) {
    if (n >= scale)
      return (
        words(Math.floor(n / scale)) +
        " " +
        label +
        (n % scale ? " " + words(n % scale) : "")
      );
  }
}
export function amountWords(value) {
  const n = Number(value);
  if (!Number.isSafeInteger(n) || n < 0 || n > 1e9) return "";
  const text = words(n);
  return text[0].toUpperCase() + text.slice(1);
}
