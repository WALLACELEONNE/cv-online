import { api } from '@/convex/_generated/api';
import { useAuth as useClerkAuth, useUser as useClerkUser } from '@clerk/clerk-expo';
import { useConvexAuth, useMutation, useQuery } from 'convex/react';
import { router, useSegments } from 'expo-router';
import React, { createContext, useContext, useEffect } from 'react';
import { Alert } from 'react-native';

interface AuthContextType {
    user: any | null;
    isLoading: boolean;
    isSignedIn: boolean;
}

const AuthContext = createContext<AuthContextType>({} as AuthContextType);

export function useAuth() {
    return useContext(AuthContext);
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const { isSignedIn, isLoaded } = useClerkAuth();
    const { user: clerkUser } = useClerkUser();
    const { isAuthenticated } = useConvexAuth();
    const segments = useSegments();

    const createSuperAdmin = useMutation(api.users.createSuperAdmin);

    // Buscar dados do usuário no Convex
    // Só busca se estiver autenticado no Clerk E no Convex
    const convexUser = useQuery(
        api.users.getCurrentUser,
        (isSignedIn && isAuthenticated) ? {} : "skip"
    );

    // Proteção de rotas
    useEffect(() => {
        if (!isLoaded) return;

        const inTabsGroup = segments[0] === '(tabs)';
        const onOnboarding = segments[0] === 'onboarding';
        const onPublic = segments[0] === 'public';

        // Se não está autenticado no Clerk e tenta acessar área protegida
        // Mas permite acesso a rotas públicas
        if (!isSignedIn && (inTabsGroup || onOnboarding) && !onPublic) {
            router.replace('/');
            return;
        }

        // Se está autenticado no Clerk
        if (isSignedIn) {
            // Se ainda não está autenticado no Convex, aguarda
            if (!isAuthenticated) return;

            // Se a query do usuário ainda está carregando (undefined), aguarda
            if (convexUser === undefined) return;

            // Se não tem usuário no Convex (null) -> Onboarding ou Auto-Provisionamento Admin
            if (convexUser === null && !onOnboarding) {
                const adminEmail = process.env.EXPO_PUBLIC_ADMIN_EMAIL;
                const userEmail = clerkUser?.primaryEmailAddress?.emailAddress;

                if (adminEmail && userEmail && userEmail === adminEmail) {
                    console.log("Super Admin detectado! Criando conta...");
                    createSuperAdmin({
                        email: userEmail,
                        name: clerkUser?.fullName || "Super Admin",
                    }).catch(err => {
                        console.error("Erro ao criar super admin:", err);
                        Alert.alert("Erro Crítico", "Falha ao provisionar Super Admin.");
                    });
                    return; // Aguarda a query atualizar
                }

                router.replace('/onboarding');
                return;
            }

            // Se tem usuário no Convex e está na tela de login -> Dashboard
            // Mas SOMENTE se ainda estiver autenticado no Clerk
            if (convexUser && !segments[0] && isSignedIn) {
                router.replace('/(tabs)');
                return;
            }
        }
    }, [isSignedIn, isLoaded, isAuthenticated, segments, convexUser, clerkUser]);

    return (
        <AuthContext.Provider
            value={{
                user: convexUser,
                isLoading: !isLoaded || (isSignedIn && convexUser === undefined),
                isSignedIn: !!isSignedIn,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}
