import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  invoices: defineTable({
    meta: v.object({
      invoiceNo: v.string(),
      invoiceDate: v.string(),
      modeOfPayment: v.string(),
      deliveryNote: v.string(),
      referenceNo: v.string(),
      buyersOrderNo: v.string(),
      buyersOrderDate: v.string(),
      dispatchDocNo: v.string(),
      dispatchedThrough: v.string(),
      destination: v.string(),
      ewayBillNo: v.string(),
    }),
    taxMode: v.string(),
    gstRate: v.number(),
    consigneeSameAsBuyer: v.boolean(),
    buyer: v.object({
      name: v.string(),
      addressLines: v.string(),
      gstin: v.string(),
      stateName: v.string(),
      stateCode: v.string(),
    }),
    consignee: v.object({
      name: v.string(),
      addressLines: v.string(),
      gstin: v.string(),
      stateName: v.string(),
      stateCode: v.string(),
    }),
    items: v.array(
      v.object({
        id: v.string(),
        description: v.string(),
        hsn: v.string(),
        quantity: v.number(),
        rate: v.number(),
        per: v.string(),
        chassisNo: v.string(),
        motorNo: v.string(),
        controllerNo: v.string(),
        batteryNo: v.string(),
        chargerNo: v.string(),
        batterySpec: v.string(),
        chargerSpec: v.string(),
        warranty: v.string(),
      })
    ),
    notes: v.string(),
    createdAt: v.optional(v.number()),
  }),
  
  settings: defineTable({
    seller: v.object({
      name: v.string(),
      brand: v.string(),
      addressLines: v.string(),
      gstin: v.string(),
      stateName: v.string(),
      stateCode: v.string(),
      declaration: v.string(),
    }),
    bank: v.object({
      holder: v.string(),
      bankName: v.string(),
      accountNo: v.string(),
      ifsc: v.string(),
      branch: v.string(),
    }),
    upi: v.object({
      id: v.string(),
      payeeName: v.string(),
    }),
    nextInvoiceNumber: v.number(),
    invoicePadding: v.number(),
  })
});
