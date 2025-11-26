import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { getUserOrganizationId } from "./auth";

// --- TIPOS DE GRUPOS ---

export const createType = mutation({
    args: {
        name: v.string(),
        description: v.optional(v.string()),
    },
    handler: async (ctx, args) => {
        const organizationId = await getUserOrganizationId(ctx);
        return await ctx.db.insert("group_types", {
            organizationId,
            name: args.name,
            description: args.description,
        });
    },
});

export const getTypes = query({
    args: {},
    handler: async (ctx) => {
        const organizationId = await getUserOrganizationId(ctx);
        return await ctx.db
            .query("group_types")
            .withIndex("by_organization", (q) => q.eq("organizationId", organizationId))
            .collect();
    },
});

// --- GRUPOS ---

export const create = mutation({
    args: {
        typeId: v.id("group_types"),
        name: v.string(),
        description: v.optional(v.string()),
        meetingDay: v.optional(v.string()),
        meetingTime: v.optional(v.string()),
        location: v.optional(v.string()),
        // Lista inicial de membros com seus cargos
        initialMembers: v.optional(v.array(v.object({
            personId: v.id("people"),
            role: v.union(v.literal("member"), v.literal("leader"), v.literal("co_leader"))
        }))),
    },
    handler: async (ctx, args) => {
        const organizationId = await getUserOrganizationId(ctx);

        // Identificar o líder principal (primeiro líder da lista) para salvar no campo leaderId denormalizado
        const mainLeader = args.initialMembers?.find(m => m.role === "leader");

        const groupId = await ctx.db.insert("groups", {
            organizationId,
            typeId: args.typeId,
            name: args.name,
            description: args.description,
            meetingDay: args.meetingDay,
            meetingTime: args.meetingTime,
            location: args.location,
            leaderId: mainLeader?.personId, // Líder principal para exibição rápida
        });

        // Inserir membros iniciais
        if (args.initialMembers && args.initialMembers.length > 0) {
            for (const member of args.initialMembers) {
                await ctx.db.insert("group_members", {
                    groupId,
                    personId: member.personId,
                    role: member.role,
                    joinedAt: Date.now(),
                });
            }
        }

        return groupId;
    },
});

export const list = query({
    args: { typeId: v.optional(v.id("group_types")) },
    handler: async (ctx, args) => {
        const organizationId = await getUserOrganizationId(ctx);

        let query = ctx.db
            .query("groups")
            .withIndex("by_organization", (q) => q.eq("organizationId", organizationId));

        if (args.typeId) {
            query = query.filter((q) => q.eq(q.field("typeId"), args.typeId));
        }

        const groups = await query.collect();

        // Enriquecer com nome do tipo e líder
        return await Promise.all(groups.map(async (group) => {
            const type = await ctx.db.get(group.typeId);
            const leader = group.leaderId ? await ctx.db.get(group.leaderId) : null;

            // Contar membros
            const memberCount = (await ctx.db
                .query("group_members")
                .withIndex("by_group", (q) => q.eq("groupId", group._id))
                .collect()).length;

            return {
                ...group,
                typeName: type?.name,
                leaderName: leader?.fullName,
                memberCount
            };
        }));
    },
});

export const getById = query({
    args: { id: v.id("groups") },
    handler: async (ctx, args) => {
        // 🔒 SEGURANÇA: Obter organização do usuário autenticado
        const organizationId = await getUserOrganizationId(ctx);

        const group = await ctx.db.get(args.id);
        if (!group) return null;

        // 🔒 SEGURANÇA: Validar que o grupo pertence à organização do usuário
        if (group.organizationId !== organizationId) {
            throw new Error("Acesso negado. Você não tem permissão para visualizar grupos de outra organização.");
        }

        const type = await ctx.db.get(group.typeId);
        const leader = group.leaderId ? await ctx.db.get(group.leaderId) : null;

        return {
            ...group,
            typeName: type?.name,
            leaderName: leader?.fullName,
        };
    },
});

// --- MEMBROS DO GRUPO ---

export const addMember = mutation({
    args: {
        groupId: v.id("groups"),
        personId: v.id("people"),
        role: v.union(v.literal("member"), v.literal("leader"), v.literal("co_leader")),
    },
    handler: async (ctx, args) => {
        // 🔒 SEGURANÇA: Obter organização do usuário autenticado
        const organizationId = await getUserOrganizationId(ctx);

        // 🔒 SEGURANÇA: Validar que o grupo pertence à organização do usuário
        const group = await ctx.db.get(args.groupId);
        if (!group) {
            throw new Error("Grupo não encontrado.");
        }
        if (group.organizationId !== organizationId) {
            throw new Error("Acesso negado. Você não pode modificar grupos de outra organização.");
        }

        // 🔒 SEGURANÇA: Validar que a pessoa pertence à mesma organização
        const person = await ctx.db.get(args.personId);
        if (!person) {
            throw new Error("Pessoa não encontrada.");
        }
        if (person.organizationId !== organizationId) {
            throw new Error("Acesso negado. Você não pode adicionar pessoas de outra organização ao grupo.");
        }

        // Verificar se já existe
        const existing = await ctx.db
            .query("group_members")
            .withIndex("by_group_and_person", (q) => q.eq("groupId", args.groupId).eq("personId", args.personId))
            .first();

        if (existing) {
            throw new Error("Pessoa já é membro deste grupo.");
        }

        return await ctx.db.insert("group_members", {
            groupId: args.groupId,
            personId: args.personId,
            role: args.role,
            joinedAt: Date.now(),
        });
    },
});

export const removeMember = mutation({
    args: {
        groupId: v.id("groups"),
        personId: v.id("people"),
    },
    handler: async (ctx, args) => {
        // 🔒 SEGURANÇA: Obter organização do usuário autenticado
        const organizationId = await getUserOrganizationId(ctx);

        // 🔒 SEGURANÇA: Validar que o grupo pertence à organização do usuário
        const group = await ctx.db.get(args.groupId);
        if (!group) {
            throw new Error("Grupo não encontrado.");
        }
        if (group.organizationId !== organizationId) {
            throw new Error("Acesso negado. Você não pode modificar grupos de outra organização.");
        }

        const membership = await ctx.db
            .query("group_members")
            .withIndex("by_group_and_person", (q) => q.eq("groupId", args.groupId).eq("personId", args.personId))
            .first();

        if (membership) {
            await ctx.db.delete(membership._id);
        }
    },
});

export const getMembers = query({
    args: { groupId: v.id("groups") },
    handler: async (ctx, args) => {
        // 🔒 SEGURANÇA: Obter organização do usuário autenticado
        const organizationId = await getUserOrganizationId(ctx);

        // 🔒 SEGURANÇA: Validar que o grupo pertence à organização do usuário
        const group = await ctx.db.get(args.groupId);
        if (!group) {
            throw new Error("Grupo não encontrado.");
        }
        if (group.organizationId !== organizationId) {
            throw new Error("Acesso negado. Você não tem permissão para visualizar membros de grupos de outra organização.");
        }

        const memberships = await ctx.db
            .query("group_members")
            .withIndex("by_group", (q) => q.eq("groupId", args.groupId))
            .collect();

        return await Promise.all(memberships.map(async (m) => {
            const person = await ctx.db.get(m.personId);
            return {
                ...m,
                personName: person?.fullName,
                personPhone: person?.phone,
                personRole: person?.role, // membro ou visitante
            };
        }));
    },
});

// --- EDIÇÃO ---

export const update = mutation({
    args: {
        id: v.id("groups"),
        name: v.string(),
        typeId: v.id("group_types"),
        description: v.optional(v.string()),
        meetingDay: v.optional(v.string()),
        meetingTime: v.optional(v.string()),
        location: v.optional(v.string()),
    },
    handler: async (ctx, args) => {
        const organizationId = await getUserOrganizationId(ctx);
        const group = await ctx.db.get(args.id);

        if (!group || group.organizationId !== organizationId) {
            throw new Error("Grupo não encontrado ou acesso negado.");
        }

        const { id, ...updates } = args;
        await ctx.db.patch(id, updates);
    },
});

export const updateMemberRole = mutation({
    args: {
        groupId: v.id("groups"),
        personId: v.id("people"),
        role: v.union(v.literal("member"), v.literal("leader"), v.literal("co_leader")),
    },
    handler: async (ctx, args) => {
        // 🔒 SEGURANÇA: Obter organização do usuário autenticado
        const organizationId = await getUserOrganizationId(ctx);

        // 🔒 SEGURANÇA: Validar que o grupo pertence à organização do usuário
        const group = await ctx.db.get(args.groupId);
        if (!group) {
            throw new Error("Grupo não encontrado.");
        }
        if (group.organizationId !== organizationId) {
            throw new Error("Acesso negado. Você não pode modificar grupos de outra organização.");
        }

        const membership = await ctx.db
            .query("group_members")
            .withIndex("by_group_and_person", (q) => q.eq("groupId", args.groupId).eq("personId", args.personId))
            .first();

        if (!membership) {
            throw new Error("Membro não encontrado neste grupo.");
        }

        await ctx.db.patch(membership._id, { role: args.role });

        // Se o novo papel for 'leader', atualizar o leaderId do grupo para refletir o líder principal
        if (args.role === 'leader') {
            await ctx.db.patch(args.groupId, { leaderId: args.personId });
        }
    },
});
