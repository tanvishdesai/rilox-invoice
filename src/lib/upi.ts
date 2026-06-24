import type { UpiConfig } from "./types";

/** Build a UPI deep-link string suitable for encoding into a QR code. */
export function buildUpiString(upi: UpiConfig, amount?: number, note?: string): string | null {
  const pa = (upi.id || "").trim();
  if (!pa) return null;
  const params = new URLSearchParams();
  params.set("pa", pa);
  if (upi.payeeName) params.set("pn", upi.payeeName);
  if (amount && amount > 0) params.set("am", amount.toFixed(2));
  params.set("cu", "INR");
  if (note) params.set("tn", note);
  return `upi://pay?${params.toString()}`;
}
