import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { useAuth } from '../hooks/useAuth';
import Toast from './Toast';
import { colors, spacing, typography } from '../constants/colors';

export default function AuthTestPanel() {
  const { loginWithEmail, loginWithGoogle, logout, user, isLoading } = useAuth();
  const [toast, setToast] = useState({ visible: false, message: '', type: 'info' as 'success' | 'error' | 'info' });
  const [testResults, setTestResults] = useState<string[]>([]);

  const addTestResult = (result: string) => {
    const timestamp = new Date().toLocaleTimeString();
    setTestResults(prev => [`[${timestamp}] ${result}`, ...prev].slice(0, 10));
  };

  const testLoginSuccess = async () => {
    addTestResult('🧪 Iniciando teste: Login com credenciais corretas');
    console.log('🧪 Testando login com credenciais corretas: demo@agrocrm.com.br / 123456');
    
    const result = await loginWithEmail('demo@agrocrm.com.br', '123456');
    
    if (result.success) {
      addTestResult('✅ Teste passou: Login bem-sucedido');
      setToast({ visible: true, message: 'Login testado com sucesso!', type: 'success' });
    } else {
      addTestResult(`❌ Teste falhou: ${result.error}`);
      setToast({ visible: true, message: `Erro: ${result.error}`, type: 'error' });
    }
  };

  const testLoginFailure = async () => {
    addTestResult('🧪 Iniciando teste: Login com credenciais incorretas');
    console.log('🧪 Testando login com credenciais incorretas: wrong@email.com / wrongpass');
    
    const result = await loginWithEmail('wrong@email.com', 'wrongpass');
    
    if (!result.success) {
      addTestResult('✅ Teste passou: Login rejeitado corretamente');
      setToast({ visible: true, message: 'Login rejeitado corretamente', type: 'success' });
    } else {
      addTestResult('❌ Teste falhou: Login não deveria ter sido aceito');
      setToast({ visible: true, message: 'Erro: Login deveria ter sido rejeitado', type: 'error' });
    }
  };

  const testEmptyFields = async () => {
    addTestResult('🧪 Iniciando teste: Campos vazios');
    console.log('🧪 Testando login com campos vazios');
    
    const result = await loginWithEmail('', '');
    
    if (!result.success && result.error?.includes('obrigatórios')) {
      addTestResult('✅ Teste passou: Validação de campos vazios funcionando');
      setToast({ visible: true, message: 'Validação de campos vazios funcionando', type: 'success' });
    } else {
      addTestResult(`❌ Teste falhou: ${result.error}`);
      setToast({ visible: true, message: `Erro: ${result.error}`, type: 'error' });
    }
  };

  const testInvalidEmail = async () => {
    addTestResult('🧪 Iniciando teste: Email inválido');
    console.log('🧪 Testando login com email inválido: invalid-email / 123456');
    
    const result = await loginWithEmail('invalid-email', '123456');
    
    if (!result.success && result.error?.includes('inválido')) {
      addTestResult('✅ Teste passou: Validação de email funcionando');
      setToast({ visible: true, message: 'Validação de email funcionando', type: 'success' });
    } else {
      addTestResult(`❌ Teste falhou: ${result.error}`);
      setToast({ visible: true, message: `Erro: ${result.error}`, type: 'error' });
    }
  };

  const testShortPassword = async () => {
    addTestResult('🧪 Iniciando teste: Senha curta');
    console.log('🧪 Testando login com senha curta: demo@agrocrm.com.br / 123');
    
    const result = await loginWithEmail('demo@agrocrm.com.br', '123');
    
    if (!result.success && result.error?.includes('caracteres')) {
      addTestResult('✅ Teste passou: Validação de senha funcionando');
      setToast({ visible: true, message: 'Validação de senha funcionando', type: 'success' });
    } else {
      addTestResult(`❌ Teste falhou: ${result.error}`);
      setToast({ visible: true, message: `Erro: ${result.error}`, type: 'error' });
    }
  };

  const testGoogleLogin = async () => {
    addTestResult('🧪 Iniciando teste: Login com Google');
    console.log('🧪 Testando login com Google');
    
    const result = await loginWithGoogle();
    
    if (result.success) {
      addTestResult('✅ Teste passou: Login com Google bem-sucedido');
      setToast({ visible: true, message: 'Login com Google funcionando!', type: 'success' });
    } else {
      addTestResult(`❌ Teste falhou: ${result.error}`);
      setToast({ visible: true, message: `Erro: ${result.error}`, type: 'error' });
    }
  };

  const testLogout = async () => {
    addTestResult('🧪 Iniciando teste: Logout');
    console.log('🧪 Testando logout');
    
    const result = await logout();
    
    if (result.success) {
      addTestResult('✅ Teste passou: Logout bem-sucedido');
      setToast({ visible: true, message: 'Logout funcionando!', type: 'success' });
    } else {
      addTestResult(`❌ Teste falhou: ${result.error}`);
      setToast({ visible: true, message: `Erro: ${result.error}`, type: 'error' });
    }
  };

  return (
    <View style={styles.container}>
      <Toast 
        visible={toast.visible}
        message={toast.message}
        type={toast.type}
        onHide={() => setToast({ ...toast, visible: false })}
      />
      
      <Text style={styles.title}>Painel de Testes - Autenticação</Text>
      
      <View style={styles.statusContainer}>
        <Text style={styles.statusLabel}>Status atual:</Text>
        <Text style={[styles.statusValue, { color: user ? '#4CAF50' : '#F44336' }]}>
          {user ? `Autenticado: ${user.email}` : 'Não autenticado'}
        </Text>
      </View>

      <ScrollView style={styles.testResults}>
        <Text style={styles.resultsTitle}>Resultados dos Testes:</Text>
        {testResults.map((result, index) => (
          <Text key={index} style={styles.resultItem}>{result}</Text>
        ))}
      </ScrollView>

      <View style={styles.buttonsContainer}>
        <TouchableOpacity style={[styles.button, styles.successButton]} onPress={testLoginSuccess}>
          <Text style={styles.buttonText}>✅ Testar Login Correto</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={[styles.button, styles.dangerButton]} onPress={testLoginFailure}>
          <Text style={styles.buttonText}>❌ Testar Login Incorreto</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={[styles.button, styles.warningButton]} onPress={testEmptyFields}>
          <Text style={styles.buttonText}>🔍 Testar Campos Vazios</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={[styles.button, styles.infoButton]} onPress={testInvalidEmail}>
          <Text style={styles.buttonText}>📧 Testar Email Inválido</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={[styles.button, styles.warningButton]} onPress={testShortPassword}>
          <Text style={styles.buttonText}>🔑 Testar Senha Curta</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={[styles.button, styles.primaryButton]} onPress={testGoogleLogin}>
          <Text style={styles.buttonText}>🔵 Testar Google Login</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={[styles.button, styles.secondaryButton]} onPress={testLogout}>
          <Text style={styles.buttonText}>🚪 Testar Logout</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    padding: spacing.md,
  },
  title: {
    fontSize: typography.h2,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: spacing.md,
    textAlign: 'center',
  },
  statusContainer: {
    backgroundColor: colors.surface,
    padding: spacing.md,
    borderRadius: 8,
    marginBottom: spacing.md,
  },
  statusLabel: {
    fontSize: typography.body2,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  statusValue: {
    fontSize: typography.body1,
    fontWeight: '600',
  },
  testResults: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: 8,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  resultsTitle: {
    fontSize: typography.body1,
    fontWeight: '600',
    color: colors.text,
    marginBottom: spacing.sm,
  },
  resultItem: {
    fontSize: typography.caption,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
    paddingVertical: spacing.xs,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  buttonsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  button: {
    backgroundColor: colors.primary,
    padding: spacing.sm,
    borderRadius: 6,
    marginBottom: spacing.sm,
    minWidth: '48%',
    alignItems: 'center',
  },
  buttonText: {
    color: 'white',
    fontSize: typography.caption,
    fontWeight: '600',
    textAlign: 'center',
  },
  successButton: {
    backgroundColor: '#4CAF50',
  },
  dangerButton: {
    backgroundColor: '#F44336',
  },
  warningButton: {
    backgroundColor: '#FF9800',
  },
  infoButton: {
    backgroundColor: '#2196F3',
  },
  primaryButton: {
    backgroundColor: '#4285F4',
  },
  secondaryButton: {
    backgroundColor: '#6c757d',
  },
});