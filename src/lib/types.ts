// Core data models for the Rilox / Marut Enterprise invoice generator

export type TaxMode = "intra" | "inter";

export interface Party {
  name: string;
  addressLines: string; // multiline free text
  gstin: string;
  stateName: string;
  stateCode: string;
}

export interface InvoiceItem {
  id: string;
  description: string; // model name e.g. "E BIKE SPARK"
  hsn: string; // 87119091
  quantity: number;
  rate: number; // per-unit taxable value (ex-GST)
  per: string; // "pcs"
  // Vehicle identity (printed in the description block)
  chassisNo: string;
  motorNo: string;
  controllerNo: string;
  batteryNo: string;
  chargerNo: string;
  batterySpec: string; // e.g. "48V 27 AH"
  chargerSpec: string; // e.g. "10 AMP CHARGER"
  warranty: string; // multiline warranty terms
}

export interface InvoiceMeta {
  invoiceNo: string;
  invoiceDate: string; // ISO yyyy-mm-dd
  modeOfPayment: string;
  deliveryNote: string;
  referenceNo: string;
  buyersOrderNo: string;
  buyersOrderDate: string;
  dispatchDocNo: string;
  dispatchedThrough: string;
  destination: string;
  ewayBillNo: string;
}

export interface Invoice {
  meta: InvoiceMeta;
  taxMode: TaxMode;
  gstRate: number; // total GST % (default 5)
  consigneeSameAsBuyer: boolean;
  buyer: Party;
  consignee: Party;
  items: InvoiceItem[];
  notes: string;
  createdAt?: number;
}

export interface SellerConfig {
  name: string;
  brand: string;
  addressLines: string;
  gstin: string;
  stateName: string;
  stateCode: string;
  declaration: string;
}

export interface BankConfig {
  holder: string;
  bankName: string;
  accountNo: string;
  ifsc: string;
  branch: string;
}

export interface UpiConfig {
  id: string; // e.g. marut@okhdfcbank
  payeeName: string;
}

export interface AppSettings {
  seller: SellerConfig;
  bank: BankConfig;
  upi: UpiConfig;
  nextInvoiceNumber: number;
  invoicePadding: number; // zero-pad width for invoice no
}
