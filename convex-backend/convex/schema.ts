import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
    slots: defineTable({
        date: v.string(), // YYYY-MM-DD
        startTime: v.string(), // HH:MM
        endTime: v.string(), // HH:MM
        isBooked: v.boolean(),
        isBlocked: v.boolean(),
    }).index("by_date", ["date"]),

    appointments: defineTable({
        slotId: v.id("slots"),
        patientName: v.string(),
        patientEmail: v.string(),
        patientPhone: v.string(),
        reason: v.string(),
        status: v.union(
            v.literal("pending"),
            v.literal("confirmed"),
            v.literal("cancelled"),
            v.literal("completed")
        ),
        clerkUserId: v.optional(v.string()),
        createdAt: v.number(),
    })
        .index("by_status", ["status"])
        .index("by_clerk_user", ["clerkUserId"])
        .index("by_slot", ["slotId"]),

    patients: defineTable({
        name: v.string(),
        email: v.string(),
        phone: v.string(),
        clerkUserId: v.optional(v.string()),
        history: v.array(v.string()),
    })
        .index("by_email", ["email"])
        .index("by_clerk_user", ["clerkUserId"]),

    settings: defineTable({
        workingHours: v.object({
            start: v.string(), // HH:MM
            end: v.string(), // HH:MM
        }),
        slotDuration: v.number(), // minutes
        blockedDates: v.array(v.string()), // YYYY-MM-DD array
    }),
});
