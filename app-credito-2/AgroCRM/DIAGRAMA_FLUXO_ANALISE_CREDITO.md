# Diagrama de Fluxo - Análise de Crédito AgroCRM

```mermaid
flowchart TD
    %% Estilos
    classDef startEnd fill:#10B981,stroke:#047857,color:#fff,stroke-width:2px
    classDef process fill:#3B82F6,stroke:#1D4ED8,color:#fff,stroke-width:2px
    classDef decision fill:#F59E0B,stroke:#D97706,color:#fff,stroke-width:2px
    classDef data fill:#8B5CF6,stroke:#7C3AED,color:#fff,stroke-width:2px
    classDef error fill:#EF4444,stroke:#DC2626,color:#fff,stroke-width:2px

    %% Início do Processo
    A([🚀 Início: Análise de Crédito]):::startEnd
    
    %% Cadastro do Produtor
    A --> B[📋 Cadastrar Produtor]:::process
    B --> C{Dados válidos?}:::decision
    C -->|Sim| D[💾 Salvar produtor
    <br />Status: pending
    <br />Score: 0]:::data
    C -->|Não| E[❌ Erro: Dados inválidos]:::error
    E --> B
    
    %% Cadastro de Propriedades
    D --> F[🏡 Cadastrar Propriedades]:::process
    F --> G{Área cultivada ≤ área total?}:::decision
    G -->|Sim| H[💾 Salvar propriedades
    <br />Com GPS e culturas]:::data
    G -->|Não| I[⚠️ Ajustar áreas]:::error
    I --> F
    
    %% Visitas Técnicas
    H --> J[👨‍🌾 Realizar Visitas Técnicas]:::process
    J --> K[📊 Coletar dados:
    <br />- Localização GPS
    <br />- Dados técnicos (0-10)
    <br />- Observações
    <br />- Fotos]:::data
    
    %% Verificação de Visitas
    K --> L{≥ 3 visitas
    <br />realizadas?}:::decision
    L -->|Não| M[⏳ Aguardar mais visitas]:::process
    M --> J
    L -->|Sim| N[📈 Processar análise]:::process
    
    %% Cálculo do Score
    N --> O[🧮 Calcular Score por Fatores:]:::process
    O --> P[📊 Fator 1: Histórico de Visitas
    <br />Peso: 30%
    <br />Base: 70 pts + bônus]:::data
    O --> Q[📊 Fator 2: Produtividade
    <br />Peso: 25%
    <br />Base: 60 sc/hc = 70 pts]:::data
    O --> R[📊 Fator 3: Infraestrutura
    <br />Peso: 20%
    <br />Irrigação, armazenamento,
    <br />maquinário, solo]:::data
    O --> S[📊 Fator 4: Consistência
    <br />Peso: 15%
    <br />Rotação, diversificação]:::data
    O --> T[📊 Fator 5: Área Utilizada
    <br />Peso: 10%
    <br />% de uso eficiente]:::data
    
    %% Score Final
    P --> U[🔢 Score Final:
    <br />Somatória ponderada]:::data
    Q --> U
    R --> U
    S --> U
    T --> U
    
    %% Classificação de Risco
    U --> V{Classificar Risco}:::decision
    V -->|Score ≥ 80| W[✅ Baixo Risco
    <br />Aprovação automática
    <br />Limite: Score × R$ 10k]:::startEnd
    V -->|Score 60-79| X[⚠️ Risco Médio
    <br />Aprovação manual
    <br />Limite: Score × R$ 5k]:::decision
    V -->|Score < 60| Y[🚨 Alto Risco
    <br />Análise gerencial
    <br />Limite: Score × R$ 2k]:::error
    
    %% Geração de Relatório
    W --> Z[📄 Gerar Relatório Final]:::process
    X --> Z
    Y --> Z
    
    %% Fim do Processo
    Z --> AA([🏁 Fim: Análise Concluída
    <br />Relatório disponível]):::startEnd
    
    %% Legendas
    BB["""
    **Legendas:**
    🟢 Verde: Início/Fim ou Aprovação
    🔵 Azul: Processos
    🟡 Laranja: Decisões
    🟣 Roxo: Dados/Informações
    🔴 Vermelho: Erros/Revisões
    """]:::process
```

## Diagrama de Arquitetura do Sistema

```mermaid
graph TB
    %% Estilos
    classDef mobile fill:#3B82F6,stroke:#1D4ED8,color:#fff
    classDef backend fill:#10B981,stroke:#047857,color:#fff
    classDef database fill:#8B5CF6,stroke:#7C3AED,color:#fff
    classDef external fill:#F59E0B,stroke:#D97706,color:#fff
    
    subgraph "Frontend - React Native"
        A1[📱 App Mobile AgroCRM]:::mobile
        A2[📋 Telas de Cadastro]:::mobile
        A3[👨‍🌾 Formulário de Visitas]:::mobile
        A4[📊 Dashboard de Análises]:::mobile
        A5[📄 Relatórios]:::mobile
    end
    
    subgraph "Backend - Convex"
        B1[🔄 API GraphQL]:::backend
        B2[🔐 Autenticação]:::backend
        B3[📋 Validações]:::backend
        B4[🧮 Motor de Análise]:::backend
        B5[📧 Notificações]:::backend
    end
    
    subgraph "Banco de Dados"
        C1[(🗄️ Produtores)]:::database
        C2[(🗄️ Propriedades)]:::database
        C3[(🗄️ Visitas)]:::database
        C4[(🗄️ Análises)]:::database
        C5[(🗄️ Fotos)]:::database
    end
    
    subgraph "Integrações Externas"
        D1[🗺️ Google Maps API]:::external
        D2[📡 Serviço Meteorológico]:::external
        D3[📊 Sistema de Crédito]:::external
        D4[📱 Notificações Push]:::external
    end
    
    %% Conexões
    A1 --> B1
    A2 --> B1
    A3 --> B1
    A4 --> B1
    A5 --> B1
    
    B1 --> C1
    B1 --> C2
    B1 --> C3
    B1 --> C4
    B1 --> C5
    
    B4 --> D1
    B4 --> D2
    B4 --> D3
    B5 --> D4
    
    A3 -.-> D1
    A4 -.-> D2
```

## Diagrama de Sequência - Cálculo de Score

```mermaid
sequenceDiagram
    participant U as Usuário/Consultor
    participant A as App Mobile
    participant B as Backend Convex
    participant C as Banco de Dados
    participant E as Motor de Análise
    
    U->>A: Solicitar análise de crédito
    A->>B: Requisição: calcularAnalise(producerId)
    B->>C: Buscar dados do produtor
    C-->>B: Dados do produtor
    
    B->>C: Buscar propriedades
    C-->>B: Lista de propriedades
    
    B->>C: Buscar histórico de visitas
    C-->>B: Visitas técnicas
    
    B->>E: Processar fatores de análise
    
    Note over E: Cálculo do Fator 1<br/>Histórico de Visitas (30%)
    E-->>E: Score Visitas: 85/100
    
    Note over E: Cálculo do Fator 2<br/>Produtividade (25%)
    E-->>E: Score Produtividade: 70/100
    
    Note over E: Cálculo do Fator 3<br/>Infraestrutura (20%)
    E-->>E: Score Infraestrutura: 80/100
    
    Note over E: Cálculo do Fator 4<br/>Consistência (15%)
    E-->>E: Score Consistência: 75/100
    
    Note over E: Cálculo do Fator 5<br/>Área Utilizada (10%)
    E-->>E: Score Área: 70/100
    
    Note over E: Score Final<br/>Média Ponderada
    E-->>E: Score: 78/100
    
    E->>E: Classificar Risco<br/>Risco: Médio
    
    E->>B: Retornar análise completa
    B->>C: Salvar análise no banco
    C-->>B: Análise salva
    B-->>A: Análise de crédito
    A-->>U: Exibir resultado da análise
```

## Diagrama de Estados - Status do Crédito

```mermaid
stateDiagram-v2
    [*] --> PENDING: Cadastro inicial
    PENDING --> ANALYSIS: ≥ 3 visitas
    
    state ANALYSIS {
        [*] --> CALCULATING: Iniciar análise
        CALCULATING --> LOW_RISK: Score ≥ 80
        CALCULATING --> MEDIUM_RISK: Score 60-79
        CALCULATING --> HIGH_RISK: Score < 60
        
        LOW_RISK --> APPROVED: Aprovação automática
        MEDIUM_RISK --> MANUAL_REVIEW: Requer análise manual
        HIGH_RISK --> MANAGERIAL_REVIEW: Requer aprovação gerencial
        
        MANUAL_REVIEW --> APPROVED: Analista aprova
        MANUAL_REVIEW --> DENIED: Analista nega
        MANAGERIAL_REVIEW --> APPROVED: Gerente aprova
        MANAGERIAL_REVIEW --> DENIED: Gerente nega
    }
    
    APPROVED --> [*]: Crédito liberado
    DENIED --> [*]: Crédito negado
    
    PENDING --> EXPIRED: > 90 dias sem análise
    ANALYSIS --> EXPIRED: Análise desatualizada
    
    EXPIRED --> ANALYSIS: Nova análise solicitada
```

## Diagrama de Relacionamentos

```mermaid
erDiagram
    USERS ||--o{ PRODUCERS : consults
    USERS ||--o{ VISITS : performs
    USERS ||--o{ CREDIT_ANALYSES : creates
    
    PRODUCERS ||--o{ PROPERTIES : owns
    PRODUCERS ||--o{ VISITS : receives
    PRODUCERS ||--o{ CREDIT_ANALYSES : has
    
    PROPERTIES ||--o{ VISITS : is_visited
    PROPERTIES ||--o{ PHOTOS : has
    
    VISITS ||--o{ PHOTOS : contains
    
    USERS {
        string _id PK
        string email UK
        string name
        string role
        number createdAt
    }
    
    PRODUCERS {
        string _id PK
        string userId FK
        string name
        string cpfCnpj UK
        string creditStatus
        number creditScore
        object address
        number createdAt
    }
    
    PROPERTIES {
        string _id PK
        string producerId FK
        string name
        string type
        number totalArea
        number cultivatedArea
        object location
        array cultures
        object infrastructure
    }
    
    VISITS {
        string _id PK
        string userId FK
        string producerId FK
        string propertyId FK
        number visitDate
        object location
        string type
        string observations
        object technicalData
        string status
    }
    
    CREDIT_ANALYSES {
        string _id PK
        string producerId FK
        number score
        string riskLevel
        number recommendedLimit
        array factors
        object historyAnalysis
        number analysisDate
        string status
    }
    
    PHOTOS {
        string _id PK
        string visitId FK
        string storageId
        object location
        object metadata
        number createdAt
    }
```

---

**Notas do Diagrama:**
- **PK**: Primary Key (Chave Primária)
- **FK**: Foreign Key (Chave Estrangeira)  
- **UK**: Unique Key (Chave Única)
- As setas indicam o relacionamento entre as entidades
- Os símbolos `||--o{` indicam relacionamento um-para-muitos

## Legenda dos Diagramas

### Cores e Significados
- **🟢 Verde**: Processos aprovados, início/fim, ou resultados positivos
- **🔵 Azul**: Processos e operações normais do sistema
- **🟡 Laranja**: Pontos de decisão, análise manual ou revisão
- **🟣 Roxo**: Dados, informações e armazenamento
- **🔴 Vermelho**: Erros, problemas ou resultados negativos

### Formas Geométricas
- **Retângulos**: Processos e operações
- **Losangos**: Decisões e pontos de ramificação
- **Círculos**: Início e fim do processo
- **Cilindros**: Bancos de dados e armazenamento

---

**Diagramas criados em**: 16 de novembro de 2025  
**Versão**: 1.0.0  
**Ferramenta**: Mermaid.js