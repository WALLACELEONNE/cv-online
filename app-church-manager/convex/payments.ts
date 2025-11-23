import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { getUserOrganizationId } from "./auth";

/**
 * Obter configurações de pagamento da organização
 */
export const getPaymentSettings = query({
    args: {},
    handler: async (ctx) => {
        const organizationId = await getUserOrganizationId(ctx);

        const org = await ctx.db.get(organizationId);
        if (!org) throw new Error("Organização não encontrada");

        return {
            pixKey: org.pixKey || null,
            pixKeyType: org.pixKeyType || null,
            pixName: org.pixName || null,
        };
    },
});

/**
 * Atualizar configurações de pagamento (apenas admins)
 */
export const updatePaymentSettings = mutation({
    args: {
        pixKey: v.optional(v.string()),
        pixKeyType: v.optional(v.union(
            v.literal("cpf"),
            v.literal("cnpj"),
            v.literal("email"),
            v.literal("phone"),
            v.literal("random")
        )),
        pixName: v.optional(v.string()),
    },
    handler: async (ctx, args) => {
        const organizationId = await getUserOrganizationId(ctx);

        await ctx.db.patch(organizationId, {
            pixKey: args.pixKey,
            pixKeyType: args.pixKeyType,
            pixName: args.pixName,
        });

        return organizationId;
    },
});
