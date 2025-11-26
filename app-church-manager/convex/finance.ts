import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const getTransactions = query({
    args: {
        organizationId: v.id("organizations"),
        startDate: v.optional(v.string()),
        endDate: v.optional(v.string()),
        limit: v.optional(v.number()),
    },
    handler: async (ctx, args) => {
        let transactions = await ctx.db
            .query("transactions")
            .withIndex("by_org_date", (q) =>
                q.eq("organizationId", args.organizationId)
            )
            .order("desc")
            .collect();

        // Filter in memory for date range if needed (since we used order desc, we can't easily range filter in the same query without complex index usage or multiple queries, but for now memory filter is fine for reasonable dataset)
        // Actually, let's refine. If we want range, we should use range query but then we can't easily sort desc without client side sort or another index.
        // For simplicity, let's fetch all (or limit) and filter. 

        if (args.startDate) {
            transactions = transactions.filter((t) => t.date >= args.startDate!);
        }
        if (args.endDate) {
            transactions = transactions.filter((t) => t.date <= args.endDate!);
        }

        return transactions.slice(0, args.limit || 50);
    },
});

export const createTransaction = mutation({
    args: {
        organizationId: v.id("organizations"),
        type: v.union(v.literal("income"), v.literal("expense")),
        amount: v.number(),
        description: v.string(),
        category: v.string(),
        date: v.string(),

        // Campos do OCR (opcionais)
        merchant: v.optional(v.string()),
        merchantCnpj: v.optional(v.string()),
        documentNumber: v.optional(v.string()),
        dueDate: v.optional(v.string()),
        processingDate: v.optional(v.string()),

        paymentMethod: v.optional(v.string()),
        status: v.union(v.literal("pending"), v.literal("completed"), v.literal("cancelled")),
        attachmentId: v.optional(v.id("_storage")),
    },
    handler: async (ctx, args) => {
        const id = await ctx.db.insert("transactions", {
            ...args,
        });
        return id;
    },
});

export const getSummary = query({
    args: {
        organizationId: v.id("organizations"),
        startDate: v.string(),
        endDate: v.string(),
    },
    handler: async (ctx, args) => {
        const transactions = await ctx.db
            .query("transactions")
            .withIndex("by_org_date", (q) => q.eq("organizationId", args.organizationId))
            .collect(); // Fetching all for org then filtering might be slow eventually, but ok for MVP.

        const filtered = transactions.filter(t => t.date >= args.startDate && t.date <= args.endDate);

        let income = 0;
        let expense = 0;

        filtered.forEach(t => {
            if (t.status === "completed") {
                if (t.type === "income") income += t.amount;
                else expense += t.amount;
            }
        });

        return {
            income,
            expense,
            balance: income - expense
        };
    }
});

export const getMonthlyStats = query({
    args: {
        organizationId: v.id("organizations"),
        year: v.string(), // "2023"
    },
    handler: async (ctx, args) => {
        const start = `${args.year}-01-01`;
        const end = `${args.year}-12-31`;

        const transactions = await ctx.db
            .query("transactions")
            .withIndex("by_org_date", (q) => q.eq("organizationId", args.organizationId))
            .collect();

        const filtered = transactions.filter(t => t.date >= start && t.date <= end);

        const monthlyData = Array(12).fill(0).map((_, i) => ({ month: i, income: 0, expense: 0 }));

        filtered.forEach(t => {
            if (t.status === "completed") {
                const month = new Date(t.date).getMonth(); // 0-11
                if (t.type === "income") monthlyData[month].income += t.amount;
                else monthlyData[month].expense += t.amount;
            }
        });

        return monthlyData;
    }
});
