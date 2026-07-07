import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

export const getInvoices = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("invoices").order("desc").collect();
  },
});

export const getInvoice = query({
  args: { id: v.id("invoices") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.id);
  },
});

export const saveInvoice = mutation({
  args: {
    invoice: v.any(),
  },
  handler: async (ctx, args) => {
    const id = await ctx.db.insert("invoices", args.invoice);
    return id;
  },
});

export const updateInvoice = mutation({
  args: {
    id: v.id("invoices"),
    invoice: v.any(),
  },
  handler: async (ctx, args) => {
    await ctx.db.replace(args.id, args.invoice);
  },
});

export const deleteInvoice = mutation({
  args: { id: v.id("invoices") },
  handler: async (ctx, args) => {
    await ctx.db.delete(args.id);
  },
});
