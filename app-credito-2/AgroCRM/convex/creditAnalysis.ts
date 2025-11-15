import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const analyzeCredit = mutation({
  args: { producerId: v.id("producers") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity || !identity.email) {
      throw new Error("Not authenticated");
    }

    const user = await ctx.db
      .query("users")
      .withIndex("by_email", (q) => q.eq("email", identity.email as string))
      .first();

    if (!user) {
      throw new Error("User not found");
    }

    // Verifica se o produtor existe e pertence ao usuário
    const producer = await ctx.db.get(args.producerId);
    if (!producer || producer.userId !== user._id) {
      throw new Error("Producer not found or access denied");
    }

    // Busca histórico de visitas e propriedades
    const visits = await ctx.db
      .query("visits")
      .withIndex("by_producer", (q) => q.eq("producerId", args.producerId))
      .collect();

    const properties = await ctx.db
      .query("properties")
      .withIndex("by_producer", (q) => q.eq("producerId", args.producerId))
      .collect();

    // Calcula score baseado em múltiplos fatores
    const score = calculateCreditScore(producer, visits, properties);
    const riskLevel = getRiskLevel(score);
    const recommendedLimit = calculateRecommendedLimit(score, properties);
    const factors = generateCreditFactors(producer, visits, properties);
    const historyAnalysis = analyzeHistory(visits);

    // Remove análises anteriores ativas
    const existingAnalyses = await ctx.db
      .query("creditAnalyses")
      .withIndex("by_producer", (q) => q.eq("producerId", args.producerId))
      .filter((q) => q.eq(q.field("status"), "active"))
      .collect();

    for (const analysis of existingAnalyses) {
      await ctx.db.patch(analysis._id, { status: "expired" });
    }

    return await ctx.db.insert("creditAnalyses", {
      producerId: args.producerId,
      score,
      riskLevel,
      recommendedLimit,
      factors,
      historyAnalysis,
      analysisDate: Date.now(),
      status: "active",
    });
  },
});

export const getCreditAnalysis = query({
  args: { producerId: v.id("producers") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity || !identity.email) {
      throw new Error("Not authenticated");
    }

    const user = await ctx.db
      .query("users")
      .withIndex("by_email", (q) => q.eq("email", identity.email as string))
      .first();

    if (!user) {
      throw new Error("User not found");
    }

    // Verifica se o produtor existe e pertence ao usuário
    const producer = await ctx.db.get(args.producerId);
    if (!producer || producer.userId !== user._id) {
      throw new Error("Producer not found or access denied");
    }

    return await ctx.db
      .query("creditAnalyses")
      .withIndex("by_producer", (q) => q.eq("producerId", args.producerId))
      .filter((q) => q.eq(q.field("status"), "active"))
      .first();
  },
});

function calculateCreditScore(producer: any, visits: any[], properties: any[]): number {
  let score = 500; // Score base

  // Fatores de visitas
  if (visits.length >= 10) score += 100;
  else if (visits.length >= 5) score += 50;
  else if (visits.length >= 2) score += 25;

  // Análise de consistência das visitas
  const recentVisits = visits.filter(v => Date.now() - v.createdAt < 365 * 24 * 60 * 60 * 1000);
  const visitConsistency = recentVisits.length / Math.max(1, visits.length);
  score += Math.floor(visitConsistency * 50);

  // Fatores de propriedades
  if (properties.length > 0) score += 100;

  // Análise de produtividade
  let totalProductivity = 0;
  let productivityCount = 0;

  for (const property of properties) {
    if (property.productivityHistory && property.productivityHistory.length > 0) {
      const avgProductivity = property.productivityHistory.reduce((acc: number, record: any) => {
        return acc + record.productivity;
      }, 0) / property.productivityHistory.length;
      
      totalProductivity += avgProductivity;
      productivityCount++;
    }
  }

  const avgProductivity = productivityCount > 0 ? totalProductivity / productivityCount : 0;
  
  if (avgProductivity > 80) score += 100;
  else if (avgProductivity > 60) score += 75;
  else if (avgProductivity > 40) score += 50;
  else if (avgProductivity > 20) score += 25;

  // Fatores de infraestrutura
  for (const property of properties) {
    if (property.infrastructure.hasIrrigation) score += 20;
    if (property.infrastructure.hasStorage) score += 15;
    if (property.infrastructure.hasMachinery) score += 15;
  }

  // Limita o score entre 300 e 900
  return Math.min(Math.max(score, 300), 900);
}

function getRiskLevel(score: number): "low" | "medium" | "high" {
  if (score >= 700) return "low";
  if (score >= 500) return "medium";
  return "high";
}

function calculateRecommendedLimit(score: number, properties: any[]): number {
  const baseLimit = 50000; // Limite base de R$ 50.000
  const scoreMultiplier = score / 500; // Multiplicador baseado no score
  const propertyMultiplier = Math.min(properties.length * 0.2, 2); // Multiplicador por propriedades
  
  return Math.floor(baseLimit * scoreMultiplier * propertyMultiplier);
}

function generateCreditFactors(producer: any, visits: any[], properties: any[]): any[] {
  const factors = [];

  // Fator de histórico de visitas
  factors.push({
    name: "Histórico de Visitas",
    weight: 0.25,
    score: Math.min(visits.length * 10, 100),
    description: `Total de ${visits.length} visitas registradas`,
  });

  // Fator de propriedades
  factors.push({
    name: "Número de Propriedades",
    weight: 0.20,
    score: Math.min(properties.length * 20, 100),
    description: `${properties.length} propriedade(s) cadastrada(s)`,
  });

  // Fator de produtividade média
  let avgProductivity = 0;
  if (properties.length > 0) {
    const totalProductivity = properties.reduce((acc, prop) => {
      if (prop.productivityHistory && prop.productivityHistory.length > 0) {
        const propAvg = prop.productivityHistory.reduce((sum: number, record: any) => {
          return sum + record.productivity;
        }, 0) / prop.productivityHistory.length;
        return acc + propAvg;
      }
      return acc;
    }, 0);
    avgProductivity = totalProductivity / properties.length;
  }

  factors.push({
    name: "Produtividade Média",
    weight: 0.30,
    score: Math.min(avgProductivity, 100),
    description: `Produtividade média de ${avgProductivity.toFixed(1)} sacas/hectare`,
  });

  // Fator de infraestrutura
  let infrastructureScore = 0;
  for (const property of properties) {
    if (property.infrastructure.hasIrrigation) infrastructureScore += 25;
    if (property.infrastructure.hasStorage) infrastructureScore += 15;
    if (property.infrastructure.hasMachinery) infrastructureScore += 15;
  }
  infrastructureScore = Math.min(infrastructureScore, 100);

  factors.push({
    name: "Infraestrutura",
    weight: 0.25,
    score: infrastructureScore,
    description: "Presença de irrigação, armazenamento e maquinário",
  });

  return factors;
}

function analyzeHistory(visits: any[]): any {
  const totalVisits = visits.length;
  
  // Calcula produtividade média das visitas
  let avgProductivity = 0;
  let productivityCount = 0;
  
  for (const visit of visits) {
    if (visit.technicalData && visit.technicalData.generalStatus) {
      avgProductivity += visit.technicalData.generalStatus;
      productivityCount++;
    }
  }
  
  if (productivityCount > 0) {
    avgProductivity = avgProductivity / productivityCount;
  }

  return {
    totalVisits,
    avgProductivity: Math.round(avgProductivity * 10) / 10,
    paymentHistory: "Sem histórico de pagamentos registrado",
    consistencyScore: Math.min(totalVisits * 10, 100),
  };
}
