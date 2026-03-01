import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

async function requireAdmin(ctx: {
  auth: { getUserIdentity: () => Promise<{ subject: string; tokenIdentifier: string } & Record<string, unknown> | null> };
}): Promise<void> {
  const identity = await ctx.auth.getUserIdentity();
  if (!identity) throw new Error("Unauthenticated");
  
  const metadata = identity["metadata"] as Record<string, unknown> | undefined;
  const role = metadata?.["role"];
  
  if (role !== "admin") throw new Error("Unauthorized: admin only");
}

// Query: Get all patients (admin only)
export const getAll = query({
    args: {},
    handler: async (ctx) => {
        await requireAdmin(ctx);
        return ctx.db.query("patients").collect();
    },
});

// Query: Get a single patient by ID (admin only)
export const getById = query({
    args: { patientId: v.id("patients") },
    handler: async (ctx, { patientId }) => {
        await requireAdmin(ctx);
        return ctx.db.get(patientId);
    },
});

// Mutation: Create a patient record
export const create = mutation({
    args: {
        name: v.string(),
        email: v.string(),
        phone: v.string(),
        clerkUserId: v.optional(v.string()),
    },
    handler: async (ctx, { name, email, phone, clerkUserId }) => {
        const existing = await ctx.db
            .query("patients")
            .withIndex("by_email", (q) => q.eq("email", email))
            .first();
        if (existing) return existing._id;
        return ctx.db.insert("patients", { name, email, phone, clerkUserId, history: [] });
    },
});

// Mutation: Add a note to patient history (admin only)
export const addHistoryNote = mutation({
    args: { patientId: v.id("patients"), note: v.string() },
    handler: async (ctx, { patientId, note }) => {
        await requireAdmin(ctx);
        const patient = await ctx.db.get(patientId);
        if (!patient) throw new Error("Patient not found");
        await ctx.db.patch(patientId, {
            history: [...patient.history, note],
        });
    },
});
