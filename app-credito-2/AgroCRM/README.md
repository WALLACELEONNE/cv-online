# AgroCRM - CRM para Agronegócio

Aplicativo mobile para gerenciamento de produtores rurais, visitas técnicas e análise de crédito no setor agrícola.

## 🚀 Tecnologias Utilizadas

- **React Native** com Expo
- **TypeScript** para type safety
- **Convex** como Backend as a Service (BaaS)
- **Convex Auth** para autenticação
- **React Navigation** para navegação
- **NativeBase** para componentes UI

## 📱 Funcionalidades

### Autenticação
- Login com email/senha
- Login com Google OAuth
- Controle de sessão persistente

### Dashboard
- Visão geral com estatísticas
- Lista de produtores recentes
- Visitas recentes
- Ações rápidas

### Gestão de Produtores
- Cadastro completo de produtores
- Dados pessoais e documentos (CPF/CNPJ)
- Endereço e contato
- Status de crédito

### Gestão de Propriedades
- Cadastro de propriedades rurais
- Localização GPS
- Áreas total e cultivada
- Culturas (soja, milho, etc.)
- Histórico de produtividade

### Registro de Visitas
- Check-in com GPS automático
- Fotos com geotagging
- Classificação por tipo (pré-plantio, plantio, pós-plantio, auditoria)
- Observações técnicas
- Avaliação técnica (checklist)

### Análise de Crédito
- Score automático baseado em visitas
- Fatores considerados: histórico, produtividade, infraestrutura
- Recomendações de limite de crédito
- Classificação de risco (baixo, médio, alto)

### Relatórios
- Histórico de visitas por produtor
- Timeline com fotos e status
- Exportação de relatórios

## 🛠️ Instalação e Configuração

### Pré-requisitos
- Node.js 18+
- Expo CLI
- Conta Convex
- Conta Google Cloud (para Google OAuth)

### Passos de Instalação

1. Clone o repositório
```bash
git clone https://github.com/seu-usuario/agrocrm.git
cd agrocrm
```

2. Instale as dependências
```bash
npm install
```

3. Configure as variáveis de ambiente
Crie um arquivo `.env.local` na raiz do projeto:
```env
EXPO_PUBLIC_CONVEX_URL=sua-url-do-convex
EXPO_PUBLIC_GOOGLE_CLIENT_ID=seu-client-id-do-google
```

4. Configure o Convex
```bash
npx convex dev
```

5. Execute o aplicativo
```bash
npm start
```

## 📱 Teste com Expo Go

1. Baixe o aplicativo Expo Go na App Store ou Google Play Store
2. Escaneie o QR code exibido no terminal
3. O aplicativo será carregado automaticamente

## 🚀 Deploy

### iOS (TestFlight)
```bash
eas build --platform ios --profile preview
eas submit --platform ios --profile production
```

### Android (Google Play Store)
```bash
eas build --platform android --profile production
eas submit --platform android --profile production
```

## 📋 Requisitos do Sistema

### iOS
- iOS 13.0 ou superior
- iPhone 6s ou superior

### Android
- Android 6.0 (API level 23) ou superior
- 2GB de RAM mínimo

## 🔧 Permissões Necessárias

- **Câmera**: Para captura de fotos durante visitas
- **Localização**: Para registro de GPS nas visitas
- **Galeria**: Para selecionar fotos existentes
- **Armazenamento**: Para cache offline

## 📊 Estrutura de Dados

### Produtor (Producer)
- Dados pessoais (nome, CPF/CNPJ, telefone, email)
- Endereço completo
- Status de crédito
- Documentos anexados

### Propriedade (Property)
- Dados da propriedade (nome, tipo, áreas)
- Localização GPS
- Culturas plantadas
- Histórico de produtividade
- Infraestrutura disponível

### Visita (Visit)
- Data e hora da visita
- Localização GPS
- Tipo de visita
- Observações técnicas
- Avaliação técnica (checklist)
- Status (rascunho, completo, sincronizado)

### Análise de Crédito (CreditAnalysis)
- Score de crédito (300-900)
- Nível de risco (baixo, médio, alto)
- Limite recomendado
- Fatores de análise
- Histórico de análises

## 🔄 Sincronização Offline

O aplicativo funciona completamente offline:
- Dados são armazenados localmente em SQLite
- Sincronização automática quando online
- Resolução inteligente de conflitos
- Indicadores visuais de status de sincronização

## 🔒 Segurança

- Autenticação via JWT com refresh tokens
- Criptografia de dados sensíveis
- Validação de permissões por role
- Logs de auditoria para ações críticas

## 📈 Métricas e Analytics

- Tempo de carregamento < 3 segundos
- Navegação entre telas < 500ms
- Sincronização offline-online < 10 segundos
- Suporte para analytics com Expo Analytics

## 🌐 Suporte Multilíngue

- Português Brasileiro (padrão)
- Espanhol (em desenvolvimento)

## 🆘 Suporte

Para reportar bugs ou solicitar suporte:
- Abra uma issue no GitHub
- Envie email para: suporte@agrocrm.com.br

## 📄 Licença

Este projeto está licenciado sob a licença MIT.

## 👥 Contribuidores

- Wallace Cardoso - Desenvolvedor Principal

## 📞 Contato

**Wallace Cardoso**
- Email: wallace.cardoso@example.com
- LinkedIn: /in/wallace-cardoso

---

Desenvolvido com ❤️ para o agronegócio brasileiro.