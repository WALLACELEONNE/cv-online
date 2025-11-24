import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { getAuthenticatedUser, getUserOrganizationId } from "./auth";

export const get = query({
    args: {},
    handler: async (ctx) => {
        const identity = await ctx.auth.getUserIdentity();
        if (!identity) {
            return [];
        }

        const organizationId = await getUserOrganizationId(ctx);

        const events = await ctx.db
            .query("events")
            .withIndex("by_organization", (q) => q.eq("organizationId", organizationId))
            .order("asc")
            .collect();

        return await Promise.all(
            events.map(async (event) => ({
                ...event,
                imageUrl: event.storageId ? await ctx.storage.getUrl(event.storageId) : null,
            }))
        );
    },
});

export const create = mutation({
    args: {
        title: v.string(),
        description: v.string(),
        startTime: v.number(),
        location: v.string(),
        type: v.string(),
        storageId: v.optional(v.string()),

        // Campos de ticketagem
        ticketEnabled: v.optional(v.boolean()),
        ticketPrice: v.optional(v.number()),
        ticketCapacity: v.optional(v.number()),
        ticketDescription: v.optional(v.string()),
    },
    handler: async (ctx, args) => {
        const organizationId = await getUserOrganizationId(ctx);

        await ctx.db.insert("events", {
            ...args,
            organizationId,
            ticketsSold: 0, // Inicializar contador
        });
    },
});

export const getById = query({
    args: { id: v.id("events") },
    handler: async (ctx, args) => {
        const user = await getAuthenticatedUser(ctx);
        const event = await ctx.db.get(args.id);

        if (!event) {
            throw new Error("Evento não encontrado");
        }

        // Verificar se pertence à organização do usuário
        if (user.role !== "super_admin" && event.organizationId !== user.organizationId) {
            throw new Error("Acesso negado");
        }

        return {
            ...event,
            imageUrl: event.storageId ? await ctx.storage.getUrl(event.storageId) : null,
        };
    },
});

export const update = mutation({
    args: {
        id: v.id("events"),
        title: v.string(),
        description: v.string(),
        startTime: v.number(),
        location: v.string(),
        type: v.string(),
        storageId: v.optional(v.string()),

        // Campos de ticketagem
        ticketEnabled: v.optional(v.boolean()),
        ticketPrice: v.optional(v.number()),
        ticketCapacity: v.optional(v.number()),
        ticketDescription: v.optional(v.string()),
    },
    handler: async (ctx, args) => {
        const user = await getAuthenticatedUser(ctx);
        const event = await ctx.db.get(args.id);

        if (!event) {
            throw new Error("Evento não encontrado");
        }

        // Verificar se pertence à organização do usuário
        if (user.role !== "super_admin" && event.organizationId !== user.organizationId) {
            throw new Error("Acesso negado");
        }

        const { id, ...updates } = args;
        await ctx.db.patch(id, updates);
    },
});
