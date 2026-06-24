import type { AppSettings, Invoice } from "./types";
import { DEFAULT_SETTINGS } from "./defaults";

const SETTINGS_KEY = "rilox.settings.v1";
const INVOICES_KEY = "rilox.invoices.v1";

export interface SavedInvoice extends Invoice {
  id: string;
  savedAt: number;
}

function isBrowser(): boolean {
  return typeof window !== "undefined";
}

// ----------------------------- Settings ------------------------------------

export function loadSettings(): AppSettings {
  if (!isBrowser()) return DEFAULT_SETTINGS;
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<AppSettings>;
    // Deep-merge so new default fields survive older saved settings.
    return {
      ...DEFAULT_SETTINGS,
      ...parsed,
      seller: { ...DEFAULT_SETTINGS.seller, ...(parsed.seller ?? {}) },
      bank: { ...DEFAULT_SETTINGS.bank, ...(parsed.bank ?? {}) },
      upi: { ...DEFAULT_SETTINGS.upi, ...(parsed.upi ?? {}) },
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: AppSettings): void {
  if (!isBrowser()) return;
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}

// ----------------------------- Invoices ------------------------------------

export function loadInvoices(): SavedInvoice[] {
  if (!isBrowser()) return [];
  try {
    const raw = localStorage.getItem(INVOICES_KEY);
    if (!raw) return [];
    const list = JSON.parse(raw) as SavedInvoice[];
    return Array.isArray(list) ? list.sort((a, b) => b.savedAt - a.savedAt) : [];
  } catch {
    return [];
  }
}

export function saveInvoiceRecord(invoice: Invoice): SavedInvoice {
  const list = loadInvoices();
  const record: SavedInvoice = {
    ...invoice,
    id: `${invoice.meta.invoiceNo}-${Date.now()}`,
    savedAt: Date.now(),
  };
  list.unshift(record);
  if (isBrowser()) localStorage.setItem(INVOICES_KEY, JSON.stringify(list));
  return record;
}

export function deleteInvoiceRecord(id: string): SavedInvoice[] {
  const list = loadInvoices().filter((r) => r.id !== id);
  if (isBrowser()) localStorage.setItem(INVOICES_KEY, JSON.stringify(list));
  return list;
}

export function replaceAllInvoices(list: SavedInvoice[]): void {
  if (isBrowser()) localStorage.setItem(INVOICES_KEY, JSON.stringify(list));
}

// ------------------------- Backup (export/import) --------------------------

export interface BackupBundle {
  type: "rilox-invoice-backup";
  version: 1;
  exportedAt: number;
  settings: AppSettings;
  invoices: SavedInvoice[];
}

export function buildBackup(): BackupBundle {
  return {
    type: "rilox-invoice-backup",
    version: 1,
    exportedAt: Date.now(),
    settings: loadSettings(),
    invoices: loadInvoices(),
  };
}

export function restoreBackup(bundle: BackupBundle): void {
  if (bundle?.type !== "rilox-invoice-backup") {
    throw new Error("Not a valid Rilox backup file.");
  }
  saveSettings(bundle.settings);
  replaceAllInvoices(bundle.invoices ?? []);
}
