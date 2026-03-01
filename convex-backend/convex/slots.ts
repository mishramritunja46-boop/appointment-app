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

// Query: Get available slots for a given date
export const getAvailable = query({
    args: { date: v.string() },
    handler: async (ctx, { date }) => {
        const slots = await ctx.db
            .query("slots")
            .withIndex("by_date", (q) => q.eq("date", date))
            .collect();
        return slots.filter((s) => !s.isBooked && !s.isBlocked);
    },
});

// Query: Get all slots for a date (admin view)
export const getAllForDate = query({
    args: { date: v.string() },
    handler: async (ctx, { date }) => {
        await requireAdmin(ctx);
        return ctx.db
            .query("slots")
            .withIndex("by_date", (q) => q.eq("date", date))
            .collect();
    },
});

// Mutation: Generate slots for a date range (admin only)
export const generateSlots = mutation({
    args: {
        startDate: v.string(), // YYYY-MM-DD
        endDate: v.string(), // YYYY-MM-DD
    },
    handler: async (ctx, { startDate, endDate }) => {
        await requireAdmin(ctx);

        // Get settings
        const settings = await ctx.db.query("settings").first();
        if (!settings) throw new Error("Settings not configured");

        const { workingHours, slotDuration, blockedDates } = settings;

        const start = new Date(startDate + "T00:00:00");
        const end = new Date(endDate + "T00:00:00");
        const created: string[] = [];

        for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
            const dateStr = d.toISOString().split("T")[0];

            // Skip blocked dates
            if (blockedDates.includes(dateStr)) continue;

            // Skip Sundays (0)
            if (d.getDay() === 0) continue;

            // Check if slots already exist for this date
            const existing = await ctx.db
                .query("slots")
                .withIndex("by_date", (q) => q.eq("date", dateStr))
                .first();
            if (existing) continue;

            // Parse working hours
            const [startH, startM] = workingHours.start.split(":").map(Number);
            const [endH, endM] = workingHours.end.split(":").map(Number);

            let currentMinutes = startH * 60 + startM;
            const endMinutes = endH * 60 + endM;

            while (currentMinutes + slotDuration <= endMinutes) {
                const slotStart = `${String(Math.floor(currentMinutes / 60)).padStart(2, "0")}:${String(currentMinutes % 60).padStart(2, "0")}`;
                const slotEndMin = currentMinutes + slotDuration;
                const slotEnd = `${String(Math.floor(slotEndMin / 60)).padStart(2, "0")}:${String(slotEndMin % 60).padStart(2, "0")}`;

                await ctx.db.insert("slots", {
                    date: dateStr,
                    startTime: slotStart,
                    endTime: slotEnd,
                    isBooked: false,
                    isBlocked: false,
                });

                currentMinutes += slotDuration;
            }

            created.push(dateStr);
        }

        return { created };
    },
});

// Mutation: Block a slot (admin only)
export const blockSlot = mutation({
    args: { slotId: v.id("slots") },
    handler: async (ctx, { slotId }) => {
        await requireAdmin(ctx);
        const slot = await ctx.db.get(slotId);
        if (!slot) throw new Error("Slot not found");
        await ctx.db.patch(slotId, { isBlocked: true });
    },
});

// Mutation: Unblock a slot (admin only)
export const unblockSlot = mutation({
    args: { slotId: v.id("slots") },
    handler: async (ctx, { slotId }) => {
        await requireAdmin(ctx);
        const slot = await ctx.db.get(slotId);
        if (!slot) throw new Error("Slot not found");
        await ctx.db.patch(slotId, { isBlocked: false });
    },
});

// Query: Get all slots across all dates (admin - for calendar view)
export const getAllSlots = query({
    args: {},
    handler: async (ctx) => {
        await requireAdmin(ctx);
        return ctx.db.query("slots").collect();
    },
});

// Mutation: Delete all slots for a date (admin only)
export const deleteSlotsForDate = mutation({
    args: { date: v.string() },
    handler: async (ctx, { date }) => {
        await requireAdmin(ctx);
        const slots = await ctx.db
            .query("slots")
            .withIndex("by_date", (q) => q.eq("date", date))
            .collect();
        for (const slot of slots) {
            if (!slot.isBooked) {
                await ctx.db.delete(slot._id);
            }
        }
        return { deleted: slots.filter((s) => !s.isBooked).length };
    },
});
