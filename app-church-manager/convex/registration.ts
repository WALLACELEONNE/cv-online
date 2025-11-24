import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { getUserOrganizationId } from "./auth";

// Mutation pública para auto-cadastro
export const submit = mutation({
    args: {
        orgSlug: v.string(),
        fullName: v.string(),
        email: v.optional(v.string()),
        phone: v.optional(v.string()),
        birthDate: v.optional(v.string()),
        address: v.optional(v.string()),
        gender: v.optional(v.string()),
        maritalStatus: v.optional(v.string()),
        photoStorageId: v.optional(v.id("_storage")),
    },
    handler: async (ctx, args) => {
        if (!args.fullName.trim()) throw new Error("Nome é obrigatório");

        const org = await ctx.db
            .query("organizations")
            .withIndex("by_slug", (q) => q.eq("slug", args.orgSlug))
            .first();

        if (!org) {
            throw new Error("Igreja não encontrada. Verifique o código da igreja.");
        }

        return await ctx.db.insert("pending_members", {
            organizationId: org._id,
            fullName: args.fullName,
            email: args.email,
            phone: args.phone,
            birthDate: args.birthDate,
            address: args.address,
            gender: args.gender,
            maritalStatus: args.maritalStatus,
            photoStorageId: args.photoStorageId,
            status: "pending",
            requestDate: Date.now(),
        });
    },
});

// Query para admin listar pendentes
export const listPending = query({
    args: {},
    handler: async (ctx) => {
        const identity = await ctx.auth.getUserIdentity();
        if (!identity) {
            return [];
        }

        const organizationId = await getUserOrganizationId(ctx);

        return await ctx.db
            .query("pending_members")
            .withIndex("by_organization", (q) => q.eq("organizationId", organizationId))
            .filter((q) => q.eq(q.field("status"), "pending"))
            .collect();
    },
});

// Mutation para aprovar
export const approve = mutation({
    args: {
        id: v.id("pending_members"),
    },
    handler: async (ctx, args) => {
        const organizationId = await getUserOrganizationId(ctx);
        const request = await ctx.db.get(args.id);

        if (!request || request.organizationId !== organizationId) {
            throw new Error("Solicitação não encontrada ou acesso negado");
        }

        if (request.status !== "pending") {
            throw new Error("Solicitação já processada");
        }

        // Criar membro na tabela people
        // Converter birthDate string para number timestamp
        // O schema people.birthDate é v.optional(v.number())
        // O form envia string no formato DD/MM/AAAA (brasileiro)

        let birthDateTimestamp: number | undefined = undefined;
        if (request.birthDate) {
            // Tentar converter DD/MM/AAAA
            const parts = request.birthDate.split('/');
            if (parts.length === 3) {
                const day = parseInt(parts[0], 10);
                const month = parseInt(parts[1], 10) - 1; // Mês é 0-indexed em JS
                const year = parseInt(parts[2], 10);

                if (!isNaN(day) && !isNaN(month) && !isNaN(year)) {
                    const date = new Date(year, month, day);
                    if (!isNaN(date.getTime())) {
                        birthDateTimestamp = date.getTime();
                    }
                }
            }
        }

        const personId = await ctx.db.insert("people", {
            organizationId: request.organizationId as any,
            fullName: request.fullName,
            email: request.email,
            phone: request.phone,
            role: "membro",
            birthDate: birthDateTimestamp,
            photoStorageId: request.photoStorageId,
            observation: `Auto-cadastro aprovado em ${new Date().toLocaleDateString()}`,
        });

        // Atualizar status da solicitação
        await ctx.db.patch(args.id, { status: "approved" });

        return personId;
    },
});

// Mutation para rejeitar
export const reject = mutation({
    args: {
        id: v.id("pending_members"),
    },
    handler: async (ctx, args) => {
        const organizationId = await getUserOrganizationId(ctx);
        const request = await ctx.db.get(args.id);

        if (!request || request.organizationId !== organizationId) {
            throw new Error("Solicitação não encontrada ou acesso negado");
        }

        await ctx.db.patch(args.id, { status: "rejected" });
    },
});
