import { Id } from "./_generated/dataModel";
import { MutationCtx, QueryCtx } from "./_generated/server";

/**
 * Obtém o usuário autenticado atual do Convex
 * Lança erro se não autenticado ou usuário não encontrado
 */
export async function getAuthenticatedUser(
    ctx: QueryCtx | MutationCtx
) {
    const identity = await ctx.auth.getUserIdentity();

    if (!identity) {
        throw new Error("Não autenticado. Faça login para continuar.");
    }

    const user = await ctx.db
        .query("users")
        .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
        .first();

    if (!user) {
        throw new Error("Usuário não encontrado no sistema. Entre em contato com o suporte.");
    }

    return user;
}

/**
 * Verifica se o usuário tem um dos roles permitidos
 * Lança erro se não tiver permissão
 */
export async function requireRole(
    ctx: QueryCtx | MutationCtx,
    allowedRoles: Array<"super_admin" | "org_admin" | "pastor" | "lider">
) {
    const user = await getAuthenticatedUser(ctx);

    if (!allowedRoles.includes(user.role)) {
        throw new Error(
            `Permissão negada. Esta ação requere um dos seguintes roles: ${allowedRoles.join(", ")}`
        );
    }

    return user;
}

/**
 * Verifica se o usuário tem acesso a uma organização específica
 * Super admins têm acesso a todas as organizações
 */
export async function requireOrganization(
    ctx: QueryCtx | MutationCtx,
    organizationId: Id<"organizations">
) {
    const user = await getAuthenticatedUser(ctx);

    // Super admin tem acesso a tudo
    if (user.role === "super_admin") {
        return user;
    }

    // Outros usuários só podem acessar sua própria organização
    if (user.organizationId !== organizationId) {
        throw new Error("Acesso negado. Você não tem permissão para acessar dados desta organização.");
    }

    return user;
}

/**
 * Retorna a organização do usuário autenticado
 * Útil para filtrar queries automaticamente
 */
export async function getUserOrganizationId(ctx: QueryCtx | MutationCtx) {
    const user = await getAuthenticatedUser(ctx);
    return user.organizationId;
}

/**
 * Versão segura que retorna null se não autenticado
 * Útil para queries que devem funcionar durante logout
 */
export async function getUserOrganizationIdOrNull(ctx: QueryCtx | MutationCtx) {
    try {
        const identity = await ctx.auth.getUserIdentity();
        if (!identity) return null;

        const user = await getAuthenticatedUser(ctx);
        return user.organizationId;
    } catch {
        return null;
    }
}
