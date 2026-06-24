"use client";

import type { Invoice, InvoiceItem, Party } from "@/lib/types";
import { PRODUCT_PRESETS, newItem, uid } from "@/lib/defaults";
import { resolveTaxMode } from "@/lib/gst";

const inputCls =
  "w-full rounded-md border border-slate-300 px-2.5 py-1.5 text-sm text-slate-900 outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100";
const labelCls = "mb-1 block text-xs font-medium text-slate-600";

function Field({
  label,
  value,
  onChange,
  type = "text",
  placeholder,
}: {
  label: string;
  value: string | number;
  onChange: (v: string) => void;
  type?: string;
  placeholder?: string;
}) {
  return (
    <div>
      <label className={labelCls}>{label}</label>
      <input
        type={type}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className={inputCls}
      />
    </div>
  );
}

function Area({
  label,
  value,
  onChange,
  rows = 3,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  rows?: number;
}) {
  return (
    <div>
      <label className={labelCls}>{label}</label>
      <textarea
        value={value}
        rows={rows}
        onChange={(e) => onChange(e.target.value)}
        className={`${inputCls} resize-y`}
      />
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <h3 className="mb-3 text-sm font-bold uppercase tracking-wide text-slate-700">{title}</h3>
      {children}
    </section>
  );
}

export function InvoiceForm({
  invoice,
  onChange,
}: {
  invoice: Invoice;
  onChange: (inv: Invoice) => void;
}) {
  function patch(p: Partial<Invoice>) {
    onChange({ ...invoice, ...p });
  }
  function patchMeta(p: Partial<Invoice["meta"]>) {
    onChange({ ...invoice, meta: { ...invoice.meta, ...p } });
  }
  function patchParty(key: "buyer" | "consignee", p: Partial<Party>) {
    const next = { ...invoice[key], ...p } as Party;
    const updated = { ...invoice, [key]: next } as Invoice;
    // Auto-detect intra/inter when buyer state code changes.
    if (key === "buyer" && p.stateCode !== undefined) {
      updated.taxMode = resolveTaxMode("24", p.stateCode);
    }
    onChange(updated);
  }
  function patchItem(id: string, p: Partial<InvoiceItem>) {
    onChange({
      ...invoice,
      items: invoice.items.map((it) => (it.id === id ? { ...it, ...p } : it)),
    });
  }
  function applyPreset(id: string, presetLabel: string) {
    const preset = PRODUCT_PRESETS.find((p) => p.label === presetLabel);
    if (!preset) return;
    patchItem(id, {
      description: preset.description,
      hsn: preset.hsn,
      batterySpec: preset.batterySpec,
      chargerSpec: preset.chargerSpec,
      warranty: preset.warranty,
      rate: preset.defaultRate || invoice.items.find((i) => i.id === id)?.rate || 0,
    });
  }
  function addItem() {
    onChange({ ...invoice, items: [...invoice.items, { ...newItem(), id: uid() }] });
  }
  function removeItem(id: string) {
    if (invoice.items.length <= 1) return;
    onChange({ ...invoice, items: invoice.items.filter((it) => it.id !== id) });
  }

  return (
    <div className="space-y-4">
      <Section title="Invoice Details">
        <div className="grid grid-cols-2 gap-3">
          <Field
            label="Invoice No."
            value={invoice.meta.invoiceNo}
            onChange={(v) => patchMeta({ invoiceNo: v })}
          />
          <Field
            label="Invoice Date"
            type="date"
            value={invoice.meta.invoiceDate}
            onChange={(v) => patchMeta({ invoiceDate: v })}
          />
          <Field
            label="Mode / Terms of Payment"
            value={invoice.meta.modeOfPayment}
            onChange={(v) => patchMeta({ modeOfPayment: v })}
            placeholder="Cash / UPI / Finance"
          />
          <Field
            label="e-Way Bill No."
            value={invoice.meta.ewayBillNo}
            onChange={(v) => patchMeta({ ewayBillNo: v })}
          />
          <Field
            label="Buyer's Order No."
            value={invoice.meta.buyersOrderNo}
            onChange={(v) => patchMeta({ buyersOrderNo: v })}
          />
          <Field
            label="Destination"
            value={invoice.meta.destination}
            onChange={(v) => patchMeta({ destination: v })}
          />
        </div>
      </Section>

      <Section title="Buyer (Bill to)">
        <div className="grid grid-cols-2 gap-3">
          <div className="col-span-2">
            <Field
              label="Name"
              value={invoice.buyer.name}
              onChange={(v) => patchParty("buyer", { name: v })}
              placeholder="Customer / firm name"
            />
          </div>
          <div className="col-span-2">
            <Area
              label="Address"
              value={invoice.buyer.addressLines}
              onChange={(v) => patchParty("buyer", { addressLines: v })}
              rows={2}
            />
          </div>
          <Field
            label="GSTIN/UIN (optional)"
            value={invoice.buyer.gstin}
            onChange={(v) => patchParty("buyer", { gstin: v })}
          />
          <Field
            label="State Name"
            value={invoice.buyer.stateName}
            onChange={(v) => patchParty("buyer", { stateName: v })}
          />
          <Field
            label="State Code"
            value={invoice.buyer.stateCode}
            onChange={(v) => patchParty("buyer", { stateCode: v })}
          />
          <div className="flex items-end">
            <span className="text-xs text-slate-500">
              Tax type:{" "}
              <span className="font-semibold text-slate-700">
                {invoice.taxMode === "inter" ? "IGST (inter-state)" : "CGST + SGST (intra-state)"}
              </span>
            </span>
          </div>
        </div>
      </Section>

      <Section title="Consignee (Ship to)">
        <label className="mb-3 flex items-center gap-2 text-sm text-slate-700">
          <input
            type="checkbox"
            checked={invoice.consigneeSameAsBuyer}
            onChange={(e) => patch({ consigneeSameAsBuyer: e.target.checked })}
            className="h-4 w-4 accent-red-600"
          />
          Same as buyer
        </label>
        {!invoice.consigneeSameAsBuyer && (
          <div className="grid grid-cols-2 gap-3">
            <div className="col-span-2">
              <Field
                label="Name"
                value={invoice.consignee.name}
                onChange={(v) => patchParty("consignee", { name: v })}
              />
            </div>
            <div className="col-span-2">
              <Area
                label="Address"
                value={invoice.consignee.addressLines}
                onChange={(v) => patchParty("consignee", { addressLines: v })}
                rows={2}
              />
            </div>
            <Field
              label="GSTIN/UIN"
              value={invoice.consignee.gstin}
              onChange={(v) => patchParty("consignee", { gstin: v })}
            />
            <Field
              label="State Name"
              value={invoice.consignee.stateName}
              onChange={(v) => patchParty("consignee", { stateName: v })}
            />
            <Field
              label="State Code"
              value={invoice.consignee.stateCode}
              onChange={(v) => patchParty("consignee", { stateCode: v })}
            />
          </div>
        )}
      </Section>

      <Section title="Vehicles / Items">
        <div className="space-y-4">
          {invoice.items.map((it, idx) => (
            <div key={it.id} className="rounded-lg border border-slate-200 bg-slate-50 p-3">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-sm font-semibold text-slate-700">Item {idx + 1}</span>
                {invoice.items.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeItem(it.id)}
                    className="text-xs font-medium text-red-600 hover:underline"
                  >
                    Remove
                  </button>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="col-span-2">
                  <label className={labelCls}>Model preset</label>
                  <select
                    className={inputCls}
                    value={PRODUCT_PRESETS.find((p) => p.label === it.description)?.label ?? ""}
                    onChange={(e) => applyPreset(it.id, e.target.value)}
                  >
                    <option value="">— choose to autofill —</option>
                    {PRODUCT_PRESETS.map((p) => (
                      <option key={p.label} value={p.label}>
                        {p.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="col-span-2">
                  <Field
                    label="Description"
                    value={it.description}
                    onChange={(v) => patchItem(it.id, { description: v })}
                  />
                </div>
                <Field label="HSN/SAC" value={it.hsn} onChange={(v) => patchItem(it.id, { hsn: v })} />
                <Field
                  label="Quantity"
                  type="number"
                  value={it.quantity}
                  onChange={(v) => patchItem(it.id, { quantity: Number(v) || 0 })}
                />
                <Field
                  label="Rate (₹, ex-GST)"
                  type="number"
                  value={it.rate}
                  onChange={(v) => patchItem(it.id, { rate: Number(v) || 0 })}
                />
                <Field label="Per" value={it.per} onChange={(v) => patchItem(it.id, { per: v })} />

                <Field
                  label="Chassis No."
                  value={it.chassisNo}
                  onChange={(v) => patchItem(it.id, { chassisNo: v })}
                />
                <Field
                  label="Motor No."
                  value={it.motorNo}
                  onChange={(v) => patchItem(it.id, { motorNo: v })}
                />
                <Field
                  label="Controller No."
                  value={it.controllerNo}
                  onChange={(v) => patchItem(it.id, { controllerNo: v })}
                />
                <Field
                  label="Battery No."
                  value={it.batteryNo}
                  onChange={(v) => patchItem(it.id, { batteryNo: v })}
                />
                <Field
                  label="Charger No."
                  value={it.chargerNo}
                  onChange={(v) => patchItem(it.id, { chargerNo: v })}
                />
                <Field
                  label="Battery Spec"
                  value={it.batterySpec}
                  onChange={(v) => patchItem(it.id, { batterySpec: v })}
                />
                <Field
                  label="Charger Spec"
                  value={it.chargerSpec}
                  onChange={(v) => patchItem(it.id, { chargerSpec: v })}
                />
                <div className="col-span-2">
                  <Area
                    label="Warranty Terms"
                    value={it.warranty}
                    onChange={(v) => patchItem(it.id, { warranty: v })}
                    rows={4}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
        <button
          type="button"
          onClick={addItem}
          className="mt-3 rounded-lg border border-dashed border-slate-400 px-3 py-2 text-sm font-medium text-slate-600 hover:border-red-400 hover:text-red-600"
        >
          + Add another vehicle
        </button>
      </Section>

      <Section title="Remarks / Notes">
        <Area
          label="Optional notes printed on the invoice"
          value={invoice.notes}
          onChange={(v) => patch({ notes: v })}
          rows={2}
        />
      </Section>
    </div>
  );
}
