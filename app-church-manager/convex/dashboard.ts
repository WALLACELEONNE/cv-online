import { query } from "./_generated/server";
import { getUserOrganizationId } from "./auth";

export const getStats = query({
    args: {},
    handler: async (ctx) => {
        const identity = await ctx.auth.getUserIdentity();
        if (!identity) {
            return null;
        }

        const organizationId = await getUserOrganizationId(ctx);

        if (!organizationId) return null;

        // Buscar pessoas da organização
        const people = await ctx.db
            .query("people")
            .withIndex("by_organization", (q) => q.eq("organizationId", organizationId))
            .collect();

        const members = people.filter(p => p.role !== "visitante").length;
        const visitors = people.filter(p => p.role === "visitante").length;

        // Buscar eventos futuros
        const now = Date.now();
        const events = await ctx.db
            .query("events")
            .withIndex("by_organization", (q) => q.eq("organizationId", organizationId))
            .collect();

        const futureEvents = events.filter(e => e.startTime >= now);

        // Buscar próximos 3 eventos
        const nextEvents = futureEvents
            .sort((a, b) => a.startTime - b.startTime)
            .slice(0, 3);

        return {
            members,
            visitors,
            totalPeople: people.length,
            eventsCount: futureEvents.length,
            nextEvents, // Retorna lista de eventos
        };
    },
});
