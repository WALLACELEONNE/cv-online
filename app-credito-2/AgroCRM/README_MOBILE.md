# 🌱 AgroCRM - Desenvolvimento Mobile

## 📱 Preparado para Expo Go!

Este aplicativo está totalmente configurado para testes mobile com Expo Go, seguindo as melhores práticas de desenvolvimento React Native.

### 🚀 Começando em 2 Minutos

```bash
# 1. Instalar dependências
npm install

# 2. Iniciar servidor de desenvolvimento
npm run dev

# 3. Escaneie o QR code com Expo Go!
```

### 📋 Comandos Disponíveis

```bash
npm start          # Iniciar servidor Expo
npm run dev        # Iniciar com cache limpo (recomendado)
npm run android    # Abrir no Android Studio
npm run ios        # Abrir no Xcode
npm run web        # Versão web para testes
npm run tunnel     # Conexão via tunnel (rede diferente)
```

### 🔧 Configurações Mobile Otimizadas

#### ✅ Offline First
- **Mock Data**: Todos os dados funcionam offline
- **Autenticação**: Login/cadastro sem servidor
- **Armazenamento**: Dados persistem no dispositivo

#### ✅ Performance
- **Metro Config**: Bundle otimizado para mobile
- **Lazy Loading**: Componentes carregam sob demanda
- **Image Cache**: Fotos otimizadas para mobile

#### ✅ Native Features
- **Câmera**: Fotos com qualidade ajustada
- **GPS**: Localização com precisão
- **Galeria**: Seleção de fotos otimizada

### 📱 Funcionalidades Testáveis

#### 1. **Autenticação**
```
Email: dev@agrocrm.com
Senha: 123456
```

#### 2. **Dashboard**
- ✅ Estatísticas de produtores
- ✅ Visitas recentes
- ✅ Ações rápidas

#### 3. **Produtores**
- ✅ Lista com busca em tempo real
- ✅ Cadastro em 2 etapas
- ✅ Análise de crédito automática

#### 4. **Visitas**
- ✅ GPS automático
- ✅ Fotos com preview
- ✅ Avaliação 5 estrelas
- ✅ Classificação por tipo

### 🛠️ Debug e Desenvolvimento

#### Painel de Debug
- Toque no ícone 🐛 no canto superior direito
- Informações de performance
- Status de features nativas
- Logs em tempo real

#### Console Logs
```javascript
console.log('🌱 AgroCRM:', 'Sua mensagem');
console.warn('⚠️ Aviso:', 'Algo importante');
console.error('❌ Erro:', 'Algo deu errado');
```

### 📊 Performance Tips

#### Desenvolvimento
- Use dispositivo físico quando possível
- Teste em diferentes tamanhos de tela
- Monitore consumo de bateria
- Verifique performance em modo offline

#### Produção
- Optimize images antes do build
- Minimize uso de memória
- Teste em múltiplos dispositivos
- Monitore crashes e ANRs

### 🐛 Solução de Problemas

#### "App travado na tela inicial"
```bash
npm run clean  # Limpa cache completo
```

#### "Câmera não funciona"
1. Conceda permissão no dispositivo
2. Reinicie o aplicativo
3. Verifique se outro app não está usando a câmera

#### "GPS não localiza"
1. Ative localização no dispositivo
2. Conceda permissão ao Expo Go
3. Teste em local aberto
4. Verifique configurações de bateria

#### "Fotos não salvam"
1. Verifique espaço em disco
2. Conceda permissão de armazenamento
3. Teste com foto menor

### 🔐 Permissões Necessárias

#### iOS (Info.plist)
- 📷 Câmera: Tirar fotos das visitas
- 📍 Localização: Registrar local das visitas
- 🖼️ Galeria: Selecionar fotos

#### Android (AndroidManifest.xml)
- 📷 CAMERA: Acesso à câmera
- 📍 ACCESS_FINE_LOCATION: GPS preciso
- 💾 READ/WRITE_EXTERNAL_STORAGE: Salvar fotos

### 📦 Build para Produção

```bash
# Configurar EAS Build
npm install -g eas-cli
eas login

# iOS (requer Apple Developer)
eas build -p ios

# Android
npm run build:android
```

### 📚 Recursos Adicionais

- [Documentação Expo](https://docs.expo.dev/)
- [React Native Guide](https://reactnative.dev/)
- [Expo Go App](https://expo.dev/client)
- [Debugging Guide](EXPO_GO_GUIDE.md)

---

**🎯 Status: ✅ Pronto para testes mobile!**

**📲 Abra o Expo Go e escaneie o QR code para começar!**