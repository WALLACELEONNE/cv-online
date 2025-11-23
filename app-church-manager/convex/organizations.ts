import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { getAuthenticatedUser } from "./auth";

/**
 * Criar nova organização (usado no onboarding)
 */
export const create = mutation({
    args: {
        name: v.string(),
        slug: v.string(),
    },
    handler: async (ctx, args) => {
        const identity = await ctx.auth.getUserIdentity();
        if (!identity) {
            throw new Error("Não autenticado");
        }

        // Verificar se slug já existe
        const existing = await ctx.db
            .query("organizations")
            .withIndex("by_slug", (q) => q.eq("slug", args.slug))
            .first();

        if (existing) {
            throw new Error("Este nome de organização já está em uso. Escolha outro.");
        }

        // Criar organização
        const orgId = await ctx.db.insert("organizations", {
            name: args.name,
            slug: args.slug.toLowerCase().replace(/\s+/g, '-'),
            plan: "free",
            maxUsers: 10,
            createdAt: Date.now(),
            ownerId: identity.subject,
        });

        // Criar usuário admin da organização
        await ctx.db.insert("users", {
            clerkId: identity.subject,
            organizationId: orgId,
            role: "org_admin",
            name: identity.name || "Admin",
            email: identity.email || "",
        });

        return orgId;
    },
});

/**
 * Listar organizações do usuário autenticado
 */
export const getUserOrganizations = query({
    args: {},
    handler: async (ctx) => {
        const identity = await ctx.auth.getUserIdentity();
        if (!identity) return [];

        // Buscar todos os registros de user deste clerkId
        const userRecords = await ctx.db
            .query("users")
            .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
            .collect();

        // Buscar as organizações correspondentes
        const organizations = await Promise.all(
            userRecords.map(async (user) => {
                const org = await ctx.db.get(user.organizationId);
                return {
                    ...org,
                    userRole: user.role,
                };
            })
        );

        return organizations.filter(org => org !== null);
    },
});

/**
 * Obter organização atual do usuário
 */
export const getCurrent = query({
    args: {},
    handler: async (ctx) => {
        const user = await getAuthenticatedUser(ctx);
        return await ctx.db.get(user.organizationId);
    },
});

/**
 * Atualizar informações da organização (apenas org_admin ou super_admin)
 */
export const update = mutation({
    args: {
        name: v.optional(v.string()),
        plan: v.optional(v.union(v.literal("free"), v.literal("pro"), v.literal("enterprise"))),
        maxUsers: v.optional(v.number()),
    },
    handler: async (ctx, args) => {
        const user = await getAuthenticatedUser(ctx);

        // Apenas org_admin ou super_admin podem atualizar
        if (user.role !== "org_admin" && user.role !== "super_admin") {
            throw new Error("Apenas administradores podem atualizar a organização");
        }

        await ctx.db.patch(user.organizationId, args);
        return user.organizationId;
    },
});
