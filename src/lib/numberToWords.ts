// Indian-system number-to-words and currency formatting

const ONES = [
  "",
  "One",
  "Two",
  "Three",
  "Four",
  "Five",
  "Six",
  "Seven",
  "Eight",
  "Nine",
  "Ten",
  "Eleven",
  "Twelve",
  "Thirteen",
  "Fourteen",
  "Fifteen",
  "Sixteen",
  "Seventeen",
  "Eighteen",
  "Nineteen",
];

const TENS = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];

export function twoDigitWords(n: number): string {
  if (n < 20) return ONES[n];
  const t = Math.floor(n / 10);
  const o = n % 10;
  return TENS[t] + (o ? " " + ONES[o] : "");
}

function threeDigitWords(n: number): string {
  const h = Math.floor(n / 100);
  const r = n % 100;
  let s = "";
  if (h) s += ONES[h] + " Hundred";
  if (r) s += (h ? " " : "") + twoDigitWords(r);
  return s;
}

/** Convert a non-negative integer to words using the Indian numbering system. */
export function numberToWordsIndian(num: number): string {
  let n = Math.floor(num);
  if (n === 0) return "Zero";

  let words = "";
  const crore = Math.floor(n / 10000000);
  n %= 10000000;
  const lakh = Math.floor(n / 100000);
  n %= 100000;
  const thousand = Math.floor(n / 1000);
  n %= 1000;
  const rest = n;

  if (crore) words += numberToWordsIndian(crore) + " Crore ";
  if (lakh) words += twoDigitWords(lakh) + " Lakh ";
  if (thousand) words += twoDigitWords(thousand) + " Thousand ";
  if (rest) words += threeDigitWords(rest) + " ";

  return words.trim();
}

/** Format a number with Indian digit grouping and two decimals, e.g. 58275 -> "58,275.00". */
export function formatINR(amount: number): string {
  return (amount ?? 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

/** Full rupees-in-words string, e.g. "INR Fifty Eight Thousand Two Hundred Seventy Five Rupees Only". */
export function rupeesInWords(amount: number): string {
  const rupees = Math.floor(amount + 1e-9);
  const paise = Math.round((amount - rupees) * 100);
  let s = "INR " + numberToWordsIndian(rupees) + " Rupees";
  if (paise > 0) s += " and " + twoDigitWords(paise) + " Paise";
  return s + " Only";
}
