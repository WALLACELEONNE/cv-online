import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { getAuthenticatedUser, getUserOrganizationId } from "./auth";

export const get = query({
    args: {},
    handler: async (ctx) => {
        const organizationId = await getUserOrganizationId(ctx);

        const appointments = await ctx.db
            .query("appointments")
            .withIndex("by_organization", (q) => q.eq("organizationId", organizationId))
            .order("asc")
            .collect();

        // Enriquecer com detalhes do responsável
        const appointmentsWithDetails = await Promise.all(
            appointments.map(async (appt) => {
                const responsible = await ctx.db.get(appt.responsibleId);
                return {
                    ...appt,
                    responsible: responsible ? {
                        fullName: responsible.fullName,
                        phone: responsible.phone,
                        position: responsible.position
                    } : null
                };
            })
        );

        return appointmentsWithDetails;
    },
});

export const getById = query({
    args: { id: v.id("appointments") },
    handler: async (ctx, args) => {
        const user = await getAuthenticatedUser(ctx);
        const appointment = await ctx.db.get(args.id);

        if (!appointment) {
            throw new Error("Agendamento não encontrado");
        }

        // Verificar se pertence à organização do usuário
        if (user.role !== "super_admin" && appointment.organizationId !== user.organizationId) {
            throw new Error("Acesso negado");
        }

        return appointment;
    },
});

export const create = mutation({
    args: {
        title: v.string(),
        dateTime: v.number(),
        details: v.optional(v.string()),
        type: v.union(v.literal("discipulado"), v.literal("aconselhamento")),
        responsibleId: v.id("people"), // Alterado para people
        personId: v.optional(v.id("people")),
    },
    handler: async (ctx, args) => {
        // 🔒 SEGURANÇA: Obter organização do usuário autenticado
        const organizationId = await getUserOrganizationId(ctx);

        // 🔒 SEGURANÇA: Validar que o responsável pertence à organização
        const responsible = await ctx.db.get(args.responsibleId);
        if (!responsible) {
            throw new Error("Responsável não encontrado.");
        }
        if (responsible.organizationId !== organizationId) {
            throw new Error("Acesso negado. O responsável não pertence à sua organização.");
        }

        // 🔒 SEGURANÇA: Validar que a pessoa (se fornecida) pertence à organização
        if (args.personId) {
            const person = await ctx.db.get(args.personId);
            if (!person) {
                throw new Error("Pessoa não encontrada.");
            }
            if (person.organizationId !== organizationId) {
                throw new Error("Acesso negado. A pessoa não pertence à sua organização.");
            }
        }

        const appointmentId = await ctx.db.insert("appointments", {
            ...args,
            organizationId,
            status: "agendado"
        });

        // TODO: Implementar notificação para people (precisa vincular people -> user ou usar SMS/WhatsApp)
        /*
        const responsible = await ctx.db.get(args.responsibleId);

        if (responsible && responsible.pushToken) {
            await ctx.scheduler.runAfter(0, internal.notifications.sendPush, {
                token: responsible.pushToken,
                title: "Novo Agendamento",
                body: `Você tem um novo ${args.type}: ${args.title}`,
                data: { appointmentId },
            });
        }
        */

        return appointmentId;
    },
});
