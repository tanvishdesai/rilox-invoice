import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

export const getSettings = query({
  args: {},
  handler: async (ctx) => {
    const settings = await ctx.db.query("settings").first();
    return settings;
  },
});

export const saveSettings = mutation({
  args: {
    settings: v.any(),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db.query("settings").first();
    if (existing) {
      await ctx.db.replace(existing._id, args.settings);
    } else {
      await ctx.db.insert("settings", args.settings);
    }
  },
});
