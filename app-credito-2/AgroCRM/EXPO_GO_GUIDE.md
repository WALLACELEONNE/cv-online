# 🌱 AgroCRM - Guia de Desenvolvimento Mobile

## 📱 Testando com Expo Go

### Pré-requisitos
1. **Expo Go** instalado no seu dispositivo móvel
   - iOS: [App Store](https://apps.apple.com/app/expo-go/id982107779)
   - Android: [Google Play](https://play.google.com/store/apps/details?id=host.exp.exponent)

2. **Node.js** 16+ instalado
3. **npm** ou **yarn** instalado

### Instalação e Configuração

```bash
# Instalar dependências
npm install

# Iniciar o servidor de desenvolvimento
npm start
```

### Conectando seu Dispositivo

#### Opção 1: QR Code (Recomendado)
1. Execute `npm start`
2. Abra o Expo Go no seu celular
3. Escaneie o QR code que aparece no terminal
4. O app será carregado automaticamente

#### Opção 2: Conexão Manual
1. Certifique-se que celular e computador estão na mesma rede Wi-Fi
2. No Expo Go, clique em "Enter URL manually"
3. Digite o URL mostrado no terminal (ex: `exp://192.168.x.x:8081`)

### 🚀 Comandos Úteis

```bash
# Iniciar com cache limpo
npm start -- --clear

# Modo iOS (se tiver Xcode)
npm run ios

# Modo Android (se tiver Android Studio)
npm run android

# Modo Web
npm run web
```

### 📋 Funcionalidades Testáveis

#### ✅ Autenticação
- Login com email/senha
- Cadastro de novos usuários
- Sessão persistente

#### ✅ Dashboard
- Estatísticas de produtores
- Visitas recentes
- Ações rápidas

#### ✅ Gestão de Produtores
- Lista com busca
- Cadastro completo (2 etapas)
- Detalhes com análise de crédito

#### ✅ Visitas Técnicas
- Registro com GPS automático
- Fotos da câmera/galeria
- Avaliação técnica (5 estrelas)
- Classificação por tipo

#### ✅ Análise de Crédito
- Score automático
- Fatores de análise detalhados
- Histórico de visitas
- Limite recomendado

### 📱 Dicas para Testes Mobile

#### Performance
- Use dispositivos físicos para testes reais
- Teste em diferentes tamanhos de tela
- Verifique o consumo de bateria

#### Funcionalidades Nativas
- **Câmera**: Teste fotos em diferentes condições de luz
- **GPS**: Verifique precisão em locais abertos
- **Armazenamento**: Confirme que fotos são salvas

#### Offline First
- Teste sem conexão com internet
- Verifique sincronização quando reconectar
- Confirme dados locais persistem

### 🐛 Solução de Problemas

#### Problemas Comuns

1. **"Unable to resolve module"**
   ```bash
   npm install
   npx expo start --clear
   ```

2. **"Network response timed out"**
   - Verifique conexão Wi-Fi
   - Reinicie o roteador
   - Use conexão USB (desenvolvimento Android)

3. **"Camera not available"**
   - Conceda permissões no dispositivo
   - Reinicie o aplicativo
   - Verifique se outro app não está usando a câmera

4. **GPS não funciona**
   - Ative localização no dispositivo
   - Conceda permissão ao Expo Go
   - Teste em local aberto

#### Debug no Dispositivo
- Use `console.log()` para debug
- Abra menu de desenvolvedor: 
  - iOS: Shake o dispositivo
  - Android: Menu de configurações ou shake
- Ative "Debug JS Remotely" para Chrome DevTools

### 📦 Build para Produção

```bash
# Configurar EAS Build
npm install -g eas-cli
eas login

# Build iOS (requer Apple Developer Account)
eas build -p ios

# Build Android
eas build -p android
```

### 📞 Suporte
- Documentação Expo: https://docs.expo.dev/
- Comunidade React Native: https://reactnative.dev/
- Issues do projeto: [GitHub Issues]

---

**🎯 Status: Pronto para testes com Expo Go!**