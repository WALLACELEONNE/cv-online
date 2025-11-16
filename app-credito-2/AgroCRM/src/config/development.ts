import 'expo-dev-client';

// Configurações de desenvolvimento para Expo Go
// Desabilitar warnings em desenvolvimento
(console as any).disableYellowBox = true;

// Configuração de debug
(global as any).DEBUG = true;

// Logs de performance
const originalConsole = console.log;
console.log = (...args) => {
  originalConsole(`[${new Date().toLocaleTimeString()}]`, ...args);
};

// Configuração de erro global
const defaultHandler = ErrorUtils.getGlobalHandler();

ErrorUtils.setGlobalHandler((error, isFatal) => {
  console.error('Erro Global:', error);
  console.error('Fatal:', isFatal);
  
  // Chamar handler padrão
  defaultHandler(error, isFatal);
});

// Configuração de performance
export const CONFIG = {
  // Modo offline para testes
  OFFLINE_MODE: true,
  
  // Mock data para desenvolvimento
  USE_MOCK_DATA: true,
  
  // Logs detalhados
  ENABLE_LOGGING: true,
  
  // Performance
  ANIMATION_DURATION: 300,
  
  // Cache
  CACHE_TIMEOUT: 5 * 60 * 1000, // 5 minutos
};

// Helpers de debug
export const debug = {
  log: (...args: any[]) => {
    if (CONFIG.ENABLE_LOGGING) {
      console.log('[AGROCRM]', ...args);
    }
  },
  
  error: (...args: any[]) => {
    if (CONFIG.ENABLE_LOGGING) {
      console.error('[AGROCRM ERROR]', ...args);
    }
  },
  
  warn: (...args: any[]) => {
    if (CONFIG.ENABLE_LOGGING) {
      console.warn('[AGROCRM WARN]', ...args);
    }
  },
};

export default CONFIG;