import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const createVisit = mutation({
  args: {
    producerId: v.id("producers"),
    propertyId: v.id("properties"),
    visitDate: v.number(),
    location: v.object({
      latitude: v.number(),
      longitude: v.number(),
      accuracy: v.number(),
    }),
    type: v.union(
      v.literal("pré-plantio"), 
      v.literal("plantio"), 
      v.literal("pós-plantio"), 
      v.literal("auditoria")
    ),
    observations: v.string(),
    technicalData: v.optional(v.object({
      seedQuality: v.optional(v.number()),
      soilCondition: v.optional(v.number()),
      climate: v.optional(v.number()),
      pests: v.optional(v.number()),
      generalStatus: v.optional(v.number()),
    })),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity || !identity.email) {
      throw new Error("Not authenticated");
    }

    const user = await ctx.db
      .query("users")
      .withIndex("by_email", (q) => q.eq("email", identity.email as string))
      .first();

    if (!user) {
      throw new Error("User not found");
    }

    // Verifica se o produtor existe e pertence ao usuário
    const producer = await ctx.db.get(args.producerId);
    if (!producer || producer.userId !== user._id) {
      throw new Error("Producer not found or access denied");
    }

    // Verifica se a propriedade existe e pertence ao produtor
    const property = await ctx.db.get(args.propertyId);
    if (!property || property.producerId !== args.producerId) {
      throw new Error("Property not found or does not belong to producer");
    }

    return await ctx.db.insert("visits", {
      userId: user._id,
      producerId: args.producerId,
      propertyId: args.propertyId,
      visitDate: args.visitDate,
      location: args.location,
      type: args.type,
      observations: args.observations,
      technicalData: args.technicalData || {},
      status: "draft",
      createdAt: Date.now(),
    });
  },
});

export const getVisits = query({
  args: {
    producerId: v.optional(v.id("producers")),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity || !identity.email) {
      throw new Error("Not authenticated");
    }

    const user = await ctx.db
      .query("users")
      .withIndex("by_email", (q) => q.eq("email", identity.email as string))
      .first();

    if (!user) {
      throw new Error("User not found");
    }

    let query = ctx.db.query("visits").withIndex("by_user", (q) => q.eq("userId", user._id));

    if (args.producerId) {
      query = query.filter((q) => q.eq(q.field("producerId"), args.producerId));
    }

    return await query.order("desc").take(args.limit || 50);
  },
});

export const getVisitById = query({
  args: { visitId: v.id("visits") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity || !identity.email) {
      throw new Error("Not authenticated");
    }

    const user = await ctx.db
      .query("users")
      .withIndex("by_email", (q) => q.eq("email", identity.email as string))
      .first();

    if (!user) {
      throw new Error("User not found");
    }

    const visit = await ctx.db.get(args.visitId);
    if (!visit || visit.userId !== user._id) {
      throw new Error("Visit not found or access denied");
    }

    return visit;
  },
});

export const updateVisit = mutation({
  args: {
    visitId: v.id("visits"),
    updates: v.object({
      observations: v.optional(v.string()),
      technicalData: v.optional(v.object({
        seedQuality: v.optional(v.number()),
        soilCondition: v.optional(v.number()),
        climate: v.optional(v.number()),
        pests: v.optional(v.number()),
        generalStatus: v.optional(v.number()),
      })),
      status: v.optional(v.union(v.literal("draft"), v.literal("completed"), v.literal("synced"))),
    }),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity || !identity.email) {
      throw new Error("Not authenticated");
    }

    const user = await ctx.db
      .query("users")
      .withIndex("by_email", (q) => q.eq("email", identity.email as string))
      .first();

    if (!user) {
      throw new Error("User not found");
    }

    const visit = await ctx.db.get(args.visitId);
    if (!visit || visit.userId !== user._id) {
      throw new Error("Visit not found or access denied");
    }

    return await ctx.db.patch(args.visitId, {
      ...args.updates,
    });
  },
});

export const deleteVisit = mutation({
  args: { visitId: v.id("visits") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity || !identity.email) {
      throw new Error("Not authenticated");
    }

    const user = await ctx.db
      .query("users")
      .withIndex("by_email", (q) => q.eq("email", identity.email as string))
      .first();

    if (!user) {
      throw new Error("User not found");
    }

    const visit = await ctx.db.get(args.visitId);
    if (!visit || visit.userId !== user._id) {
      throw new Error("Visit not found or access denied");
    }

    // Deleta também todas as fotos relacionadas
    const photos = await ctx.db
      .query("photos")
      .withIndex("by_visit", (q) => q.eq("visitId", args.visitId))
      .collect();

    for (const photo of photos) {
      await ctx.db.delete(photo._id);
    }

    return await ctx.db.delete(args.visitId);
  },
});

export const syncOfflineVisits = mutation({
  args: { 
    visits: v.array(v.object({
      producerId: v.id("producers"),
      propertyId: v.id("properties"),
      visitDate: v.number(),
      location: v.object({
        latitude: v.number(),
        longitude: v.number(),
        accuracy: v.number(),
      }),
      type: v.union(
        v.literal("pré-plantio"), 
        v.literal("plantio"), 
        v.literal("pós-plantio"), 
        v.literal("auditoria")
      ),
      observations: v.string(),
      technicalData: v.optional(v.object({
        seedQuality: v.optional(v.number()),
        soilCondition: v.optional(v.number()),
        climate: v.optional(v.number()),
        pests: v.optional(v.number()),
        generalStatus: v.optional(v.number()),
      })),
    })) 
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity || !identity.email) {
      throw new Error("Not authenticated");
    }

    const user = await ctx.db
      .query("users")
      .withIndex("by_email", (q) => q.eq("email", identity.email as string))
      .first();

    if (!user) {
      throw new Error("User not found");
    }

    const results = [];
    for (const visit of args.visits) {
      const syncedVisit = await ctx.db.insert("visits", {
        ...visit,
        userId: user._id,
        status: "synced" as const,
        syncedAt: Date.now(),
        createdAt: Date.now(),
        technicalData: visit.technicalData || {},
      });
      results.push(syncedVisit);
    }

    return results;
  },
});