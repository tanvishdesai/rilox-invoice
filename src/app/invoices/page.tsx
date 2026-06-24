"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { AppSettings } from "@/lib/types";
import { loadSettings, loadInvoices, deleteInvoiceRecord, type SavedInvoice } from "@/lib/storage";
import { computeTotals } from "@/lib/gst";
import { formatINR } from "@/lib/numberToWords";
import { InvoicePreview } from "@/components/InvoicePreview";

export default function InvoicesPage() {
  const [mounted, setMounted] = useState(false);
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [list, setList] = useState<SavedInvoice[]>([]);
  const [selected, setSelected] = useState<SavedInvoice | null>(null);

  useEffect(() => {
    setSettings(loadSettings());
    const items = loadInvoices();
    setList(items);
    setSelected(items[0] ?? null);
    setMounted(true);
  }, []);

  function handleDelete(id: string) {
    if (!confirm("Delete this saved invoice? (Cannot be undone)")) return;
    const next = deleteInvoiceRecord(id);
    setList(next);
    if (selected?.id === id) setSelected(next[0] ?? null);
  }

  if (!mounted || !settings) {
    return <div className="p-8 text-slate-500">Loading…</div>;
  }

  return (
    <div className="min-h-screen bg-slate-100">
      <header className="no-print sticky top-0 z-30 border-b border-slate-200 bg-white/95 px-4 py-3 backdrop-blur">
        <div className="mx-auto flex max-w-[1500px] items-center justify-between">
          <div className="text-lg font-black tracking-tight text-slate-900">
            RILOX<span className="text-red-600"> EV</span>
            <span className="ml-2 text-xs font-medium text-slate-400">Saved Invoices</span>
          </div>
          <div className="flex items-center gap-2">
            {selected && (
              <button
                onClick={() => window.print()}
                className="rounded-lg bg-red-600 px-4 py-1.5 text-sm font-semibold text-white hover:bg-red-700"
              >
                🖨 Print / Save PDF
              </button>
            )}
            <Link
              href="/"
              className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
            >
              ← New Invoice
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto grid max-w-[1500px] grid-cols-1 gap-6 p-4 lg:grid-cols-[360px_minmax(0,1fr)]">
        <div className="no-print space-y-2">
          {list.length === 0 && (
            <div className="rounded-xl border border-dashed border-slate-300 bg-white p-6 text-center text-sm text-slate-500">
              No saved invoices yet. Create one and click “Save to History”.
            </div>
          )}
          {list.map((rec) => {
            const t = computeTotals(rec);
            const active = selected?.id === rec.id;
            return (
              <button
                key={rec.id}
                onClick={() => setSelected(rec)}
                className={`w-full rounded-xl border p-3 text-left transition ${
                  active
                    ? "border-red-400 bg-red-50 ring-1 ring-red-200"
                    : "border-slate-200 bg-white hover:border-slate-300"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-800">#{rec.meta.invoiceNo}</span>
                  <span className="text-sm font-semibold text-slate-700">
                    ₹ {formatINR(t.grandTotal)}
                  </span>
                </div>
                <div className="truncate text-sm text-slate-600">{rec.buyer.name || "—"}</div>
                <div className="mt-1 flex items-center justify-between text-xs text-slate-400">
                  <span>{rec.meta.invoiceDate}</span>
                  <span
                    role="button"
                    tabIndex={0}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDelete(rec.id);
                    }}
                    className="cursor-pointer text-red-500 hover:underline"
                  >
                    Delete
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        <div>
          {selected ? (
            <div className="overflow-x-auto rounded-xl bg-slate-200 p-3 print:bg-white print:p-0">
              <div id="invoice-print-area" className="mx-auto bg-white p-4 shadow-lg print:shadow-none">
                <InvoicePreview invoice={selected} settings={settings} />
              </div>
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-400">
              Select an invoice to preview.
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
