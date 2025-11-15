import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Image,
} from "react-native";
import { useAuth } from "../../hooks/useAuth";
import { colors, spacing, typography, borderRadius } from "../../constants/colors";
import Toast from "../../components/Toast";
import { useNavigation } from "@react-navigation/native";

export default function LoginScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [toast, setToast] = useState({ visible: false, message: '', type: 'info' as 'success' | 'error' | 'info' });
  const { loginWithEmail, loginWithGoogle, user, isAuthenticated } = useAuth();
  const navigation = useNavigation();

  const handleEmailLogin = async () => {
    console.log('🚀 Iniciando handleEmailLogin');
    console.log('📧 Email:', email);
    console.log('🔑 Senha:', password ? 'preenchida' : 'vazia');

    if (!email || !password) {
      console.log('❌ Campos vazios detectados');
      setToast({ visible: true, message: 'Por favor, preencha email e senha', type: 'error' });
      return;
    }

    console.log('✅ Validação de campos passou');
    setIsLoading(true);
    
    try {
      setToast({ visible: true, message: 'Processando login...', type: 'info' });
      const result = await loginWithEmail(email, password);
      console.log('📊 Resultado do login:', result);
      
      if (!result.success) {
        console.log('❌ Login falhou:', result.error);
        setToast({ visible: true, message: result.error || 'Erro ao fazer login', type: 'error' });
      } else {
        console.log('✅ Login bem-sucedido!');
        setToast({ visible: true, message: 'Login realizado com sucesso!', type: 'success' });
        
        // Aguardar um momento para o estado ser atualizado
        setTimeout(() => {
          console.log('🔄 LoginScreen - Estado após login:', {
            email: email,
            timestamp: new Date().toISOString()
          });
        }, 100);
      }
    } catch (error) {
      console.error('💥 Erro catastrófico no login:', error);
      setToast({ visible: true, message: 'Ocorreu um erro inesperado. Tente novamente.', type: 'error' });
    }
    
    setIsLoading(false);
  };

  const handleGoogleLogin = async () => {
    setIsLoading(true);
    const result = await loginWithGoogle();
    
    if (!result.success) {
      setToast({ visible: true, message: result.error || 'Erro ao fazer login com Google', type: 'error' });
    } else {
      console.log('✅ Google login bem-sucedido!');
      setToast({ visible: true, message: 'Login com Google realizado com sucesso!', type: 'success' });
    }
    
    setIsLoading(false);
  };

  // Função de teste para verificar estado
  const checkAuthState = () => {
    console.log('🔍 Estado de autenticação atual:', {
      isAuthenticated,
      user: user ? { email: user.email, name: user.name } : null,
      timestamp: new Date().toISOString()
    });
    setToast({ visible: true, message: `Estado: ${isAuthenticated ? 'Autenticado' : 'Não autenticado'}`, type: 'info' });
  };

  // Função para forçar navegação (teste)
  const forceNavigation = () => {
    console.log('🚀 Forçando navegação para Dashboard...');
    try {
      // Como estamos no AuthStack, não podemos navegar direto para Dashboard
      // A navegação principal é controlada pelo AppNavigator baseado no estado de autenticação
      console.log('ℹ️ A navegação principal é controlada pelo estado de autenticação');
      console.log('ℹ️ Verifique os logs do AppNavigator para ver se o estado está mudando');
      setToast({ visible: true, message: 'Verifique os logs do AppNavigator', type: 'info' });
    } catch (error) {
      console.error('❌ Erro ao forçar navegação:', error);
      setToast({ visible: true, message: 'Erro na navegação', type: 'error' });
    }
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <Toast 
        visible={toast.visible}
        message={toast.message}
        type={toast.type}
        onHide={() => setToast({ ...toast, visible: false })}
      />
      
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <View style={styles.logoContainer}>
          <View style={styles.logo}>
            <Text style={styles.logoText}>🌱</Text>
          </View>
          <Text style={styles.title}>AgroCRM</Text>
          <Text style={styles.subtitle}>Gestão de Produtores Rurais</Text>
          
          {/* Indicador de estado para debug */}
          <View style={styles.debugContainer}>
            <Text style={styles.debugText}>
              Estado: {isAuthenticated ? '✅ Autenticado' : '❌ Não autenticado'}
            </Text>
            {user && (
              <Text style={styles.debugText}>
                Usuário: {user.email}
              </Text>
            )}
          </View>
        </View>

        <View style={styles.formContainer}>
          <Text style={styles.label}>Email</Text>
          <TextInput
            style={styles.input}
            placeholder="Digite seu email"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            editable={!isLoading}
          />

          <Text style={styles.label}>Senha</Text>
          <TextInput
            style={styles.input}
            placeholder="Digite sua senha"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            autoCapitalize="none"
            editable={!isLoading}
          />

          <TouchableOpacity
            style={[styles.button, styles.primaryButton, isLoading && styles.disabledButton]}
            onPress={handleEmailLogin}
            disabled={isLoading}
          >
            <Text style={[styles.buttonText, isLoading && styles.disabledButtonText]}>
              {isLoading ? "Processando..." : "Entrar"}
            </Text>
          </TouchableOpacity>

          <View style={styles.dividerContainer}>
            <View style={styles.divider} />
            <Text style={styles.dividerText}>ou</Text>
            <View style={styles.divider} />
          </View>

          <TouchableOpacity
            style={[styles.button, styles.googleButton, isLoading && styles.disabledButton]}
            onPress={handleGoogleLogin}
            disabled={isLoading}
          >
            <Text style={[styles.googleButtonText, isLoading && styles.disabledButtonText]}>
              Entrar com Google
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.button, styles.debugButton]}
            onPress={checkAuthState}
            disabled={isLoading}
          >
            <Text style={styles.debugButtonText}>
              🔍 Verificar Estado
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.button, styles.forceNavButton]}
            onPress={forceNavigation}
            disabled={isLoading}
          >
            <Text style={styles.forceNavButtonText}>
              🚀 Forçar Navegação
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>
            Não tem uma conta?{" "}
            <Text style={styles.linkText}>Cadastre-se</Text>
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContainer: {
    flexGrow: 1,
    justifyContent: "center",
    padding: spacing.lg,
  },
  logoContainer: {
    alignItems: "center",
    marginBottom: spacing.xl,
  },
  logo: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.primary,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: spacing.md,
  },
  logoText: {
    fontSize: 40,
    color: "white",
  },
  debugContainer: {
    marginTop: spacing.md,
    padding: spacing.sm,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.small,
    borderWidth: 1,
    borderColor: colors.border,
  },
  debugText: {
    fontSize: typography.caption,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  title: {
    fontSize: typography.h1,
    fontWeight: "bold",
    color: colors.text,
    marginBottom: spacing.xs,
  },
  subtitle: {
    fontSize: typography.body2,
    color: colors.textSecondary,
    textAlign: "center",
  },
  formContainer: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.medium,
    padding: spacing.lg,
    marginBottom: spacing.lg,
    elevation: 4,
  },
  label: {
    fontSize: typography.body2,
    fontWeight: "600",
    color: colors.text,
    marginBottom: spacing.xs,
    marginTop: spacing.sm,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: borderRadius.small,
    padding: spacing.md,
    fontSize: typography.body1,
    color: colors.text,
    backgroundColor: colors.background,
  },
  button: {
    borderRadius: borderRadius.small,
    padding: spacing.md,
    alignItems: "center",
    marginTop: spacing.lg,
  },
  primaryButton: {
    backgroundColor: colors.primary,
  },
  googleButton: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  buttonText: {
    color: "white",
    fontSize: typography.body1,
    fontWeight: "600",
  },
  googleButtonText: {
    color: colors.text,
    fontSize: typography.body1,
    fontWeight: "600",
  },
  disabledButton: {
    backgroundColor: colors.border,
    opacity: 0.6,
  },
  disabledButtonText: {
    color: colors.textSecondary,
  },
  debugButton: {
    backgroundColor: '#9C27B0',
    marginTop: spacing.sm,
  },
  debugButtonText: {
    color: 'white',
    fontSize: typography.body2,
    fontWeight: '600',
  },
  forceNavButton: {
    backgroundColor: '#FF5722',
    marginTop: spacing.sm,
  },
  forceNavButtonText: {
    color: 'white',
    fontSize: typography.body2,
    fontWeight: '600',
  },
  dividerContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: spacing.lg,
  },
  divider: {
    flex: 1,
    height: 1,
    backgroundColor: colors.border,
  },
  dividerText: {
    marginHorizontal: spacing.md,
    color: colors.textSecondary,
    fontSize: typography.body2,
  },
  footer: {
    alignItems: "center",
  },
  footerText: {
    fontSize: typography.body2,
    color: colors.textSecondary,
  },
  linkText: {
    color: colors.primary,
    fontWeight: "600",
  },
});