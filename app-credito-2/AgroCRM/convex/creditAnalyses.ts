import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

interface CreditFactors {
  name: string;
  weight: number;
  score: number;
  description: string;
}

interface HistoryAnalysis {
  totalVisits: number;
  avgProductivity: number;
  paymentHistory: string;
  consistencyScore: number;
}

// Função auxiliar para calcular score de crédito
function calculateCreditScore(
  visits: any[],
  properties: any[],
  producer: any
): { score: number; factors: CreditFactors[]; history: HistoryAnalysis } {
  let totalScore = 0;
  const factors: CreditFactors[] = [];

  // 1. Histórico de Visitas (30% do score)
  const totalVisits = visits.length;
  const visitScore = Math.min(totalVisits * 10, 100); // Máximo 100 pontos
  const visitWeight = 0.3;
  factors.push({
    name: "Histórico de Visitas",
    weight: visitWeight,
    score: visitScore,
    description: `Total de ${totalVisits} visitas técnicas realizadas`,
  });
  totalScore += visitScore * visitWeight;

  // 2. Produtividade Média (25% do score)
  let avgProductivity = 0;
  let productivityCount = 0;
  
  properties.forEach(property => {
    if (property.productivityHistory && property.productivityHistory.length > 0) {
      property.productivityHistory.forEach((history: any) => {
        avgProductivity += history.productivity;
        productivityCount++;
      });
    }
  });

  if (productivityCount > 0) {
    avgProductivity = avgProductivity / productivityCount;
  }

  // Considera produtividade acima de 60 sacas/hectare como excelente
  const productivityScore = Math.min((avgProductivity / 60) * 100, 100);
  const productivityWeight = 0.25;
  factors.push({
    name: "Produtividade Média",
    weight: productivityWeight,
    score: productivityScore,
    description: `Média de ${avgProductivity.toFixed(1)} sacas/hectare`,
  });
  totalScore += productivityScore * productivityWeight;

  // 3. Infraestrutura da Propriedade (20% do score)
  let infrastructureScore = 0;
  let infrastructureCount = 0;
  
  properties.forEach(property => {
    if (property.infrastructure) {
      infrastructureCount++;
      let propertyScore = 0;
      
      if (property.infrastructure.hasIrrigation) propertyScore += 30;
      if (property.infrastructure.hasStorage) propertyScore += 25;
      if (property.infrastructure.hasMachinery) propertyScore += 25;
      
      // Bônus por tipo de solo favorável
      const soilType = property.infrastructure.soilType?.toLowerCase() || "";
      if (soilType.includes("franco")) propertyScore += 20;
      else if (soilType.includes("argiloso")) propertyScore += 15;
      else if (soilType.includes("arenoso")) propertyScore += 10;
      
      infrastructureScore += Math.min(propertyScore, 100);
    }
  });

  if (infrastructureCount > 0) {
    infrastructureScore = infrastructureScore / infrastructureCount;
  }

  const infrastructureWeight = 0.2;
  factors.push({
    name: "Infraestrutura",
    weight: infrastructureWeight,
    score: infrastructureScore,
    description: "Avaliação de irrigação, armazenamento e maquinário",
  });
  totalScore += infrastructureScore * infrastructureWeight;

  // 4. Consistência das Culturas (15% do score)
  let consistencyScore = 0;
  const allCultures: string[] = [];
  
  properties.forEach(property => {
    if (property.cultures) {
      allCultures.push(...property.cultures);
    }
  });

  if (allCultures.length > 0) {
    const cultureCounts: { [key: string]: number } = {};
    allCultures.forEach(culture => {
      cultureCounts[culture] = (cultureCounts[culture] || 0) + 1;
    });

    const totalCultures = Object.keys(cultureCounts).length;
    const maxCount = Math.max(...Object.values(cultureCounts));
    const consistencyRatio = maxCount / allCultures.length;
    
    // Score baseado na consistência (culturas principais vs diversidade)
    consistencyScore = Math.min((consistencyRatio * 0.7 + (totalCultures > 1 ? 0.3 : 0)) * 100, 100);
  }

  const consistencyWeight = 0.15;
  factors.push({
    name: "Consistência de Culturas",
    weight: consistencyWeight,
    score: consistencyScore,
    description: `${allCultures.length} culturas registradas`,
  });
  totalScore += consistencyScore * consistencyWeight;

  // 5. Área Cultivada (10% do score)
  let totalArea = 0;
  let cultivatedArea = 0;
  
  properties.forEach(property => {
    totalArea += property.totalArea || 0;
    cultivatedArea += property.cultivatedArea || 0;
  });

  const utilizationRatio = totalArea > 0 ? (cultivatedArea / totalArea) : 0;
  const areaScore = Math.min(utilizationRatio * 100, 100);
  const areaWeight = 0.1;
  factors.push({
    name: "Utilização da Área",
    weight: areaWeight,
    score: areaScore,
    description: `${(utilizationRatio * 100).toFixed(1)}% da área cultivada`,
  });
  totalScore += areaScore * areaWeight;

  // Determina nível de risco baseado no score final
  let riskLevel: "low" | "medium" | "high";
  if (totalScore >= 70) riskLevel = "low";
  else if (totalScore >= 40) riskLevel = "medium";
  else riskLevel = "high";

  // Calcula limite recomendado baseado na área e produtividade
  const baseLimitPerHectare = 5000; // R$ 5.000 por hectare
  const productivityMultiplier = Math.min(avgProductivity / 50, 2); // Multiplicador baseado na produtividade
  const riskMultiplier = riskLevel === "low" ? 1.2 : riskLevel === "medium" ? 1.0 : 0.7;
  const recommendedLimit = cultivatedArea * baseLimitPerHectare * productivityMultiplier * riskMultiplier;

  const historyAnalysis: HistoryAnalysis = {
    totalVisits,
    avgProductivity,
    paymentHistory: "Sem histórico de pagamentos", // Seria implementado com dados reais
    consistencyScore,
  };

  return {
    score: Math.round(totalScore),
    factors,
    history: historyAnalysis,
  };
}

export const createCreditAnalysis = mutation({
  args: {
    producerId: v.id("producers"),
  },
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

    // Busca visitas e propriedades do produtor
    const visits = await ctx.db
      .query("visits")
      .withIndex("by_producer", (q) => q.eq("producerId", args.producerId))
      .collect();

    const properties = await ctx.db
      .query("properties")
      .withIndex("by_producer", (q) => q.eq("producerId", args.producerId))
      .collect();

    // Calcula análise de crédito
    const analysis = calculateCreditScore(visits, properties, producer);

    // Cria análise no banco de dados
    const analysisId = await ctx.db.insert("creditAnalyses", {
      producerId: args.producerId,
      score: analysis.score,
      riskLevel: analysis.score >= 70 ? "low" : analysis.score >= 40 ? "medium" : "high",
      recommendedLimit: Math.round(
        properties.reduce((sum, prop) => sum + (prop.cultivatedArea || 0), 0) * 
        (analysis.score / 100) * 5000
      ),
      factors: analysis.factors,
      historyAnalysis: analysis.history,
      analysisDate: Date.now(),
      status: "active",
    });

    // Atualiza o score de crédito do produtor
    await ctx.db.patch(args.producerId, {
      creditScore: analysis.score,
      creditStatus: analysis.score >= 60 ? "approved" : analysis.score >= 30 ? "pending" : "denied",
    });

    return analysisId;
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

    // Busca a análise mais recente
    const analyses = await ctx.db
      .query("creditAnalyses")
      .withIndex("by_producer", (q) => q.eq("producerId", args.producerId))
      .order("desc")
      .collect();

    return analyses.length > 0 ? analyses[0] : null;
  },
});

export const getAllCreditAnalyses = query({
  handler: async (ctx) => {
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

    // Busca todos os produtores do usuário
    const producers = await ctx.db
      .query("producers")
      .withIndex("by_user", (q) => q.eq("userId", user._id))
      .collect();

    const analyses = [];
    for (const producer of producers) {
      const analysis = await ctx.db
        .query("creditAnalyses")
        .withIndex("by_producer", (q) => q.eq("producerId", producer._id))
        .order("desc")
        .first();
      
      if (analysis) {
        analyses.push({
          ...analysis,
          producerName: producer.name,
          producerCpfCnpj: producer.cpfCnpj,
        });
      }
    }

    return analyses;
  },
});

export const updateCreditAnalysisStatus = mutation({
  args: {
    analysisId: v.id("creditAnalyses"),
    status: v.union(v.literal("active"), v.literal("expired")),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new Error("Not authenticated");
    }

    const user = await ctx.db
      .query("users")
      .withIndex("by_email", (q) => q.eq("email", identity.email as string))
      .first();

    if (!user) {
      throw new Error("User not found");
    }

    const analysis = await ctx.db.get(args.analysisId);
    if (!analysis) {
      throw new Error("Credit analysis not found");
    }

    // Verifica se o produtor da análise pertence ao usuário
    const producer = await ctx.db.get(analysis.producerId);
    if (!producer || producer.userId !== user._id) {
      throw new Error("Access denied");
    }

    return await ctx.db.patch(args.analysisId, { status: args.status });
  },
});
