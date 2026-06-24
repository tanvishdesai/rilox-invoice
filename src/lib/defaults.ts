import type { AppSettings, Invoice, InvoiceItem, Party } from "./types";

// ---------------------------------------------------------------------------
// Fixed business details for MARUT ENTERPRISE (Rilox EV dealer, Ahmedabad).
// These come from the reference tax invoice + the dealership brochure and can
// be edited by the owner in Settings (persisted in the browser).
// ---------------------------------------------------------------------------

export const DEFAULT_SETTINGS: AppSettings = {
  seller: {
    name: "MARUT ENTERPRISE",
    brand: "RILOX EV",
    addressLines:
      "Shop No. 2, Bhavan Chamber,\nNr. Zaveri Vad Bus Stop, Relief Road,\nAhmedabad, Gujarat - 380001",
    gstin: "24AAJPU2978E1ZD",
    stateName: "Gujarat",
    stateCode: "24",
    declaration:
      "We declare that this invoice shows the actual price of the goods described and that all particulars are true and correct.",
  },
  bank: {
    holder: "MARUT ENTERPRISE",
    bankName: "South Indian Bank",
    accountNo: "0179073000010891",
    ifsc: "SIBL0000179",
    branch: "Ashram Road",
  },
  upi: {
    id: "",
    payeeName: "MARUT ENTERPRISE",
  },
  nextInvoiceNumber: 6,
  invoicePadding: 2,
};

export const STATE_CODE = "24"; // Gujarat

// Rilox EV model presets. Selecting one pre-fills description/HSN; the owner
// still types the per-unit price and the vehicle-specific serial numbers.
export interface ProductPreset {
  label: string;
  description: string;
  hsn: string;
  batterySpec: string;
  chargerSpec: string;
  defaultRate: number;
  warranty: string;
}

export const WARRANTY_TEXT =
  "MOTOR WARRANTY - 1 YEAR\nCONTROLLER WARRANTY - 1 YEAR\nBATTERY - 2+1 YEAR AS PER ONE WARRANTY\nCHARGER - 1 YEAR\nWATER DAMAGE DOES NOT COVER WARRANTY";

export const PRODUCT_PRESETS: ProductPreset[] = [
  {
    label: "E BIKE SPARK",
    description: "E BIKE SPARK",
    hsn: "87119091",
    batterySpec: "48V 27 AH",
    chargerSpec: "10 AMP CHARGER",
    defaultRate: 55500,
    warranty: WARRANTY_TEXT,
  },
  {
    label: "RILOX SPARK ELITE",
    description: "RILOX SPARK ELITE",
    hsn: "87119091",
    batterySpec: "60V 30 AH",
    chargerSpec: "10 AMP CHARGER",
    defaultRate: 0,
    warranty: WARRANTY_TEXT,
  },
  {
    label: "RILOX BIJLI",
    description: "RILOX BIJLI",
    hsn: "87119091",
    batterySpec: "60V 30 AH",
    chargerSpec: "10 AMP CHARGER",
    defaultRate: 0,
    warranty: WARRANTY_TEXT,
  },
  {
    label: "RILOX TRIO (E-RICKSHAW)",
    description: "RILOX TRIO (E-RICKSHAW)",
    hsn: "87038040",
    batterySpec: "60V 100 AH",
    chargerSpec: "15 AMP CHARGER",
    defaultRate: 0,
    warranty: WARRANTY_TEXT,
  },
  {
    label: "RILOX CARGO LOADER",
    description: "RILOX CARGO LOADER",
    hsn: "87038040",
    batterySpec: "60V 110 AH",
    chargerSpec: "15 AMP CHARGER",
    defaultRate: 0,
    warranty: WARRANTY_TEXT,
  },
];

export function uid(): string {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
}

export function emptyParty(): Party {
  return {
    name: "",
    addressLines: "",
    gstin: "",
    stateName: "Gujarat",
    stateCode: STATE_CODE,
  };
}

export function newItem(): InvoiceItem {
  return {
    id: uid(),
    description: "E BIKE SPARK",
    hsn: "87119091",
    quantity: 1,
    rate: 0,
    per: "pcs",
    chassisNo: "",
    motorNo: "",
    controllerNo: "",
    batteryNo: "",
    chargerNo: "",
    batterySpec: "48V 27 AH",
    chargerSpec: "10 AMP CHARGER",
    warranty: WARRANTY_TEXT,
  };
}

function todayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

export function newInvoice(settings: AppSettings): Invoice {
  const padded = String(settings.nextInvoiceNumber).padStart(settings.invoicePadding, "0");
  return {
    meta: {
      invoiceNo: padded,
      invoiceDate: todayISO(),
      modeOfPayment: "",
      deliveryNote: "",
      referenceNo: "",
      buyersOrderNo: "",
      buyersOrderDate: "",
      dispatchDocNo: "",
      dispatchedThrough: "",
      destination: "",
      ewayBillNo: "",
    },
    taxMode: "intra",
    gstRate: 5,
    consigneeSameAsBuyer: true,
    buyer: emptyParty(),
    consignee: emptyParty(),
    items: [newItem()],
    notes: "",
  };
}
