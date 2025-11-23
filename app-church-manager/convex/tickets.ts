import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { getUserOrganizationId } from "./auth";

/**
 * Gera um código QR único para o ticket
 */
function generateQRCode(): string {
    return `TICKET-${Date.now()}-${Math.random().toString(36).substring(2, 15)}`;
}

/**
 * Criar um novo ticket/inscrição para um evento
 */
export const create = mutation({
    args: {
        eventId: v.id("events"),
        personId: v.optional(v.id("people")),
        buyerName: v.string(),
        buyerEmail: v.optional(v.string()),
        buyerPhone: v.optional(v.string()),
        paymentMethod: v.optional(v.union(
            v.literal("free"),
            v.literal("pix"),
            v.literal("card"),
            v.literal("cash"),
            v.literal("other")
        )),
        amount: v.optional(v.number()),
    },
    handler: async (ctx, args) => {
        const organizationId = await getUserOrganizationId(ctx);

        // Verificar se o evento existe e pertence à organização
        const event = await ctx.db.get(args.eventId);
        if (!event || event.organizationId !== organizationId) {
            throw new Error("Evento não encontrado");
        }

        // Verificar se ainda há ingressos disponíveis
        if (event.ticketEnabled && event.ticketCapacity) {
            const soldTickets = event.ticketsSold || 0;
            if (soldTickets >= event.ticketCapacity) {
                throw new Error("Ingressos esgotados");
            }
        }

        // Criar o ticket
        const ticketId = await ctx.db.insert("tickets", {
            organizationId,
            eventId: args.eventId,
            personId: args.personId,
            buyerName: args.buyerName,
            buyerEmail: args.buyerEmail,
            buyerPhone: args.buyerPhone,
            status: event.ticketPrice === 0 ? "confirmed" : "pending",
            paymentMethod: args.paymentMethod,
            amount: args.amount,
            purchaseDate: Date.now(),
            confirmationDate: event.ticketPrice === 0 ? Date.now() : undefined,
            qrCode: generateQRCode(),
        });

        // Atualizar contador de ingressos vendidos
        if (event.ticketEnabled) {
            await ctx.db.patch(args.eventId, {
                ticketsSold: (event.ticketsSold || 0) + 1,
            });
        }

        return ticketId;
    },
});

/**
 * Confirmar pagamento de um ticket
 */
export const confirm = mutation({
    args: {
        ticketId: v.id("tickets"),
    },
    handler: async (ctx, args) => {
        const organizationId = await getUserOrganizationId(ctx);

        const ticket = await ctx.db.get(args.ticketId);
        if (!ticket || ticket.organizationId !== organizationId) {
            throw new Error("Ticket não encontrado");
        }

        if (ticket.status !== "pending") {
            throw new Error("Ticket já foi confirmado ou cancelado");
        }

        await ctx.db.patch(args.ticketId, {
            status: "confirmed",
            confirmationDate: Date.now(),
        });

        return args.ticketId;
    },
});

/**
 * Cancelar um ticket
 */
export const cancel = mutation({
    args: {
        ticketId: v.id("tickets"),
        reason: v.optional(v.string()),
    },
    handler: async (ctx, args) => {
        const organizationId = await getUserOrganizationId(ctx);

        const ticket = await ctx.db.get(args.ticketId);
        if (!ticket || ticket.organizationId !== organizationId) {
            throw new Error("Ticket não encontrado");
        }

        if (ticket.status === "used") {
            throw new Error("Não é possível cancelar um ticket já utilizado");
        }

        // Atualizar ticket
        await ctx.db.patch(args.ticketId, {
            status: "cancelled",
            notes: args.reason,
        });

        // Decrementar contador de ingressos vendidos
        const event = await ctx.db.get(ticket.eventId);
        if (event && event.ticketEnabled && event.ticketsSold) {
            await ctx.db.patch(ticket.eventId, {
                ticketsSold: Math.max(0, event.ticketsSold - 1),
            });
        }

        return args.ticketId;
    },
});

/**
 * Fazer check-in de um ticket (marcar como usado)
 */
export const checkIn = mutation({
    args: {
        qrCode: v.string(),
    },
    handler: async (ctx, args) => {
        const organizationId = await getUserOrganizationId(ctx);

        // Buscar ticket pelo QR code
        const ticket = await ctx.db
            .query("tickets")
            .withIndex("by_qr_code", (q) => q.eq("qrCode", args.qrCode))
            .first();

        if (!ticket || ticket.organizationId !== organizationId) {
            throw new Error("Ticket não encontrado");
        }

        if (ticket.status !== "confirmed") {
            throw new Error("Ticket não está confirmado");
        }

        if (ticket.status === "used") {
            throw new Error("Ticket já foi utilizado");
        }

        await ctx.db.patch(ticket._id, {
            status: "used",
            checkInDate: Date.now(),
        });

        return ticket._id;
    },
});

/**
 * Buscar tickets de um usuário/pessoa
 */
export const getMyTickets = query({
    args: {
        personId: v.optional(v.id("people")),
    },
    handler: async (ctx, args) => {
        const organizationId = await getUserOrganizationId(ctx);

        let tickets;
        if (args.personId) {
            tickets = await ctx.db
                .query("tickets")
                .withIndex("by_person", (q) => q.eq("personId", args.personId))
                .filter((q) => q.eq(q.field("organizationId"), organizationId))
                .collect();
        } else {
            tickets = await ctx.db
                .query("tickets")
                .withIndex("by_organization", (q) => q.eq("organizationId", organizationId))
                .collect();
        }

        // Buscar dados dos eventos
        const ticketsWithEvents = await Promise.all(
            tickets.map(async (ticket) => {
                const event = await ctx.db.get(ticket.eventId);
                return {
                    ...ticket,
                    event,
                };
            })
        );

        return ticketsWithEvents;
    },
});

/**
 * Buscar todos os tickets de um evento específico
 */
export const getEventTickets = query({
    args: {
        eventId: v.id("events"),
    },
    handler: async (ctx, args) => {
        const organizationId = await getUserOrganizationId(ctx);

        const tickets = await ctx.db
            .query("tickets")
            .withIndex("by_event", (q) => q.eq("eventId", args.eventId))
            .filter((q) => q.eq(q.field("organizationId"), organizationId))
            .collect();

        return tickets;
    },
});

/**
 * Validar QR Code e retornar informações do ticket
 */
export const validateQRCode = query({
    args: {
        qrCode: v.string(),
    },
    handler: async (ctx, args) => {
        const organizationId = await getUserOrganizationId(ctx);

        const ticket = await ctx.db
            .query("tickets")
            .withIndex("by_qr_code", (q) => q.eq("qrCode", args.qrCode))
            .first();

        if (!ticket || ticket.organizationId !== organizationId) {
            return null;
        }

        const event = await ctx.db.get(ticket.eventId);
        const person = ticket.personId ? await ctx.db.get(ticket.personId) : null;

        return {
            ticket,
            event,
            person,
        };
    },
});

/**
 * Obter estatísticas de um evento
 */
export const getEventStats = query({
    args: {
        eventId: v.id("events"),
    },
    handler: async (ctx, args) => {
        const organizationId = await getUserOrganizationId(ctx);

        const event = await ctx.db.get(args.eventId);
        if (!event || event.organizationId !== organizationId) {
            throw new Error("Evento não encontrado");
        }

        const tickets = await ctx.db
            .query("tickets")
            .withIndex("by_event", (q) => q.eq("eventId", args.eventId))
            .collect();

        const stats = {
            total: tickets.length,
            confirmed: tickets.filter(t => t.status === "confirmed").length,
            pending: tickets.filter(t => t.status === "pending").length,
            cancelled: tickets.filter(t => t.status === "cancelled").length,
            used: tickets.filter(t => t.status === "used").length,
            totalRevenue: tickets
                .filter(t => t.status === "confirmed" || t.status === "used")
                .reduce((sum, t) => sum + (t.amount || 0), 0),
            availableSpots: event.ticketCapacity
                ? event.ticketCapacity - (event.ticketsSold || 0)
                : null,
        };

        return stats;
    },
});
