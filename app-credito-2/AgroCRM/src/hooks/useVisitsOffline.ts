import { useState, useEffect } from 'react';

export interface Visit {
  _id: string;
  producerId: string;
  propertyId: string;
  date: string;
  type: 'initial' | 'monitoring' | 'harvest' | 'emergency';
  rating: number;
  notes: string;
  gpsLatitude?: number;
  gpsLongitude?: number;
  photos: string[];
  createdAt: string;
  updatedAt: string;
  status?: string;
  results?: string;
  nextSteps?: string;
  duration?: string;
  attendees?: string;
  location?: string;
}

export interface CreateVisitData {
  producerId: string;
  propertyId: string;
  date: string;
  type: 'initial' | 'monitoring' | 'harvest' | 'emergency';
  rating: number;
  notes: string;
  gpsLatitude?: number;
  gpsLongitude?: number;
  photos: string[];
}

const mockVisits: Visit[] = [
  {
    _id: 'visit1',
    producerId: 'producer1',
    propertyId: 'property1',
    date: '2024-11-10',
    type: 'initial',
    rating: 4.5,
    notes: 'Primeira visita técnica. Produtor muito organizado e com boa infraestrutura.',
    gpsLatitude: -22.9068,
    gpsLongitude: -47.0558,
    photos: ['photo1', 'photo2'],
    createdAt: '2024-11-10T10:00:00Z',
    updatedAt: '2024-11-10T10:00:00Z'
  },
  {
    _id: 'visit2',
    producerId: 'producer1',
    propertyId: 'property2',
    date: '2024-11-12',
    type: 'monitoring',
    rating: 4.2,
    notes: 'Acompanhamento da safra de soja. Boa germinação e desenvolvimento das plantas.',
    gpsLatitude: -22.9070,
    gpsLongitude: -47.0560,
    photos: ['photo3'],
    createdAt: '2024-11-12T14:30:00Z',
    updatedAt: '2024-11-12T14:30:00Z'
  },
  {
    _id: 'visit3',
    producerId: 'producer2',
    propertyId: 'property3',
    date: '2024-11-08',
    type: 'harvest',
    rating: 3.8,
    notes: 'Colheita de milho safrinha. Produtividade abaixo do esperado devido à seca.',
    gpsLatitude: -22.9100,
    gpsLongitude: -47.0600,
    photos: ['photo4', 'photo5'],
    createdAt: '2024-11-08T08:15:00Z',
    updatedAt: '2024-11-08T08:15:00Z'
  }
];

export function useVisitsOffline() {
  const [visits, setVisits] = useState<Visit[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Simulate loading from local storage
    const loadVisits = async () => {
      try {
        setLoading(true);
        // Simulate network delay
        await new Promise(resolve => setTimeout(resolve, 500));
        setVisits(mockVisits);
        setError(null);
      } catch (err) {
        setError('Erro ao carregar visitas');
      } finally {
        setLoading(false);
      }
    };

    loadVisits();
  }, []);

  const createVisit = async (data: CreateVisitData): Promise<string> => {
    try {
      const newVisit: Visit = {
        _id: `visit${Date.now()}`,
        ...data,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      
      setVisits(prev => [...prev, newVisit]);
      return newVisit._id;
    } catch (err) {
      throw new Error('Erro ao criar visita');
    }
  };

  const getVisitsByProducer = (producerId: string) => {
    return visits.filter(visit => visit.producerId === producerId);
  };

  const getRecentVisits = (limit: number = 10) => {
    return visits
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, limit);
  };

  return {
    visits,
    loading,
    error,
    createVisit,
    getVisitsByProducer,
    getRecentVisits
  };
}