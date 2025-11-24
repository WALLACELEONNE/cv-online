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

        return await ctx.db
            .query("people")
            .withIndex("by_organization", (q) => q.eq("organizationId", organizationId))
            .order("desc")
            .collect();
    },
});

export const create = mutation({
    args: {
        fullName: v.string(),
        email: v.optional(v.string()),
        phone: v.optional(v.string()),
        birthDate: v.optional(v.number()),
        role: v.union(
            v.literal("membro"),
            v.literal("visitante")
        ),
        position: v.optional(v.union(
            v.literal("lider"),
            v.literal("pastor"),
            v.literal("diacono"),
            v.literal("presbitero"),
            v.literal("outro")
        )),
        // Campos adicionais para visitantes
        neighborhood: v.optional(v.string()),
        city: v.optional(v.string()),
        acceptedJesus: v.optional(v.boolean()),
        previousChurch: v.optional(v.string()),
        observation: v.optional(v.string()),
    },
    handler: async (ctx, args) => {
        const organizationId = await getUserOrganizationId(ctx);

        const personId = await ctx.db.insert("people", {
            organizationId,
            fullName: args.fullName,
            email: args.email,
            phone: args.phone,
            birthDate: args.birthDate,
            role: args.role,
            position: args.position,
            neighborhood: args.neighborhood,
            city: args.city,
            acceptedJesus: args.acceptedJesus,
            previousChurch: args.previousChurch,
            observation: args.observation,
        });
        return personId;
    },
});

export const getById = query({
    args: { id: v.id("people") },
    handler: async (ctx, args) => {
        const user = await getAuthenticatedUser(ctx);
        const person = await ctx.db.get(args.id);

        if (!person) {
            throw new Error("Pessoa não encontrada");
        }

        // Verificar se pertence à organização do usuário
        if (user.role !== "super_admin" && person.organizationId !== user.organizationId) {
            throw new Error("Acesso negado");
        }

        return person;
    },
});

export const update = mutation({
    args: {
        id: v.id("people"),
        fullName: v.string(),
        email: v.optional(v.string()),
        phone: v.optional(v.string()),
        birthDate: v.optional(v.number()),
        role: v.union(
            v.literal("membro"),
            v.literal("visitante")
        ),
        position: v.optional(v.union(
            v.literal("lider"),
            v.literal("pastor"),
            v.literal("diacono"),
            v.literal("presbitero"),
            v.literal("outro")
        )),
        // Campos adicionais para visitantes
        neighborhood: v.optional(v.string()),
        city: v.optional(v.string()),
        acceptedJesus: v.optional(v.boolean()),
        previousChurch: v.optional(v.string()),
        observation: v.optional(v.string()),
    },
    handler: async (ctx, args) => {
        const user = await getAuthenticatedUser(ctx);
        const person = await ctx.db.get(args.id);

        if (!person) {
            throw new Error("Pessoa não encontrada");
        }

        // Verificar se pertence à organização do usuário
        if (user.role !== "super_admin" && person.organizationId !== user.organizationId) {
            throw new Error("Acesso negado");
        }

        const { id, ...updates } = args;
        await ctx.db.patch(id, updates);
        return id;
    },
});

// Buscar apenas pessoas com cargos de liderança
export const getLeaders = query({
    args: {},
    handler: async (ctx) => {
        const identity = await ctx.auth.getUserIdentity();
        if (!identity) {
            return [];
        }

        const organizationId = await getUserOrganizationId(ctx);

        const allPeople = await ctx.db
            .query("people")
            .withIndex("by_organization", (q) => q.eq("organizationId", organizationId))
            .collect();

        // Filtrar apenas pessoas com position definido
        return allPeople.filter(person => person.position != null);
    },
});

export const getVisitorStats = query({
    args: {},
    handler: async (ctx) => {
        const identity = await ctx.auth.getUserIdentity();
        if (!identity) {
            return null;
        }

        const organizationId = await getUserOrganizationId(ctx);

        const visitors = await ctx.db
            .query("people")
            .withIndex("by_organization", (q) => q.eq("organizationId", organizationId))
            .filter((q) => q.eq(q.field("role"), "visitante"))
            .collect();

        const totalVisitors = visitors.length;
        const acceptedJesus = visitors.filter(v => v.acceptedJesus).length;

        // Agrupar por mês (últimos 6 meses)
        const visitorsByMonth = visitors.reduce((acc, visitor) => {
            const date = new Date(visitor._creationTime);
            const monthKey = date.toLocaleString('pt-BR', { month: 'long', year: 'numeric' });

            if (!acc[monthKey]) {
                acc[monthKey] = 0;
            }
            acc[monthKey]++;
            return acc;
        }, {} as Record<string, number>);

        // Converter para array ordenado
        const monthlyStats = Object.entries(visitorsByMonth).map(([month, count]) => ({
            month,
            count
        }));

        return {
            totalVisitors,
            acceptedJesus,
            conversionRate: totalVisitors > 0 ? (acceptedJesus / totalVisitors) * 100 : 0,
            monthlyStats,
            recentVisitors: visitors.sort((a, b) => b._creationTime - a._creationTime).slice(0, 5)
        };
    },
});
