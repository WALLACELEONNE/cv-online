import { useState, useEffect } from "react";

interface User {
  _id: string;
  email: string;
  name: string;
  role: "consultant" | "admin" | "viewer";
  avatarUrl?: string;
}

// Dados mockados para teste offline
const MOCK_USERS: User[] = [
  {
    _id: "demo-user-1",
    email: "demo@agrocrm.com.br",
    name: "Usuário Demo",
    role: "consultant",
  },
  {
    _id: "demo-user-2",
    email: "admin@agrocrm.com.br",
    name: "Administrador Demo",
    role: "admin",
  },
];

export function useAuth() {
  // MODO DE TESTE: Sempre ter um usuário autenticado
  const TEST_USER: User = {
    _id: "test-user-1",
    email: "test@agrocrm.com.br",
    name: "Usuário Teste",
    role: "consultant",
  };
  
  const [isLoading, setIsLoading] = useState(false); // Desativar loading no modo teste
  const [currentUser, setCurrentUser] = useState<User | null>(TEST_USER); // Usuário teste pré-configurado
  
  // Monitorar mudanças no currentUser
  useEffect(() => {
    console.log('🔄 useAuth - currentUser mudou:', {
      currentUser: currentUser ? { email: currentUser.email, name: currentUser.name, role: currentUser.role } : null,
      isAuthenticated: !!currentUser,
      timestamp: new Date().toISOString()
    });
  }, [currentUser]);
  
  // Log do estado atual
  console.log('🎭 useAuth - Estado atual:', {
    currentUser: currentUser ? { email: currentUser.email, name: currentUser.name } : null,
    isLoading,
    timestamp: new Date().toISOString()
  });

  // Login com email/senha (modo offline)
  const loginWithEmail = async (email: string, password: string) => {
    try {
      console.log('🔐 Iniciando login com email:', email);
      setIsLoading(true);
      
      // Simula delay de rede
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Validação básica
      if (!email || !password) {
        console.log('❌ Email ou senha vazios');
        return { success: false, error: "Email e senha são obrigatórios" };
      }
      
      // Validação de formato de email
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        console.log('❌ Formato de email inválido:', email);
        return { success: false, error: "Formato de email inválido" };
      }
      
      // Validação de senha (mínimo 6 caracteres)
      if (password.length < 6) {
        console.log('❌ Senha muito curta:', password.length, 'caracteres');
        return { success: false, error: "Senha deve ter pelo menos 6 caracteres" };
      }
      
      // Encontra usuário mockado
      const user = MOCK_USERS.find(u => u.email === email);
      console.log('👤 Usuário encontrado:', user ? 'Sim' : 'Não');
      
      if (!user) {
        // Cria usuário demo se não existir
        console.log('📝 Criando novo usuário demo');
        const newUser: User = {
          _id: `demo-${Date.now()}`,
          email,
          name: email.split("@")[0] || "Usuário Demo",
          role: "consultant",
        };
        console.log('🔄 Definindo currentUser com novo usuário:', newUser.email);
        setCurrentUser(newUser);
        console.log('✅ Login bem-sucedido com novo usuário:', newUser.email);
      } else {
        console.log('🔄 Definindo currentUser com usuário existente:', user.email);
        setCurrentUser(user);
        console.log('✅ Login bem-sucedido com usuário existente:', user.email);
      }
      
      return { success: true };
    } catch (error) {
      console.error('❌ Erro no login:', error);
      return { 
        success: false, 
        error: error instanceof Error ? error.message : "Erro ao fazer login. Tente novamente." 
      };
    } finally {
      setIsLoading(false);
    }
  };

  // Login com Google (modo offline)
  const loginWithGoogle = async () => {
    try {
      setIsLoading(true);
      
      // Simula delay de rede
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Usa usuário demo do Google
      const googleUser: User = {
        _id: "google-demo-user",
        email: "demo@agrocrm.com.br",
        name: "Usuário Demo Google",
        role: "consultant",
      };
      
      setCurrentUser(googleUser);
      return { success: true };
    } catch (error) {
      return { 
        success: false, 
        error: error instanceof Error ? error.message : "Google login failed" 
      };
    } finally {
      setIsLoading(false);
    }
  };

  // Registro (modo offline)
  const registerWithEmail = async (email: string, password: string, name: string) => {
    try {
      setIsLoading(true);
      
      // Simula delay de rede
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Cria novo usuário
      const newUser: User = {
        _id: `user-${Date.now()}`,
        email,
        name,
        role: "consultant",
      };
      
      setCurrentUser(newUser);
      return { success: true };
    } catch (error) {
      return { 
        success: false, 
        error: error instanceof Error ? error.message : "Registration failed" 
      };
    } finally {
      setIsLoading(false);
    }
  };

  // Logout
  const logout = async () => {
    try {
      setCurrentUser(null);
      return { success: true };
    } catch (error) {
      return { 
        success: false, 
        error: error instanceof Error ? error.message : "Logout failed" 
      };
    }
  };

  const authState = {
    user: currentUser,
    isLoading,
    isAuthenticated: !!currentUser,
    loginWithEmail,
    loginWithGoogle,
    registerWithEmail,
    logout,
  };
  
  console.log('📤 useAuth - Retornando estado:', {
    isAuthenticated: authState.isAuthenticated,
    isLoading: authState.isLoading,
    user: authState.user ? { email: authState.user.email, name: authState.user.name } : null
  });
  
  // Forçar re-renderização adicionando uma versão ao estado
  const [version, setVersion] = useState(0);
  
  // Atualizar versão quando o estado mudar
  useEffect(() => {
    setVersion(prev => prev + 1);
  }, [currentUser, isLoading]);
  
  return {
    ...authState,
    _version: version, // Forçar re-renderização
  };
}