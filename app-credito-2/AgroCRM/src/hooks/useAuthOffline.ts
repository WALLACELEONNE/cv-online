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
  const [isLoading, setIsLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  
  // Simula carregamento inicial
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 1000); // Simula 1 segundo de loading

    return () => clearTimeout(timer);
  }, []);

  // Login com email/senha (modo offline)
  const loginWithEmail = async (email: string, password: string) => {
    try {
      setIsLoading(true);
      
      // Simula delay de rede
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Encontra usuário mockado
      const user = MOCK_USERS.find(u => u.email === email);
      if (!user) {
        // Cria usuário demo se não existir
        const newUser: User = {
          _id: `demo-${Date.now()}`,
          email,
          name: email.split("@")[0] || "Usuário Demo",
          role: "consultant",
        };
        setCurrentUser(newUser);
      } else {
        setCurrentUser(user);
      }
      
      return { success: true };
    } catch (error) {
      return { 
        success: false, 
        error: error instanceof Error ? error.message : "Login failed" 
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

  return {
    user: currentUser,
    isLoading,
    isAuthenticated: !!currentUser,
    loginWithEmail,
    loginWithGoogle,
    registerWithEmail,
    logout,
  };
}