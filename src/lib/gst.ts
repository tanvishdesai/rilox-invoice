import type { Invoice, InvoiceItem, TaxMode } from "./types";

export interface ItemTotals {
  taxable: number;
}

export interface InvoiceTotals {
  taxable: number;
  cgst: number;
  sgst: number;
  igst: number;
  totalTax: number;
  grandTotalRaw: number; // before round off
  roundOff: number; // amount added to reach nearest rupee
  grandTotal: number; // final payable, rounded to nearest rupee
  halfRate: number; // CGST/SGST rate each (e.g. 2.5)
  fullRate: number; // full GST rate (e.g. 5)
}

export function round2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

export function itemTaxable(item: InvoiceItem): number {
  return round2((Number(item.quantity) || 0) * (Number(item.rate) || 0));
}

/** Resolve whether a buyer state code makes this an intra- or inter-state supply. */
export function resolveTaxMode(sellerStateCode: string, buyerStateCode: string): TaxMode {
  const s = (sellerStateCode || "").trim();
  const b = (buyerStateCode || "").trim();
  if (!b) return "intra";
  return s === b ? "intra" : "inter";
}

export function computeTotals(invoice: Invoice): InvoiceTotals {
  const fullRate = Number(invoice.gstRate) || 0;
  const halfRate = round2(fullRate / 2);

  const taxable = round2(invoice.items.reduce((sum, it) => sum + itemTaxable(it), 0));

  let cgst = 0;
  let sgst = 0;
  let igst = 0;

  if (invoice.taxMode === "inter") {
    igst = round2((taxable * fullRate) / 100);
  } else {
    cgst = round2((taxable * halfRate) / 100);
    sgst = round2((taxable * halfRate) / 100);
  }

  const totalTax = round2(cgst + sgst + igst);
  const grandTotalRaw = round2(taxable + totalTax);
  const grandTotal = Math.round(grandTotalRaw);
  const roundOff = round2(grandTotal - grandTotalRaw);

  return {
    taxable,
    cgst,
    sgst,
    igst,
    totalTax,
    grandTotalRaw,
    roundOff,
    grandTotal,
    halfRate,
    fullRate,
  };
}
