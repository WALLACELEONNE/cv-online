import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { getAuthenticatedUser, getUserOrganizationId, requireRole } from "./auth";

/**
 * Obter dados do usuário autenticado atual
 */
export const getCurrentUser = query({
    args: {},
    handler: async (ctx) => {
        try {
            return await getAuthenticatedUser(ctx);
        } catch {
            return null; // Retorna null se não autenticado
        }
    },
});

/**
 * Listar todos os usuários da organização (apenas admin)
 */
export const listByOrganization = query({
    args: {},
    handler: async (ctx) => {
        const user = await requireRole(ctx, ["org_admin", "super_admin"]);

        return await ctx.db
            .query("users")
            .withIndex("by_organization", (q) => q.eq("organizationId", user.organizationId))
            .collect();
    },
});

/**
 * Listar usuários por role dentro da organização
 */
export const getByRole = query({
    args: {
        role: v.union(v.literal("pastor"), v.literal("lider")),
    },
    handler: async (ctx, args) => {
        const organizationId = await getUserOrganizationId(ctx);

        const users = await ctx.db
            .query("users")
            .withIndex("by_organization", (q) => q.eq("organizationId", organizationId))
            .collect();

        return users.filter(u => u.role === args.role);
    },
});

export const createSuperAdmin = mutation({
    args: {
        email: v.string(),
        name: v.string(),
    },
    handler: async (ctx, args) => {
        const identity = await ctx.auth.getUserIdentity();
        if (!identity) throw new Error("Não autenticado");

        // Segurança básica: garantir que o email batendo com a identidade
        if (identity.email !== args.email) {
            throw new Error("Email não corresponde à identidade");
        }

        // Verificar se usuário já existe
        const existingUser = await ctx.db
            .query("users")
            .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
            .first();

        if (existingUser) return existingUser._id;

        // Verificar/Criar Organização do Sistema
        const sysOrgDoc = await ctx.db
            .query("organizations")
            .withIndex("by_slug", (q) => q.eq("slug", "system-admin"))
            .first();

        let sysOrgId;

        if (sysOrgDoc) {
            sysOrgId = sysOrgDoc._id;
        } else {
            sysOrgId = await ctx.db.insert("organizations", {
                name: "Church Manager HQ",
                slug: "system-admin",
                plan: "enterprise",
                maxUsers: 999,
                createdAt: Date.now(),
                ownerId: identity.subject,
            });
        }

        // Criar o Super Admin
        const userId = await ctx.db.insert("users", {
            clerkId: identity.subject,
            organizationId: sysOrgId, // Admin pertence à org do sistema
            role: "super_admin",
            name: args.name,
            email: args.email,
        });

        return userId;
    },
});

/**
 * Atualizar role de um usuário (apenas org_admin ou super_admin)
 */
export const updateRole = mutation({
    args: {
        userId: v.id("users"),
        role: v.union(v.literal("org_admin"), v.literal("pastor"), v.literal("lider")),
    },
    handler: async (ctx, args) => {
        const currentUser = await requireRole(ctx, ["org_admin", "super_admin"]);

        // Verificar se o user alvo pertence à mesma organização
        const targetUser = await ctx.db.get(args.userId);
        if (!targetUser) {
            throw new Error("Usuário não encontrado");
        }

        // Se não for super_admin, só pode editar usuários da própria organização
        if (currentUser.role !== "super_admin") {
            if (targetUser.organizationId !== currentUser.organizationId) {
                throw new Error("Você não pode modificar usuários de outra organização");
            }
        }

        await ctx.db.patch(args.userId, { role: args.role });
        return args.userId;
    },
});

/**
 * Atualizar push token do usuário
 */
export const updatePushToken = mutation({
    args: {
        pushToken: v.string(),
    },
    handler: async (ctx, args) => {
        const user = await getAuthenticatedUser(ctx);
        await ctx.db.patch(user._id, { pushToken: args.pushToken });
        return user._id;
    },
});
