import React, { useEffect, useState } from 'react';
import { View, Text, ActivityIndicator, StyleSheet } from 'react-native';
import { colors, spacing, typography } from '../constants/colors';

interface AppInitializerProps {
  children: React.ReactNode;
}

export default function AppInitializer({ children }: AppInitializerProps) {
  const [isReady, setIsReady] = useState(false);
  const [loadingText, setLoadingText] = useState('Iniciando AgroCRM...');

  useEffect(() => {
    const initializeApp = async () => {
      try {
        // Simular inicialização
        setLoadingText('Carregando configurações...');
        await new Promise(resolve => setTimeout(resolve, 500));
        
        setLoadingText('Preparando dados...');
        await new Promise(resolve => setTimeout(resolve, 500));
        
        setLoadingText('Configurando interface...');
        await new Promise(resolve => setTimeout(resolve, 500));
        
        setIsReady(true);
      } catch (error) {
        console.error('Erro na inicialização:', error);
        setIsReady(true); // Continuar mesmo com erro
      }
    };

    initializeApp();
  }, []);

  if (!isReady) {
    return (
      <View style={styles.container}>
        <View style={styles.content}>
          <Text style={styles.logo}>🌱</Text>
          <Text style={styles.title}>AgroCRM</Text>
          <Text style={styles.subtitle}>Sistema de Gestão Agrícola</Text>
          
          <ActivityIndicator 
            size="large" 
            color={colors.primary} 
            style={styles.loader}
          />
          
          <Text style={styles.loadingText}>{loadingText}</Text>
        </View>
        
        <View style={styles.footer}>
          <Text style={styles.version}>Versão 1.0.0</Text>
          <Text style={styles.devMode}>
            Modo Desenvolvimento
          </Text>
        </View>
      </View>
    );
  }

  return <>{children}</>;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
  },
  logo: {
    fontSize: 64,
    marginBottom: spacing.md,
  },
  title: {
    fontSize: typography.h1,
    fontWeight: 'bold',
    color: colors.primary,
    marginBottom: spacing.xs,
  },
  subtitle: {
    fontSize: typography.body1,
    color: colors.textSecondary,
    marginBottom: spacing.xl,
  },
  loader: {
    marginVertical: spacing.lg,
  },
  loadingText: {
    fontSize: typography.body2,
    color: colors.textSecondary,
    marginTop: spacing.md,
  },
  footer: {
    position: 'absolute',
    bottom: spacing.xl,
    alignItems: 'center',
  },
  version: {
    fontSize: typography.caption,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  devMode: {
    fontSize: typography.caption,
    color: colors.primary,
    fontWeight: '600',
  },
});