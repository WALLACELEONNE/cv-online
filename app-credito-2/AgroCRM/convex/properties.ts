import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const createProperty = mutation({
  args: {
    producerId: v.id("producers"),
    name: v.string(),
    type: v.union(v.literal("fazenda"), v.literal("sítio"), v.literal("chácara")),
    totalArea: v.number(),
    cultivatedArea: v.number(),
    location: v.object({
      latitude: v.number(),
      longitude: v.number(),
      address: v.string(),
    }),
    cultures: v.array(v.string()),
    infrastructure: v.object({
      hasIrrigation: v.boolean(),
      hasStorage: v.boolean(),
      hasMachinery: v.boolean(),
      soilType: v.string(),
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

    // Verifica se o produtor existe e pertence ao usuário
    const producer = await ctx.db.get(args.producerId);
    if (!producer || producer.userId !== user._id) {
      throw new Error("Producer not found or access denied");
    }

    return await ctx.db.insert("properties", {
      producerId: args.producerId,
      name: args.name,
      type: args.type,
      totalArea: args.totalArea,
      cultivatedArea: args.cultivatedArea,
      location: args.location,
      cultures: args.cultures,
      productivityHistory: [],
      infrastructure: args.infrastructure,
      createdAt: Date.now(),
    });
  },
});

export const getPropertiesByProducer = query({
  args: { producerId: v.id("producers") },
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

    return await ctx.db
      .query("properties")
      .withIndex("by_producer", (q) => q.eq("producerId", args.producerId))
      .collect();
  },
});

export const getPropertyById = query({
  args: { propertyId: v.id("properties") },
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

    const property = await ctx.db.get(args.propertyId);
    if (!property) {
      throw new Error("Property not found");
    }

    // Verifica se o produtor da propriedade pertence ao usuário
    const producer = await ctx.db.get(property.producerId);
    if (!producer || producer.userId !== user._id) {
      throw new Error("Access denied");
    }

    return property;
  },
});

export const updateProperty = mutation({
  args: {
    propertyId: v.id("properties"),
    updates: v.object({
      name: v.optional(v.string()),
      totalArea: v.optional(v.number()),
      cultivatedArea: v.optional(v.number()),
      cultures: v.optional(v.array(v.string())),
      infrastructure: v.optional(v.object({
        hasIrrigation: v.boolean(),
        hasStorage: v.boolean(),
        hasMachinery: v.boolean(),
        soilType: v.string(),
      })),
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

    const property = await ctx.db.get(args.propertyId);
    if (!property) {
      throw new Error("Property not found");
    }

    // Verifica se o produtor da propriedade pertence ao usuário
    const producer = await ctx.db.get(property.producerId);
    if (!producer || producer.userId !== user._id) {
      throw new Error("Access denied");
    }

    return await ctx.db.patch(args.propertyId, args.updates);
  },
});

export const deleteProperty = mutation({
  args: { propertyId: v.id("properties") },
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

    const property = await ctx.db.get(args.propertyId);
    if (!property) {
      throw new Error("Property not found");
    }

    // Verifica se o produtor da propriedade pertence ao usuário
    const producer = await ctx.db.get(property.producerId);
    if (!producer || producer.userId !== user._id) {
      throw new Error("Access denied");
    }

    // Deleta também todas as visitas relacionadas
    const visits = await ctx.db
      .query("visits")
      .withIndex("by_producer", (q) => q.eq("producerId", producer._id))
      .filter((q) => q.eq(q.field("propertyId"), args.propertyId))
      .collect();

    for (const visit of visits) {
      await ctx.db.delete(visit._id);
    }

    return await ctx.db.delete(args.propertyId);
  },
});
