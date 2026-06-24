"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { AppSettings, Invoice } from "@/lib/types";
import { newInvoice } from "@/lib/defaults";
import { loadSettings, saveSettings, saveInvoiceRecord } from "@/lib/storage";
import { computeTotals } from "@/lib/gst";
import { formatINR } from "@/lib/numberToWords";
import { InvoiceForm } from "@/components/InvoiceForm";
import { InvoicePreview } from "@/components/InvoicePreview";
import { SettingsPanel } from "@/components/SettingsPanel";

export default function HomePage() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [invoice, setInvoice] = useState<Invoice | null>(null);
  const [showSettings, setShowSettings] = useState(false);
  const [toast, setToast] = useState("");

  useEffect(() => {
    const s = loadSettings();
    setSettings(s);
    setInvoice(newInvoice(s));
    setMounted(true);
  }, []);

  function updateSettings(s: AppSettings) {
    setSettings(s);
    saveSettings(s);
  }

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(""), 2500);
  }

  function handlePrint() {
    window.print();
  }

  function handleSave() {
    if (!invoice || !settings) return;
    if (!invoice.buyer.name.trim()) {
      showToast("Enter the buyer name before saving.");
      return;
    }
    saveInvoiceRecord({ ...invoice, createdAt: Date.now() });
    const nextNum = settings.nextInvoiceNumber + 1;
    const nextSettings = { ...settings, nextInvoiceNumber: nextNum };
    updateSettings(nextSettings);
    setInvoice(newInvoice(nextSettings));
    showToast(
      `Saved invoice ${invoice.meta.invoiceNo}. Next: ${String(nextNum).padStart(
        nextSettings.invoicePadding,
        "0",
      )}.`,
    );
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleNew() {
    if (!settings) return;
    setInvoice(newInvoice(settings));
    showToast("New blank invoice.");
  }

  async function handleLogout() {
    await fetch("/api/logout", { method: "POST" });
    router.replace("/login");
    router.refresh();
  }

  if (!mounted || !settings || !invoice) {
    return <div className="p-8 text-slate-500">Loading…</div>;
  }

  const totals = computeTotals(invoice);

  return (
    <div className="min-h-screen bg-slate-100">
      <header className="no-print sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-[1500px] flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div className="text-lg font-black tracking-tight text-slate-900">
            RILOX<span className="text-red-600"> EV</span>
            <span className="ml-2 text-xs font-medium text-slate-400">Invoice Generator</span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-2 hidden text-sm text-slate-500 sm:inline">
              Total:{" "}
              <span className="font-bold text-slate-800">₹ {formatINR(totals.grandTotal)}</span>
            </span>
            <Link
              href="/invoices"
              className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
            >
              History
            </Link>
            <button
              onClick={() => setShowSettings(true)}
              className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
            >
              Settings
            </button>
            <button
              onClick={handleNew}
              className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
            >
              New
            </button>
            <button
              onClick={handleSave}
              className="rounded-lg bg-slate-800 px-3 py-1.5 text-sm font-semibold text-white hover:bg-slate-700"
            >
              Save to History
            </button>
            <button
              onClick={handlePrint}
              className="rounded-lg bg-red-600 px-4 py-1.5 text-sm font-semibold text-white hover:bg-red-700"
            >
              🖨 Print / Save PDF
            </button>
            <button
              onClick={handleLogout}
              className="rounded-lg px-2 py-1.5 text-sm text-slate-400 hover:text-slate-700"
              title="Log out"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      {toast && (
        <div className="no-print fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-lg bg-slate-900 px-4 py-2 text-sm text-white shadow-lg">
          {toast}
        </div>
      )}

      <main className="mx-auto grid max-w-[1500px] grid-cols-1 gap-6 p-4 lg:grid-cols-[minmax(420px,1fr)_minmax(0,820px)]">
        <div className="no-print">
          <InvoiceForm invoice={invoice} onChange={setInvoice} />
        </div>

        <div>
          <div className="no-print mb-2 text-xs font-medium uppercase tracking-wide text-slate-400">
            Live Preview (A4)
          </div>
          <div className="overflow-x-auto rounded-xl bg-slate-200 p-3 print:bg-white print:p-0">
            <div id="invoice-print-area" className="mx-auto bg-white p-4 shadow-lg print:shadow-none">
              <InvoicePreview invoice={invoice} settings={settings} />
            </div>
          </div>
        </div>
      </main>

      {showSettings && (
        <SettingsPanel
          settings={settings}
          onChange={updateSettings}
          onClose={() => setShowSettings(false)}
        />
      )}
    </div>
  );
}
