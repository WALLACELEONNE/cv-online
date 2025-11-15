import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const createProducer = mutation({
  args: {
    name: v.string(),
    cpfCnpj: v.string(),
    phone: v.string(),
    email: v.string(),
    address: v.object({
      street: v.string(),
      city: v.string(),
      state: v.string(),
      zipCode: v.string(),
      complement: v.optional(v.string()),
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

    // Valida CPF/CNPJ único
    const existingProducer = await ctx.db
      .query("producers")
      .withIndex("by_cpf_cnpj", (q) => q.eq("cpfCnpj", args.cpfCnpj))
      .first();

    if (existingProducer) {
      throw new Error("Producer already exists with this CPF/CNPJ");
    }

    return await ctx.db.insert("producers", {
      userId: user._id,
      name: args.name,
      cpfCnpj: args.cpfCnpj,
      phone: args.phone,
      email: args.email,
      address: args.address,
      creditStatus: "pending",
      creditScore: 0,
      documents: [],
      createdAt: Date.now(),
      updatedAt: Date.now(),
    });
  },
});

export const getProducers = query({
  args: {
    search: v.optional(v.string()),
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

    let query = ctx.db
      .query("producers")
      .withIndex("by_user", (q) => q.eq("userId", user._id));

    if (args.search) {
      query = query.filter((q) => 
        q.or(
          q.eq(q.field("name"), args.search),
          q.eq(q.field("cpfCnpj"), args.search)
        )
      );
    }

    return await query.order("desc").take(args.limit || 50);
  },
});

export const getProducerById = query({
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

    const producer = await ctx.db.get(args.producerId);
    
    // Verifica se o produtor pertence ao usuário atual
    if (!producer || producer.userId !== user._id) {
      throw new Error("Producer not found or access denied");
    }

    return producer;
  },
});

export const updateProducer = mutation({
  args: {
    producerId: v.id("producers"),
    updates: v.object({
      name: v.optional(v.string()),
      phone: v.optional(v.string()),
      email: v.optional(v.string()),
      address: v.optional(v.object({
        street: v.string(),
        city: v.string(),
        state: v.string(),
        zipCode: v.string(),
        complement: v.optional(v.string()),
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

    // Verifica se o produtor pertence ao usuário atual
    const producer = await ctx.db.get(args.producerId);
    if (!producer || producer.userId !== user._id) {
      throw new Error("Producer not found or access denied");
    }

    return await ctx.db.patch(args.producerId, {
      ...args.updates,
      updatedAt: Date.now(),
    });
  },
});

export const deleteProducer = mutation({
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

    // Verifica se o produtor pertence ao usuário atual
    const producer = await ctx.db.get(args.producerId);
    if (!producer || producer.userId !== user._id) {
      throw new Error("Producer not found or access denied");
    }

    // Deleta também todas as propriedades e visitas relacionadas
    const properties = await ctx.db
      .query("properties")
      .withIndex("by_producer", (q) => q.eq("producerId", args.producerId))
      .collect();

    for (const property of properties) {
      await ctx.db.delete(property._id);
    }

    const visits = await ctx.db
      .query("visits")
      .withIndex("by_producer", (q) => q.eq("producerId", args.producerId))
      .collect();

    for (const visit of visits) {
      await ctx.db.delete(visit._id);
    }

    return await ctx.db.delete(args.producerId);
  },
});
