import { useState, useEffect } from "react";

interface Producer {
  _id: string;
  name: string;
  email?: string;
  phone: string;
  cpfCnpj: string;
  creditStatus: "approved" | "pending" | "denied";
  creditScore: number;
  address?: {
    street?: string;
    city?: string;
    state?: string;
    zipCode?: string;
    complement?: string;
  };
  properties?: Property[];
  createdAt: number;
  updatedAt: number;
}

interface Property {
  _id: string;
  name: string;
  area?: number;
  location?: {
    latitude?: number;
    longitude?: number;
  };
  type?: string;
  totalArea?: number;
  cultivatedArea?: number;
  cultures?: string[];
}

// Dados mockados de produtores para teste offline
const MOCK_PRODUCERS: Producer[] = [
  {
    _id: "producer-1",
    name: "João da Silva Santos",
    email: "joao.santos@email.com",
    phone: "(11) 98765-4321",
    cpfCnpj: "123.456.789-09",
    creditStatus: "approved",
    creditScore: 85,
    address: {
      street: "Rua das Palmeiras, 123",
      city: "Campinas",
      state: "SP",
      zipCode: "13000-000",
      complement: "Fazenda Verde",
    },
    properties: [
      {
        _id: "property-1",
        name: "Fazenda Verde",
        area: 150.5,
        location: { latitude: -22.9099, longitude: -47.0626 }
      },
      {
        _id: "property-2",
        name: "Sítio São José",
        area: 85.2,
        location: { latitude: -22.8956, longitude: -47.0712 }
      }
    ],
    createdAt: Date.now() - 86400000 * 7, // 7 dias atrás
    updatedAt: Date.now() - 86400000 * 2, // 2 dias atrás
  },
  {
    _id: "producer-2",
    name: "Maria Oliveira Costa",
    email: "maria.costa@email.com",
    phone: "(19) 99876-5432",
    cpfCnpj: "987.654.321-00",
    creditStatus: "pending",
    creditScore: 65,
    address: {
      street: "Av. Brasil, 456",
      city: "Ribeirão Preto",
      state: "SP",
      zipCode: "14000-000",
    },
    properties: [
      {
        _id: "property-3",
        name: "Chácara Bela Vista",
        area: 120.8,
        location: { latitude: -21.1706, longitude: -47.8099 }
      }
    ],
    createdAt: Date.now() - 86400000 * 5, // 5 dias atrás
    updatedAt: Date.now() - 86400000 * 1, // 1 dia atrás
  },
  {
    _id: "producer-3",
    name: "Carlos Eduardo Pereira",
    email: "carlos.pereira@email.com",
    phone: "(16) 91234-5678",
    cpfCnpj: "456.789.123-45",
    creditStatus: "denied",
    creditScore: 35,
    address: {
      street: "Rua do Comércio, 789",
      city: "São Carlos",
      state: "SP",
      zipCode: "13500-000",
    },
    properties: [
      {
        _id: "property-5",
        name: "Fazenda Santa Helena",
        area: 95.5,
        location: { latitude: -22.0064, longitude: -47.8917 }
      }
    ],
    createdAt: Date.now() - 86400000 * 10, // 10 dias atrás
    updatedAt: Date.now() - 86400000 * 3, // 3 dias atrás
  },
  {
    _id: "producer-4",
    name: "Ana Paula Ferreira",
    email: "ana.ferreira@email.com",
    phone: "(14) 92345-6789",
    cpfCnpj: "789.123.456-78",
    creditStatus: "approved",
    creditScore: 92,
    address: {
      street: "Rua das Flores, 321",
      city: "Bauru",
      state: "SP",
      zipCode: "17000-000",
      complement: "Sítio Alegre",
    },
    properties: [
      {
        _id: "property-6",
        name: "Sítio Alegre",
        area: 75.3,
        location: { latitude: -22.3147, longitude: -49.0616 }
      },
      {
        _id: "property-7",
        name: "Fazenda Boa Vista",
        area: 180.0,
        location: { latitude: -22.2954, longitude: -49.0803 }
      }
    ],
    createdAt: Date.now() - 86400000 * 3, // 3 dias atrás
    updatedAt: Date.now(), // Hoje
  },
];

export function useProducersOffline() {
  const [producers, setProducers] = useState<Producer[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Simula carregamento inicial
    const timer = setTimeout(() => {
      setProducers(MOCK_PRODUCERS);
      setIsLoading(false);
    }, 800); // Simula 800ms de loading

    return () => clearTimeout(timer);
  }, []);

  // Função para buscar produtor por ID
  const getProducerById = (id: string): Producer | undefined => {
    return MOCK_PRODUCERS.find(p => p._id === id);
  };

  // Função para criar novo produtor (modo offline)
  const createProducer = async (data: any): Promise<Producer> => {
    // Simula delay de rede
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const newProducer: Producer = {
      _id: `producer-${Date.now()}`,
      name: data.name,
      email: data.email,
      phone: data.phone,
      cpfCnpj: data.cpfCnpj,
      creditStatus: "pending",
      creditScore: 0,
      address: data.address,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    
    // Adiciona aos dados mockados
    MOCK_PRODUCERS.push(newProducer);
    
    // Atualiza estado
    setProducers([...MOCK_PRODUCERS]);
    
    return newProducer;
  };

  return {
    producers,
    isLoading,
    getProducerById,
    createProducer,
  };
}