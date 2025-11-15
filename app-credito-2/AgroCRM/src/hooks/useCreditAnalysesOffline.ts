import { useState, useEffect } from 'react';

export interface CreditAnalysis {
  _id: string;
  producerId: string;
  score: number;
  riskLevel: 'low' | 'medium' | 'high';
  recommendedLimit: number;
  factors: CreditFactors[];
  history: HistoryAnalysis;
  createdAt: string;
  updatedAt: string;
}

export interface CreditFactors {
  name: string;
  weight: number;
  score: number;
  description: string;
}

export interface HistoryAnalysis {
  totalVisits: number;
  averageRating: number;
  visitFrequency: number;
  lastVisitDate: string;
}

const mockCreditAnalyses: CreditAnalysis[] = [
  {
    _id: 'analysis1',
    producerId: 'producer1',
    score: 85,
    riskLevel: 'low',
    recommendedLimit: 500000,
    factors: [
      {
        name: 'Histórico de Visitas',
        weight: 30,
        score: 90,
        description: 'Mais de 10 visitas realizadas com boa frequência'
      },
      {
        name: 'Produtividade',
        weight: 25,
        score: 85,
        description: 'Boa produtividade média de 60 sacas/hectare'
      },
      {
        name: 'Infraestrutura',
        weight: 20,
        score: 80,
        description: 'Infraestrutura adequada com boa manutenção'
      },
      {
        name: 'Consistência de Cultura',
        weight: 15,
        score: 85,
        description: 'Cultura consistente e bem planejada'
      },
      {
        name: 'Utilização da Área',
        weight: 10,
        score: 75,
        description: 'Boa utilização da área disponível'
      }
    ],
    history: {
      totalVisits: 12,
      averageRating: 4.3,
      visitFrequency: 2.5,
      lastVisitDate: '2024-11-12'
    },
    createdAt: '2024-11-13T10:00:00Z',
    updatedAt: '2024-11-13T10:00:00Z'
  },
  {
    _id: 'analysis2',
    producerId: 'producer2',
    score: 65,
    riskLevel: 'medium',
    recommendedLimit: 200000,
    factors: [
      {
        name: 'Histórico de Visitas',
        weight: 30,
        score: 70,
        description: 'Poucas visitas realizadas, necessário mais acompanhamento'
      },
      {
        name: 'Produtividade',
        weight: 25,
        score: 60,
        description: 'Produtividade média de 45 sacas/hectare'
      },
      {
        name: 'Infraestrutura',
        weight: 20,
        score: 65,
        description: 'Infraestrutura básica, requer melhorias'
      },
      {
        name: 'Consistência de Cultura',
        weight: 15,
        score: 70,
        description: 'Cultura com algumas variações'
      },
      {
        name: 'Utilização da Área',
        weight: 10,
        score: 60,
        description: 'Utilização média da área'
      }
    ],
    history: {
      totalVisits: 5,
      averageRating: 3.6,
      visitFrequency: 1.2,
      lastVisitDate: '2024-11-08'
    },
    createdAt: '2024-11-09T10:00:00Z',
    updatedAt: '2024-11-09T10:00:00Z'
  }
];

export function useCreditAnalysesOffline() {
  const [analyses, setAnalyses] = useState<CreditAnalysis[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Simulate loading from local storage
    const loadAnalyses = async () => {
      try {
        setLoading(true);
        // Simulate network delay
        await new Promise(resolve => setTimeout(resolve, 300));
        setAnalyses(mockCreditAnalyses);
        setError(null);
      } catch (err) {
        setError('Erro ao carregar análises de crédito');
      } finally {
        setLoading(false);
      }
    };

    loadAnalyses();
  }, []);

  const getAnalysisByProducer = (producerId: string) => {
    return analyses.find(analysis => analysis.producerId === producerId);
  };

  const createAnalysis = async (producerId: string): Promise<CreditAnalysis | null> => {
    try {
      // Simulate automatic credit analysis calculation
      const visits = [/* mock visits data */];
      const properties = [/* mock properties data */];
      
      // Simple mock calculation
      const score = Math.floor(Math.random() * 40) + 60; // 60-100
      const riskLevel = score >= 80 ? 'low' : score >= 60 ? 'medium' : 'high';
      const recommendedLimit = score * 10000;
      
      const newAnalysis: CreditAnalysis = {
        _id: `analysis${Date.now()}`,
        producerId,
        score,
        riskLevel,
        recommendedLimit,
        factors: [
          {
            name: 'Histórico de Visitas',
            weight: 30,
            score: Math.floor(Math.random() * 30) + 70,
            description: 'Análise baseada no histórico de visitas'
          },
          {
            name: 'Produtividade',
            weight: 25,
            score: Math.floor(Math.random() * 30) + 70,
            description: 'Análise de produtividade média'
          },
          {
            name: 'Infraestrutura',
            weight: 20,
            score: Math.floor(Math.random() * 30) + 70,
            description: 'Análise de infraestrutura disponível'
          },
          {
            name: 'Consistência de Cultura',
            weight: 15,
            score: Math.floor(Math.random() * 30) + 70,
            description: 'Análise de consistência na cultura'
          },
          {
            name: 'Utilização da Área',
            weight: 10,
            score: Math.floor(Math.random() * 30) + 70,
            description: 'Análise de utilização da área'
          }
        ],
        history: {
          totalVisits: Math.floor(Math.random() * 15) + 5,
          averageRating: Math.random() * 2 + 3, // 3-5
          visitFrequency: Math.random() * 3 + 1, // 1-4
          lastVisitDate: new Date().toISOString().split('T')[0]
        },
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      
      setAnalyses(prev => [...prev, newAnalysis]);
      return newAnalysis;
    } catch (err) {
      throw new Error('Erro ao criar análise de crédito');
    }
  };

  return {
    analyses,
    loading,
    error,
    getAnalysisByProducer,
    createAnalysis
  };
}