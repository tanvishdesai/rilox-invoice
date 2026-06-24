"use client";

import { useRef } from "react";
import type { AppSettings } from "@/lib/types";
import { buildBackup, restoreBackup, type BackupBundle } from "@/lib/storage";

const inputCls =
  "w-full rounded-md border border-slate-300 px-2.5 py-1.5 text-sm text-slate-900 outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100";
const labelCls = "mb-1 block text-xs font-medium text-slate-600";

function F({
  label,
  value,
  onChange,
  type = "text",
}: {
  label: string;
  value: string | number;
  onChange: (v: string) => void;
  type?: string;
}) {
  return (
    <div>
      <label className={labelCls}>{label}</label>
      <input type={type} value={value} onChange={(e) => onChange(e.target.value)} className={inputCls} />
    </div>
  );
}

export function SettingsPanel({
  settings,
  onChange,
  onClose,
}: {
  settings: AppSettings;
  onChange: (s: AppSettings) => void;
  onClose: () => void;
}) {
  const fileRef = useRef<HTMLInputElement>(null);

  function set<K extends keyof AppSettings>(key: K, value: AppSettings[K]) {
    onChange({ ...settings, [key]: value });
  }

  function exportBackup() {
    const bundle = buildBackup();
    const blob = new Blob([JSON.stringify(bundle, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `rilox-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function importBackup(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const bundle = JSON.parse(String(reader.result)) as BackupBundle;
        restoreBackup(bundle);
        alert("Backup restored. Reloading…");
        window.location.reload();
      } catch (err) {
        alert("Could not restore: " + (err as Error).message);
      }
    };
    reader.readAsText(file);
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/40" onClick={onClose}>
      <div
        className="h-full w-full max-w-md overflow-y-auto bg-slate-50 p-5 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-800">Settings</h2>
          <button onClick={onClose} className="text-sm text-slate-500 hover:text-slate-800">
            ✕ Close
          </button>
        </div>

        <div className="space-y-5">
          <fieldset className="rounded-xl border border-slate-200 bg-white p-4">
            <legend className="px-1 text-xs font-bold uppercase text-slate-500">Seller</legend>
            <div className="space-y-3">
              <F label="Name" value={settings.seller.name} onChange={(v) => set("seller", { ...settings.seller, name: v })} />
              <F label="Brand" value={settings.seller.brand} onChange={(v) => set("seller", { ...settings.seller, brand: v })} />
              <div>
                <label className={labelCls}>Address</label>
                <textarea
                  className={`${inputCls} resize-y`}
                  rows={3}
                  value={settings.seller.addressLines}
                  onChange={(e) => set("seller", { ...settings.seller, addressLines: e.target.value })}
                />
              </div>
              <F label="GSTIN/UIN" value={settings.seller.gstin} onChange={(v) => set("seller", { ...settings.seller, gstin: v })} />
              <div className="grid grid-cols-2 gap-3">
                <F label="State Name" value={settings.seller.stateName} onChange={(v) => set("seller", { ...settings.seller, stateName: v })} />
                <F label="State Code" value={settings.seller.stateCode} onChange={(v) => set("seller", { ...settings.seller, stateCode: v })} />
              </div>
            </div>
          </fieldset>

          <fieldset className="rounded-xl border border-slate-200 bg-white p-4">
            <legend className="px-1 text-xs font-bold uppercase text-slate-500">Bank Details</legend>
            <div className="space-y-3">
              <F label="A/c Holder" value={settings.bank.holder} onChange={(v) => set("bank", { ...settings.bank, holder: v })} />
              <F label="Bank Name" value={settings.bank.bankName} onChange={(v) => set("bank", { ...settings.bank, bankName: v })} />
              <F label="A/c No." value={settings.bank.accountNo} onChange={(v) => set("bank", { ...settings.bank, accountNo: v })} />
              <div className="grid grid-cols-2 gap-3">
                <F label="Branch" value={settings.bank.branch} onChange={(v) => set("bank", { ...settings.bank, branch: v })} />
                <F label="IFSC" value={settings.bank.ifsc} onChange={(v) => set("bank", { ...settings.bank, ifsc: v })} />
              </div>
            </div>
          </fieldset>

          <fieldset className="rounded-xl border border-slate-200 bg-white p-4">
            <legend className="px-1 text-xs font-bold uppercase text-slate-500">UPI (QR)</legend>
            <div className="space-y-3">
              <F label="UPI ID" value={settings.upi.id} onChange={(v) => set("upi", { ...settings.upi, id: v })} />
              <F label="Payee Name" value={settings.upi.payeeName} onChange={(v) => set("upi", { ...settings.upi, payeeName: v })} />
              <p className="text-xs text-slate-400">
                e.g. <code>marutenterprise@okhdfcbank</code>. The QR encodes the invoice total for scan-to-pay.
              </p>
            </div>
          </fieldset>

          <fieldset className="rounded-xl border border-slate-200 bg-white p-4">
            <legend className="px-1 text-xs font-bold uppercase text-slate-500">Numbering</legend>
            <div className="grid grid-cols-2 gap-3">
              <F
                label="Next Invoice No."
                type="number"
                value={settings.nextInvoiceNumber}
                onChange={(v) => set("nextInvoiceNumber", Number(v) || 1)}
              />
              <F
                label="Zero padding"
                type="number"
                value={settings.invoicePadding}
                onChange={(v) => set("invoicePadding", Number(v) || 1)}
              />
            </div>
            <p className="mt-2 text-xs text-slate-400">
              Auto-increments each time you save an invoice. Adjust if it ever drifts.
            </p>
          </fieldset>

          <fieldset className="rounded-xl border border-slate-200 bg-white p-4">
            <legend className="px-1 text-xs font-bold uppercase text-slate-500">Backup</legend>
            <p className="mb-3 text-xs text-slate-500">
              Invoice history is stored in this browser. Export regularly to keep a safe copy.
            </p>
            <div className="flex gap-2">
              <button
                onClick={exportBackup}
                className="flex-1 rounded-lg bg-slate-800 px-3 py-2 text-sm font-medium text-white hover:bg-slate-700"
              >
                Export backup
              </button>
              <button
                onClick={() => fileRef.current?.click()}
                className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
              >
                Import backup
              </button>
              <input ref={fileRef} type="file" accept="application/json" hidden onChange={importBackup} />
            </div>
          </fieldset>
        </div>
      </div>
    </div>
  );
}
