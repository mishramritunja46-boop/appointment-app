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

// Mutation: Book a slot
export const bookSlot = mutation({
    args: {
        slotId: v.id("slots"),
        patientName: v.string(),
        patientEmail: v.string(),
        patientPhone: v.string(),
        reason: v.string(),
    },
    handler: async (ctx, { slotId, patientName, patientEmail, patientPhone, reason }) => {
        const slot = await ctx.db.get(slotId);
        if (!slot) throw new Error("Slot not found");
        if (slot.isBooked) throw new Error("Slot is already booked");
        if (slot.isBlocked) throw new Error("Slot is blocked");

        const identity = await ctx.auth.getUserIdentity();
        const clerkUserId = identity?.subject;

        // Create or update patient record
        const existingPatient = await ctx.db
            .query("patients")
            .withIndex("by_email", (q) => q.eq("email", patientEmail))
            .first();

        if (!existingPatient) {
            await ctx.db.insert("patients", {
                name: patientName,
                email: patientEmail,
                phone: patientPhone,
                clerkUserId,
                history: [],
            });
        }

        // Mark slot as booked
        await ctx.db.patch(slotId, { isBooked: true });

        // Create appointment
        const appointmentId = await ctx.db.insert("appointments", {
            slotId,
            patientName,
            patientEmail,
            patientPhone,
            reason,
            status: "pending",
            clerkUserId,
            createdAt: Date.now(),
        });

        return appointmentId;
    },
});

// Mutation: Cancel appointment (patient cancels own, or admin)
export const cancelAppointment = mutation({
    args: { appointmentId: v.id("appointments") },
    handler: async (ctx, { appointmentId }) => {
        const identity = await ctx.auth.getUserIdentity();
        if (!identity) throw new Error("Unauthenticated");

        const appointment = await ctx.db.get(appointmentId);
        if (!appointment) throw new Error("Appointment not found");

        const role = (identity as Record<string, unknown>)["role"];
        const isAdmin = role === "admin";
        const isOwner = appointment.clerkUserId === identity.subject;

        if (!isAdmin && !isOwner) throw new Error("Unauthorized");

        await ctx.db.patch(appointmentId, { status: "cancelled" });
        // Unbook the slot
        await ctx.db.patch(appointment.slotId, { isBooked: false });
    },
});

// Mutation: Mark appointment as completed (admin only)
export const markCompleted = mutation({
    args: { appointmentId: v.id("appointments") },
    handler: async (ctx, { appointmentId }) => {
        await requireAdmin(ctx);
        const appointment = await ctx.db.get(appointmentId);
        if (!appointment) throw new Error("Appointment not found");
        await ctx.db.patch(appointmentId, { status: "completed" });
    },
});

// Mutation: Confirm appointment (admin only)
export const confirmAppointment = mutation({
    args: { appointmentId: v.id("appointments") },
    handler: async (ctx, { appointmentId }) => {
        await requireAdmin(ctx);
        const appointment = await ctx.db.get(appointmentId);
        if (!appointment) throw new Error("Appointment not found");
        await ctx.db.patch(appointmentId, { status: "confirmed" });
    },
});

// Query: Get all appointments (admin only)
export const getAll = query({
    args: {},
    handler: async (ctx) => {
        await requireAdmin(ctx);
        const appointments = await ctx.db.query("appointments").order("desc").collect();
        const withSlots = await Promise.all(
            appointments.map(async (apt) => {
                const slot = await ctx.db.get(apt.slotId);
                return { ...apt, slot };
            })
        );
        return withSlots;
    },
});

// Query: Get appointments for current logged-in patient
export const getByPatient = query({
    args: {},
    handler: async (ctx) => {
        const identity = await ctx.auth.getUserIdentity();
        if (!identity) return [];

        const appointments = await ctx.db
            .query("appointments")
            .withIndex("by_clerk_user", (q) => q.eq("clerkUserId", identity.subject))
            .order("desc")
            .collect();

        const withSlots = await Promise.all(
            appointments.map(async (apt) => {
                const slot = await ctx.db.get(apt.slotId);
                return { ...apt, slot };
            })
        );
        return withSlots;
    },
});

// Mutation: Hard delete an appointment (admin only)
export const deleteAppointment = mutation({
    args: { appointmentId: v.id("appointments") },
    handler: async (ctx, { appointmentId }) => {
        await requireAdmin(ctx);
        const appointment = await ctx.db.get(appointmentId);
        if (!appointment) throw new Error("Appointment not found");
        // If not cancelled, unbook the slot first
        if (appointment.status !== "cancelled") {
            await ctx.db.patch(appointment.slotId, { isBooked: false });
        }
        await ctx.db.delete(appointmentId);
    },
});
