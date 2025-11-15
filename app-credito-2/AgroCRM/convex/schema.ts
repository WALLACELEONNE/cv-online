import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  users: defineTable({
    email: v.string(),
    name: v.string(),
    role: v.union(v.literal("consultant"), v.literal("admin"), v.literal("viewer")),
    avatarUrl: v.optional(v.string()),
    preferences: v.optional(v.object({})),
    createdAt: v.number(),
    updatedAt: v.number(),
  }).index("by_email", ["email"]),

  producers: defineTable({
    userId: v.id("users"),
    name: v.string(),
    cpfCnpj: v.string(),
    phone: v.string(),
    email: v.string(),
    address: v.object({
      street: v.string(),
      city: v.string(),
      state: v.string(),
      zipCode: v.string(),
      complement: v.optional(v.string()),
    }),
    creditStatus: v.union(v.literal("approved"), v.literal("pending"), v.literal("denied")),
    creditScore: v.number(),
    documents: v.optional(v.array(v.object({
      type: v.string(),
      url: v.string(),
      name: v.string(),
    }))),
    createdAt: v.number(),
    updatedAt: v.number(),
  }).index("by_user", ["userId"]).index("by_cpf_cnpj", ["cpfCnpj"]),

  properties: defineTable({
    producerId: v.id("producers"),
    name: v.string(),
    type: v.union(v.literal("fazenda"), v.literal("sítio"), v.literal("chácara")),
    totalArea: v.number(),
    cultivatedArea: v.number(),
    location: v.object({
      latitude: v.number(),
      longitude: v.number(),
      address: v.string(),
    }),
    cultures: v.array(v.string()),
    productivityHistory: v.array(v.object({
      year: v.number(),
      culture: v.string(),
      productivity: v.number(),
      plantedArea: v.number(),
    })),
    infrastructure: v.object({
      hasIrrigation: v.boolean(),
      hasStorage: v.boolean(),
      hasMachinery: v.boolean(),
      soilType: v.string(),
    }),
    createdAt: v.number(),
  }).index("by_producer", ["producerId"]),

  visits: defineTable({
    userId: v.id("users"),
    producerId: v.id("producers"),
    propertyId: v.id("properties"),
    visitDate: v.number(),
    location: v.object({
      latitude: v.number(),
      longitude: v.number(),
      accuracy: v.number(),
    }),
    type: v.union(
      v.literal("pré-plantio"), 
      v.literal("plantio"), 
      v.literal("pós-plantio"), 
      v.literal("auditoria")
    ),
    observations: v.string(),
    technicalData: v.object({
      seedQuality: v.optional(v.number()),
      soilCondition: v.optional(v.number()),
      climate: v.optional(v.number()),
      pests: v.optional(v.number()),
      generalStatus: v.optional(v.number()),
    }),
    status: v.union(v.literal("draft"), v.literal("completed"), v.literal("synced")),
    createdAt: v.number(),
    syncedAt: v.optional(v.number()),
  }).index("by_user", ["userId"]).index("by_producer", ["producerId"]),

  photos: defineTable({
    visitId: v.id("visits"),
    storageId: v.string(),
    location: v.object({
      latitude: v.number(),
      longitude: v.number(),
      accuracy: v.number(),
    }),
    metadata: v.object({
      width: v.number(),
      height: v.number(),
      fileSize: v.number(),
      mimeType: v.string(),
    }),
    createdAt: v.number(),
  }).index("by_visit", ["visitId"]),

  creditAnalyses: defineTable({
    producerId: v.id("producers"),
    score: v.number(),
    riskLevel: v.union(v.literal("low"), v.literal("medium"), v.literal("high")),
    recommendedLimit: v.number(),
    factors: v.array(v.object({
      name: v.string(),
      weight: v.number(),
      score: v.number(),
      description: v.string(),
    })),
    historyAnalysis: v.object({
      totalVisits: v.number(),
      avgProductivity: v.number(),
      paymentHistory: v.string(),
      consistencyScore: v.number(),
    }),
    analysisDate: v.number(),
    status: v.union(v.literal("active"), v.literal("expired")),
  }).index("by_producer", ["producerId"]),
});