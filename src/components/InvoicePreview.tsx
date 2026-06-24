"use client";

import type { AppSettings, Invoice } from "@/lib/types";
import { computeTotals, itemTaxable, round2 } from "@/lib/gst";
import { formatINR, rupeesInWords } from "@/lib/numberToWords";
import { buildUpiString } from "@/lib/upi";
import { QRCode } from "./QRCode";

function Lines({ text }: { text: string }) {
  return (
    <>
      {text
        .split("\n")
        .filter((l) => l.trim().length > 0)
        .map((l, i) => (
          <div key={i}>{l}</div>
        ))}
    </>
  );
}

interface HsnGroup {
  hsn: string;
  taxable: number;
}

export function InvoicePreview({
  invoice,
  settings,
}: {
  invoice: Invoice;
  settings: AppSettings;
}) {
  const t = computeTotals(invoice);
  const { seller, bank, upi } = settings;
  const inter = invoice.taxMode === "inter";
  const totalQty = invoice.items.reduce((s, it) => s + (Number(it.quantity) || 0), 0);

  // Group taxable amounts by HSN for the tax-analysis table.
  const groups: HsnGroup[] = [];
  for (const it of invoice.items) {
    const found = groups.find((g) => g.hsn === it.hsn);
    const amt = itemTaxable(it);
    if (found) found.taxable = round2(found.taxable + amt);
    else groups.push({ hsn: it.hsn || "-", taxable: amt });
  }

  const upiStr = buildUpiString(upi, t.grandTotal, `Invoice ${invoice.meta.invoiceNo}`);
  const buyer = invoice.buyer;
  const consignee = invoice.consigneeSameAsBuyer ? invoice.buyer : invoice.consignee;

  const td = "border border-black px-1 py-0.5 align-top";
  const metaCell = "border border-black px-1 py-0.5 align-top";

  return (
    <div className="invoice-sheet bg-white text-black" style={{ fontSize: "10px", lineHeight: 1.25 }}>
      <div className="text-center font-bold uppercase tracking-wide" style={{ fontSize: "12px" }}>
        Tax Invoice
      </div>

      {/* Header: parties + meta */}
      <table className="w-full border-collapse" style={{ tableLayout: "fixed" }}>
        <tbody>
          <tr>
            {/* LEFT — seller / consignee / buyer */}
            <td className="border border-black p-0 align-top" style={{ width: "55%" }}>
              <div className="border-b border-black px-1.5 py-1">
                <div className="font-bold" style={{ fontSize: "12px" }}>
                  {seller.name}
                </div>
                {seller.brand && (
                  <div className="font-semibold text-red-700">{seller.brand} — Authorised Dealer</div>
                )}
                <Lines text={seller.addressLines} />
                <div>
                  <span className="font-semibold">GSTIN/UIN:</span> {seller.gstin}
                </div>
                <div>
                  <span className="font-semibold">State Name:</span> {seller.stateName}, Code:{" "}
                  {seller.stateCode}
                </div>
              </div>

              <div className="border-b border-black px-1.5 py-1">
                <div className="text-[9px] font-semibold text-slate-600">Consignee (Ship to)</div>
                <div className="font-bold">{consignee.name || "—"}</div>
                <Lines text={consignee.addressLines} />
                {consignee.gstin && (
                  <div>
                    <span className="font-semibold">GSTIN/UIN:</span> {consignee.gstin}
                  </div>
                )}
                <div>
                  <span className="font-semibold">State Name:</span> {consignee.stateName}, Code:{" "}
                  {consignee.stateCode}
                </div>
              </div>

              <div className="px-1.5 py-1">
                <div className="text-[9px] font-semibold text-slate-600">Buyer (Bill to)</div>
                <div className="font-bold">{buyer.name || "—"}</div>
                <Lines text={buyer.addressLines} />
                {buyer.gstin && (
                  <div>
                    <span className="font-semibold">GSTIN/UIN:</span> {buyer.gstin}
                  </div>
                )}
                <div>
                  <span className="font-semibold">State Name:</span> {buyer.stateName}, Code:{" "}
                  {buyer.stateCode}
                </div>
              </div>
            </td>

            {/* RIGHT — invoice meta grid + QR */}
            <td className="border border-black p-0 align-top" style={{ width: "45%" }}>
              <table className="w-full border-collapse">
                <tbody>
                  <MetaRow
                    l="Invoice No."
                    lv={invoice.meta.invoiceNo}
                    r="Dated"
                    rv={formatDate(invoice.meta.invoiceDate)}
                  />
                  <MetaRow
                    l="Delivery Note"
                    lv={invoice.meta.deliveryNote}
                    r="Mode/Terms of Payment"
                    rv={invoice.meta.modeOfPayment}
                  />
                  <MetaRow
                    l="Reference No. & Date"
                    lv={invoice.meta.referenceNo}
                    r="Other References"
                    rv=""
                  />
                  <MetaRow
                    l="Buyer's Order No."
                    lv={invoice.meta.buyersOrderNo}
                    r="Dated"
                    rv={formatDate(invoice.meta.buyersOrderDate)}
                  />
                  <MetaRow
                    l="Dispatch Doc No."
                    lv={invoice.meta.dispatchDocNo}
                    r="e-Way Bill No."
                    rv={invoice.meta.ewayBillNo}
                  />
                  <MetaRow
                    l="Dispatched through"
                    lv={invoice.meta.dispatchedThrough}
                    r="Destination"
                    rv={invoice.meta.destination}
                  />
                </tbody>
              </table>
              <div className="border-t border-black px-1.5 py-1 text-center">
                <div className="mb-1 text-[9px] font-semibold">
                  Scan &amp; Pay (Google Pay, PhonePe &amp; Paytm)
                </div>
                <div className="flex justify-center">
                  <QRCode value={upiStr} size={110} />
                </div>
                {upi.id && <div className="mt-1 text-[8px]">{upi.id}</div>}
              </div>
            </td>
          </tr>
        </tbody>
      </table>

      {/* Items */}
      <table className="w-full border-collapse" style={{ tableLayout: "fixed" }}>
        <thead>
          <tr className="font-semibold">
            <td className={td} style={{ width: "4%" }}>
              Sl
            </td>
            <td className={td} style={{ width: "44%" }}>
              Description of Goods
            </td>
            <td className={td} style={{ width: "11%" }}>
              HSN/SAC
            </td>
            <td className={`${td} text-center`} style={{ width: "9%" }}>
              Qty
            </td>
            <td className={`${td} text-right`} style={{ width: "12%" }}>
              Rate
            </td>
            <td className={`${td} text-center`} style={{ width: "6%" }}>
              per
            </td>
            <td className={`${td} text-right`} style={{ width: "14%" }}>
              Amount
            </td>
          </tr>
        </thead>
        <tbody>
          {invoice.items.map((it, idx) => (
            <tr key={it.id}>
              <td className={`${td} text-center`}>{idx + 1}</td>
              <td className={td}>
                <div className="font-bold">{it.description}</div>
                <div className="text-[9px]">
                  {it.chassisNo && <div>CHASSIS NO: {it.chassisNo}</div>}
                  {it.motorNo && <div>MOTOR NO: {it.motorNo}</div>}
                  {it.controllerNo && <div>CONTROLLER NO: {it.controllerNo}</div>}
                  {it.batteryNo && <div>BATTERY NO: {it.batteryNo}</div>}
                  {it.chargerNo && <div>CHARGER NO: {it.chargerNo}</div>}
                  {it.batterySpec && <div>{it.batterySpec}</div>}
                  {it.chargerSpec && <div>{it.chargerSpec}</div>}
                  {it.warranty && (
                    <div className="mt-0.5">
                      <Lines text={it.warranty} />
                    </div>
                  )}
                </div>
              </td>
              <td className={td}>{it.hsn}</td>
              <td className={`${td} text-center`}>
                {it.quantity} {it.per}
              </td>
              <td className={`${td} text-right`}>{formatINR(it.rate)}</td>
              <td className={`${td} text-center`}>{it.per}</td>
              <td className={`${td} text-right`}>{formatINR(itemTaxable(it))}</td>
            </tr>
          ))}

          {/* Tax lines */}
          {inter ? (
            <TaxLine label={`IGST @ ${t.fullRate}%`} amount={t.igst} td={td} />
          ) : (
            <>
              <TaxLine label={`CGST @ ${t.halfRate}%`} amount={t.cgst} td={td} />
              <TaxLine label={`SGST @ ${t.halfRate}%`} amount={t.sgst} td={td} />
            </>
          )}
          {t.roundOff !== 0 && <TaxLine label="Round Off" amount={t.roundOff} td={td} />}

          <tr className="font-bold">
            <td className={`${td}`}></td>
            <td className={`${td} text-right`}>Total</td>
            <td className={td}></td>
            <td className={`${td} text-center`}>{totalQty} pcs</td>
            <td className={td}></td>
            <td className={td}></td>
            <td className={`${td} text-right`}>₹ {formatINR(t.grandTotal)}</td>
          </tr>
        </tbody>
      </table>

      {/* Amount in words */}
      <table className="w-full border-collapse">
        <tbody>
          <tr>
            <td className="border border-black px-1.5 py-1">
              <span className="text-[9px] font-semibold">Amount Chargeable (in words)</span>
              <div className="font-bold uppercase">{rupeesInWords(t.grandTotal)}</div>
            </td>
            <td className="border border-black px-1.5 py-1 text-right align-bottom" style={{ width: "14%" }}>
              E. &amp; O.E
            </td>
          </tr>
        </tbody>
      </table>

      {/* Tax analysis */}
      <table className="w-full border-collapse text-center" style={{ tableLayout: "fixed" }}>
        <thead>
          <tr className="font-semibold">
            <td className={td} rowSpan={2} style={{ width: "16%" }}>
              HSN/SAC
            </td>
            <td className={td} rowSpan={2} style={{ width: "20%" }}>
              Taxable Value
            </td>
            {inter ? (
              <td className={td} colSpan={2}>
                Integrated Tax
              </td>
            ) : (
              <>
                <td className={td} colSpan={2}>
                  Central Tax
                </td>
                <td className={td} colSpan={2}>
                  State Tax
                </td>
              </>
            )}
            <td className={td} rowSpan={2} style={{ width: "18%" }}>
              Total Tax Amount
            </td>
          </tr>
          <tr className="font-semibold">
            <td className={td}>Rate</td>
            <td className={td}>Amount</td>
            {!inter && (
              <>
                <td className={td}>Rate</td>
                <td className={td}>Amount</td>
              </>
            )}
          </tr>
        </thead>
        <tbody>
          {groups.map((g, i) => {
            const gTax = inter
              ? round2((g.taxable * t.fullRate) / 100)
              : round2((g.taxable * t.halfRate) / 100);
            const total = inter ? gTax : round2(gTax * 2);
            return (
              <tr key={i}>
                <td className={td}>{g.hsn}</td>
                <td className={`${td} text-right`}>{formatINR(g.taxable)}</td>
                {inter ? (
                  <>
                    <td className={td}>{t.fullRate}%</td>
                    <td className={`${td} text-right`}>{formatINR(gTax)}</td>
                  </>
                ) : (
                  <>
                    <td className={td}>{t.halfRate}%</td>
                    <td className={`${td} text-right`}>{formatINR(gTax)}</td>
                    <td className={td}>{t.halfRate}%</td>
                    <td className={`${td} text-right`}>{formatINR(gTax)}</td>
                  </>
                )}
                <td className={`${td} text-right`}>{formatINR(total)}</td>
              </tr>
            );
          })}
          <tr className="font-bold">
            <td className={`${td} text-right`}>Total</td>
            <td className={`${td} text-right`}>{formatINR(t.taxable)}</td>
            {inter ? (
              <>
                <td className={td}></td>
                <td className={`${td} text-right`}>{formatINR(t.igst)}</td>
              </>
            ) : (
              <>
                <td className={td}></td>
                <td className={`${td} text-right`}>{formatINR(t.cgst)}</td>
                <td className={td}></td>
                <td className={`${td} text-right`}>{formatINR(t.sgst)}</td>
              </>
            )}
            <td className={`${td} text-right`}>{formatINR(t.totalTax)}</td>
          </tr>
        </tbody>
      </table>

      <table className="w-full border-collapse">
        <tbody>
          <tr>
            <td className="border border-black px-1.5 py-1">
              <span className="text-[9px] font-semibold">Tax Amount (in words):</span>{" "}
              <span className="font-semibold">{rupeesInWords(t.totalTax)}</span>
            </td>
          </tr>
        </tbody>
      </table>

      {/* Footer: declaration + bank + signatory */}
      <table className="w-full border-collapse" style={{ tableLayout: "fixed" }}>
        <tbody>
          <tr>
            <td className="border border-black px-1.5 py-1 align-top" style={{ width: "55%" }}>
              <div>
                <span className="font-semibold">Company&apos;s GSTIN/UIN:</span> {seller.gstin}
              </div>
              {invoice.notes && (
                <div className="mt-1">
                  <span className="font-semibold">Remarks:</span> {invoice.notes}
                </div>
              )}
              <div className="mt-2 text-[9px] font-semibold">Declaration</div>
              <div className="text-[9px]">{seller.declaration}</div>
            </td>
            <td className="border border-black p-0 align-top" style={{ width: "45%" }}>
              <div className="border-b border-black px-1.5 py-1">
                <div className="text-[9px] font-semibold">Company&apos;s Bank Details</div>
                <div>
                  <span className="font-semibold">A/c Holder:</span> {bank.holder}
                </div>
                <div>
                  <span className="font-semibold">Bank:</span> {bank.bankName}
                </div>
                <div>
                  <span className="font-semibold">A/c No.:</span> {bank.accountNo}
                </div>
                <div>
                  <span className="font-semibold">Branch &amp; IFSC:</span> {bank.branch} &nbsp;
                  {bank.ifsc}
                </div>
              </div>
              <div className="px-1.5 pb-6 pt-1 text-right">
                <div className="font-semibold">for {seller.name}</div>
                <div className="mt-8 text-[9px]">Authorised Signatory</div>
              </div>
            </td>
          </tr>
        </tbody>
      </table>

      <div className="mt-1 text-center text-[8px] text-slate-500">
        This is a computer-generated invoice.
      </div>
    </div>
  );
}

function MetaRow({ l, lv, r, rv }: { l: string; lv: string; r: string; rv: string }) {
  const cell = "border border-black px-1 py-0.5 align-top";
  return (
    <tr>
      <td className={cell} style={{ width: "25%" }}>
        <div className="text-[8px] text-slate-600">{l}</div>
        <div className="font-semibold">{lv || " "}</div>
      </td>
      <td className={cell} style={{ width: "25%" }}>
        <div className="text-[8px] text-slate-600">{r}</div>
        <div className="font-semibold">{rv || " "}</div>
      </td>
    </tr>
  );
}

function TaxLine({ label, amount, td }: { label: string; amount: number; td: string }) {
  return (
    <tr>
      <td className={td}></td>
      <td className={`${td} text-right italic`} colSpan={5}>
        {label}
      </td>
      <td className={`${td} text-right`}>{formatINR(amount)}</td>
    </tr>
  );
}

function formatDate(iso: string): string {
  if (!iso) return "";
  const d = new Date(iso + "T00:00:00");
  if (isNaN(d.getTime())) return iso;
  const dd = String(d.getDate()).padStart(2, "0");
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  return `${dd}-${months[d.getMonth()]}-${d.getFullYear()}`;
}
