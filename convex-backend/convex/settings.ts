import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

// Helper to assert admin role
async function requireAdmin(ctx: {
  auth: { getUserIdentity: () => Promise<{ subject: string; tokenIdentifier: string } & Record<string, unknown> | null> };
}): Promise<void> {
  const identity = await ctx.auth.getUserIdentity();
  if (!identity) throw new Error("Unauthenticated");
  
  const metadata = identity["metadata"] as Record<string, unknown> | undefined;
  const role = metadata?.["role"];
  
  if (role !== "admin") throw new Error("Unauthorized: admin only");
}

// Query: Get clinic settings
export const get = query({
    args: {},
    handler: async (ctx) => {
        const settings = await ctx.db.query("settings").first();
        // Return defaults if not yet configured
        if (!settings) {
            return {
                workingHours: { start: "09:00", end: "17:00" },
                slotDuration: 30,
                blockedDates: [] as string[],
            };
        }
        return settings;
    },
});

// Mutation: Update clinic settings (admin only)
export const update = mutation({
    args: {
        workingHours: v.object({ start: v.string(), end: v.string() }),
        slotDuration: v.number(),
        blockedDates: v.array(v.string()),
    },
    handler: async (ctx, { workingHours, slotDuration, blockedDates }) => {
        await requireAdmin(ctx);
        const existing = await ctx.db.query("settings").first();
        if (existing) {
            await ctx.db.patch(existing._id, { workingHours, slotDuration, blockedDates });
        } else {
            await ctx.db.insert("settings", { workingHours, slotDuration, blockedDates });
        }
    },
});

// Mutation: Initialize default settings (called once on first admin setup)
export const initDefaults = mutation({
    args: {},
    handler: async (ctx) => {
        const existing = await ctx.db.query("settings").first();
        if (existing) return existing._id;
        return ctx.db.insert("settings", {
            workingHours: { start: "09:00", end: "17:00" },
            slotDuration: 30,
            blockedDates: [],
        });
    },
});
