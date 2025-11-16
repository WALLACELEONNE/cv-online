# Documentação do Fluxo de Análise de Crédito - AgroCRM

## 1. Visão Geral do Processo

O sistema de análise de crédito do AgroCRM é um módulo integrado que avalia a capacidade de concessão de crédito para produtores rurais com base em dados coletados durante visitas técnicas às propriedades.

## 2. Estrutura de Dados

### 2.1 Tabelas Principais

#### Produtores (`producers`)
```typescript
{
  _id: string,                    // ID único do produtor
  userId: string,                 // ID do consultor responsável
  name: string,                   // Nome do produtor
  cpfCnpj: string,               // CPF ou CNPJ
  phone: string,                  // Telefone de contato
  email: string,                  // Email do produtor
  address: {                      // Endereço completo
    street: string,
    city: string,
    state: string,
    zipCode: string,
    complement?: string
  },
  creditStatus: "approved" | "pending" | "denied", // Status atual do crédito
  creditScore: number,           // Score de crédito (0-100)
  documents?: Array<{             // Documentos anexados
    type: string,
    url: string,
    name: string
  }>,
  createdAt: number,             // Timestamp de criação
  updatedAt: number              // Timestamp de última atualização
}
```

#### Propriedades (`properties`)
```typescript
{
  _id: string,                    // ID único da propriedade
  producerId: string,           // ID do produtor proprietário
  name: string,                  // Nome da propriedade
  type: "fazenda" | "sítio" | "chácara", // Tipo de propriedade
  totalArea: number,             // Área total em hectares
  cultivatedArea: number,       // Área cultivada em hectares
  location: {                     // Localização geográfica
    latitude: number,
    longitude: number,
    address: string
  },
  cultures: string[],           // Array de culturas plantadas
  productivityHistory: Array<{   // Histórico de produtividade
    year: number,
    culture: string,
    productivity: number,        // sacas/hectare
    plantedArea: number         // hectares
  }>,
  infrastructure: {              // Infraestrutura disponível
    hasIrrigation: boolean,
    hasStorage: boolean,
    hasMachinery: boolean,
    soilType: string
  },
  createdAt: number
}
```

#### Visitas (`visits`)
```typescript
{
  _id: string,                    // ID único da visita
  userId: string,                // ID do consultor
  producerId: string,            // ID do produtor visitado
  propertyId: string,            // ID da propriedade visitada
  visitDate: number,             // Data da visita (timestamp)
  location: {                    // Localização da visita
    latitude: number,
    longitude: number,
    accuracy: number
  },
  type: "pré-plantio" | "plantio" | "pós-plantio" | "auditoria",
  observations: string,          // Observações técnicas
  technicalData: {                // Dados técnicos coletados
    seedQuality?: number,        // 0-10
    soilCondition?: number,      // 0-10
    climate?: number,            // 0-10
    pests?: number,              // 0-10
    generalStatus?: number       // 0-10
  },
  status: "draft" | "completed" | "synced",
  createdAt: number,
  syncedAt?: number
}
```

#### Análises de Crédito (`creditAnalyses`)
```typescript
{
  _id: string,                    // ID único da análise
  producerId: string,             // ID do produtor analisado
  score: number,                  // Score final (0-100)
  riskLevel: "low" | "medium" | "high", // Nível de risco
  recommendedLimit: number,       // Limite recomendado em R$
  factors: Array<{                // Fatores de análise
    name: string,                  // Nome do fator
    weight: number,               // Peso na análise (%)
    score: number,                // Pontuação do fator (0-100)
    description: string           // Descrição da avaliação
  }>,
  historyAnalysis: {               // Análise do histórico
    totalVisits: number,          // Total de visitas realizadas
    avgProductivity: number,      // Produtividade média
    paymentHistory: string,       // Histórico de pagamentos
    consistencyScore: number      // Score de consistência (0-100)
  },
  analysisDate: number,            // Data da análise
  status: "active" | "expired"     // Status da análise
}
```

## 3. Fluxo de Análise de Crédito

### 3.1 Etapas do Processo

#### Etapa 1: Cadastro do Produtor
**Descrição**: O consultor cadastra o produtor no sistema com dados básicos e documentação.

**Dados de Entrada**:
- Nome completo do produtor
- CPF/CNPJ válido
- Telefone e email
- Endereço completo
- Documentos (opcional)

**Regras de Negócio**:
- CPF/CNPJ deve ser único no sistema
- Validação de formato do documento
- Status inicial: `pending`
- Score inicial: 0

**Triggers**:
- Criação automática de ID único
- Timestamp de criação

#### Etapa 2: Cadastro das Propriedades
**Descrição**: Registro das propriedades do produtor com características técnicas.

**Dados de Entrada**:\- Nome da propriedade
- Tipo (fazenda/sítio/chácara)
- Área total e cultivada
- Localização GPS
- Culturas plantadas
- Histórico de produtividade
- Infraestrutura disponível

**Regras de Negócio**:
- Área cultivada não pode exceder área total
- Coordenadas GPS obrigatórias
- Pelo menos uma cultura deve ser informada

#### Etapa 3: Realização de Visitas Técnicas
**Descrição**: Visitas periódicas para coleta de dados técnicos e avaliação.

**Dados de Coleta**:
- Data e localização da visita
- Tipo de visita (pré-plantio/plantio/pós-plantio/auditoria)
- Observações detalhadas
- Dados técnicos (0-10):
  - Qualidade das sementes
  - Condição do solo
  - Condições climáticas
  - Pragas e doenças
  - Estado geral

**Regras de Negócio**:
- GPS obrigatório com precisão mínima de 10 metros
- Mínimo de 3 visitas para análise de crédito
- Visitas devem ser espaçadas no tempo

#### Etapa 4: Cálculo do Score de Crédito
**Descrição**: Sistema automatizado calcula o score baseado em múltiplos fatores.

**Fatores de Análise e Pesos**:

1. **Histórico de Visitas** (30%)
   - Pontuação base: 70 pontos
   - +2 pontos por visita acima de 5
   - +5 pontos por frequência regular (>2 visitas/mês)
   - Máximo: 100 pontos

2. **Produtividade** (25%)
   - Base: 60 sacas/hectare = 70 pontos
   - +1 ponto para cada 2 sacas acima da média
   - -1 ponto para cada 2 sacas abaixo da média
   - Máximo: 100 pontos

3. **Infraestrutura** (20%)
   - Irrigação: +20 pontos
   - Armazenamento: +15 pontos
   - Maquinário: +15 pontos
   - Tipo de solo favorável: +10 pontos
   - Máximo: 100 pontos

4. **Consistência de Cultura** (15%)
   - Mesma cultura por 3+ anos: +20 pontos
   - Rotação adequada: +15 pontos
   - Diversificação: +10 pontos
   - Máximo: 100 pontos

5. **Utilização da Área** (10%)
   - >80% da área utilizada: +20 pontos
   - 60-80% utilizada: +10 pontos
   - <60% utilizada: 0 pontos
   - Máximo: 100 pontos

#### Etapa 5: Classificação de Risco
**Descrição**: Classificação automática baseada no score final.

**Regras de Classificação**:
- **Baixo Risco**: Score ≥ 80
  - Limite recomendado: Score × R$ 10.000
  - Aprovação automática
  
- **Risco Médio**: Score 60-79
  - Limite recomendado: Score × R$ 5.000
  - Requer aprovação manual
  
- **Alto Risco**: Score < 60
  - Limite recomendado: Score × R$ 2.000
  - Requer análise detalhada e aprovação gerencial

#### Etapa 6: Geração de Relatórios
**Descrição**: Geração automática de relatórios com recomendações.

**Relatórios Gerados**:
- Resumo da análise com score e risco
- Fatores positivos e negativos
- Histórico de visitas e produtividade
- Limite de crédito recomendado
- Condições especiais (se aplicável)

## 4. Integrações e Sistemas

### 4.1 Backend (Convex)
- **Banco de Dados**: Schema definido com relacionamentos
- **APIs**: Queries e mutations para CRUD operations
- **Validações**: Server-side validation
- **Autenticação**: User management integrado

### 4.2 Frontend (React Native)
- **Hooks Customizados**:
  - `useProducersOffline`: Gerenciamento de produtores
  - `useCreditAnalysesOffline`: Análises de crédito
  - `useVisitsOffline`: Registro de visitas
- **Telas**:
  - Lista de produtores com status de crédito
  - Detalhes do produtor com análise de crédito
  - Formulário de visitas técnicas

### 4.3 Armazenamento Offline
- **AsyncStorage**: Dados locais para modo offline
- **Sincronização**: Sync automático quando online
- **Cache**: Imagens e documentos armazenados localmente

## 5. Pontos de Decisão e Gatilhos

### 5.1 Gatilhos Automáticos

1. **Criação de Produtor**
   - Trigger: Novo cadastro
   - Ação: Inicializar score como 0, status como "pending"

2. **Nova Visita**
   - Trigger: Visita concluída
   - Ação: Recalcular score se houver 3+ visitas

3. **Atualização de Dados**
   - Trigger: Mudança em propriedades ou visitas
   - Ação: Marcar análise como desatualizada

### 5.2 Pontos de Decisão

1. **Score < 60**
   - Decisão: Requer aprovação gerencial
   - Ação: Notificar supervisor

2. **Score ≥ 80**
   - Decisão: Aprovação automática
   - Ação: Gerar proposta de crédito

3. **Análise Desatualizada > 90 dias**
   - Decisão: Requer nova análise
   - Ação: Notificar consultor

## 6. Métricas e KPIs

### 6.1 Métricas de Desempenho
- Tempo médio de análise: 2-5 minutos
- Taxa de aprovação: 70-80%
- Tempo de processamento: < 1 segundo
- Taxa de erro: < 0.1%

### 6.2 KPIs de Negócio
- Volume de crédito aprovado por mês
- Taxa de inadimplência por faixa de score
- Tempo médio desde cadastro até primeira análise
- Número médio de visitas por produtor

### 6.3 Relatórios Gerenciais
- Dashboard com distribuição de scores
- Análise de tendências de risco
- Performance por consultor
- Efetividade das visitas técnicas

## 7. Exemplos de Casos Reais

### 7.1 Caso 1: Produtor Aprovado
```
Produtor: João da Silva
Propriedade: Fazenda Verde (150 hectares)
Visitas: 12 visitas em 6 meses
Produtividade: 65 sacas/hectare
Infraestrutura: Completa (irrigação, armazenamento, maquinário)

Score Final: 85/100
Risco: Baixo
Limite Recomendado: R$ 850.000
Status: Aprovado automaticamente
```

### 7.2 Caso 2: Produtor em Análise
```
Produto: Maria Oliveira
Propriedade: Chácara Bela Vista (120 hectares)
Visitas: 5 visitas em 4 meses
Produtividade: 45 sacas/hectare
Infraestrutura: Básica (sem irrigação)

Score Final: 65/100
Risco: Médio
Limite Recomendado: R$ 325.000
Status: Requer aprovação manual
```

### 7.3 Caso 3: Produtor Negado
```
Produtor: Carlos Pereira
Propriedade: Fazenda Santa Helena (95 hectares)
Visitas: 2 visitas em 6 meses
Produtividade: 35 sacas/hectare
Infraestrutura: Precária

Score Final: 35/100
Risco: Alto
Limite Recomendado: R$ 70.000
Status: Necessita análise gerencial
```

## 8. Considerações de Segurança e Compliance

### 8.1 Segurança dos Dados
- Criptografia de dados sensíveis
- Logs de auditoria para todas as análises
- Controle de acesso baseado em roles
- Backup automático dos dados

### 8.2 Compliance
- LGPD: Consentimento para uso de dados
- Regulamentação do BACEN para crédito rural
- Política de retenção de dados
- Direito ao esquecimento implementado

## 9. Próximos Passos e Melhorias

### 9.1 Melhorias Identificadas
1. Integração com sistemas de crédito externos (SPC/Serasa)
2. Machine learning para refinamento dos scores
3. Análise preditiva de inadimplência
4. Integração com sistemas meteorológicos
5. App mobile offline para consultores

### 9.2 Roadmap de Desenvolvimento
- Fase 1: Otimização das regras atuais
- Fase 2: Integração com APIs externas
- Fase 3: Implementação de ML/AI
- Fase 4: Dashboard gerencial avançado
- Fase 5: Sistema de aprovação workflow

---

**Documentação gerada em**: 16 de novembro de 2025
**Versão**: 1.0.0
**Responsável**: Equipe de Desenvolvimento AgroCRM