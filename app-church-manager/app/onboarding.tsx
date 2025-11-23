import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Screen } from '@/components/ui/Screen';
import { api } from '@/convex/_generated/api';
import { useAuth, useUser } from '@clerk/clerk-expo';
import { useConvexAuth, useMutation } from 'convex/react';
import { router } from 'expo-router';
import { Church, LogOut } from 'lucide-react-native';
import { useState } from 'react';
import { Alert, ScrollView, Text, TouchableOpacity, View } from 'react-native';

export default function OnboardingScreen() {
    const { user } = useUser();
    const { signOut, isLoaded: isClerkLoaded, isSignedIn: isClerkSignedIn } = useAuth();
    const { isAuthenticated, isLoading: isConvexLoading } = useConvexAuth();
    const createOrg = useMutation(api.organizations.create);

    const [churchName, setChurchName] = useState('');
    const [slug, setSlug] = useState('');
    const [loading, setLoading] = useState(false);

    // Debug info
    const convexUrl = process.env.EXPO_PUBLIC_CONVEX_URL;

    // Auto-gerar slug do nome
    const handleNameChange = (name: string) => {
        setChurchName(name);
        const autoSlug = name
            .toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '') // Remove acentos
            .replace(/[^a-z0-9\s-]/g, '') // Remove caracteres especiais
            .replace(/\s+/g, '-') // Substitui espaços por -
            .replace(/-+/g, '-') // Remove hífens duplicados
            .substring(0, 50); // Limita tamanho
        setSlug(autoSlug);
    };

    const handleCreate = async () => {
        if (!user || !isAuthenticated) {
            Alert.alert('Aguarde', 'Estabelecendo conexão segura com o servidor...');
            return;
        }

        if (!churchName.trim()) {
            Alert.alert('Ops!', 'Por favor, digite o nome da sua igreja');
            return;
        }

        if (!slug.trim()) {
            Alert.alert('Ops!', 'Por favor, digite um identificador único para sua igreja');
            return;
        }

        setLoading(true);
        try {
            await createOrg({
                name: churchName.trim(),
                slug: slug.trim(),
            });

            Alert.alert(
                'Sucesso!',
                'Sua organização foi criada com sucesso!',
                [{ text: 'OK', onPress: () => router.replace('/(tabs)') }]
            );
        } catch (error: any) {
            console.error('Erro ao criar organização:', error);
            Alert.alert('Erro', error.message || 'Não foi possível criar a organização. Tente novamente.');
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = async () => {
        try {
            await signOut();
            router.replace('/');
        } catch (error) {
            console.error("Erro ao sair:", error);
        }
    };

    return (
        <Screen safeArea className="bg-background">
            <View className="px-6 py-4 flex-row justify-between items-center">
                <View>
                    <Text className="text-white text-[10px]">Debug Info:</Text>
                    <Text className="text-muted text-[10px]">Clerk Loaded: {isClerkLoaded ? '✅' : '❌'}</Text>
                    <Text className="text-muted text-[10px]">Clerk SignedIn: {isClerkSignedIn ? '✅' : '❌'}</Text>
                    <Text className="text-muted text-[10px]">Convex Auth: {isAuthenticated ? '✅' : '❌'}</Text>
                    <Text className="text-muted text-[10px]">Convex Loading: {isConvexLoading ? '⏳' : '✅'}</Text>
                    <Text className="text-muted text-[10px]">URL: {convexUrl ? 'Configurada' : 'Ausente'}</Text>
                </View>
                <TouchableOpacity
                    onPress={handleLogout}
                    className="flex-row items-center bg-surface/50 px-3 py-2 rounded-full border border-border/50"
                >
                    <Text className="text-muted text-xs mr-2">Sair</Text>
                    <LogOut size={14} color="#A1A1AA" />
                </TouchableOpacity>
            </View>

            <ScrollView className="flex-1" contentContainerClassName="px-6 pb-8">
                {/* Header */}
                <View className="items-center mb-12">
                    <View className="w-24 h-24 bg-primary rounded-3xl items-center justify-center mb-6 rotate-6 shadow-xl">
                        <Church color="black" size={48} />
                    </View>
                    <Text className="text-white text-3xl font-bold text-center mb-3">
                        Bem-vindo!
                    </Text>
                    <Text className="text-muted text-center text-base leading-6 px-4">
                        Vamos configurar sua igreja no Church Manager
                    </Text>
                    {!isAuthenticated && (
                        <Text className="text-yellow-500 text-xs mt-2 font-bold">
                            Conectando ao servidor...
                        </Text>
                    )}
                </View>

                {/* Form */}
                <View className="space-y-6 bg-surface border border-border rounded-2xl p-6">
                    <View>
                        <Text className="text-white font-bold text-lg mb-4">
                            Informações da Organização
                        </Text>

                        <Input
                            label="Nome da Igreja"
                            placeholder="Ex: Igreja Batista Central"
                            value={churchName}
                            onChangeText={handleNameChange}
                            autoFocus
                        />

                        <View className="mt-4">
                            <Input
                                label="Identificador Único (URL)"
                                placeholder="igreja-batista-central"
                                value={slug}
                                onChangeText={setSlug}
                                autoCapitalize="none"
                            />
                            <View className="mt-2 flex-row items-center">
                                <View className="flex-1 bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2">
                                    <Text className="text-muted text-xs">
                                        Sua URL: churchmanager.app/{slug || 'sua-igreja'}
                                    </Text>
                                </View>
                            </View>
                        </View>
                    </View>

                    <View className="border-t border-border pt-4">
                        <Text className="text-muted text-sm mb-2">
                            ✅ Gerenciamento de membros e visitantes
                        </Text>
                        <Text className="text-muted text-sm mb-2">
                            ✅ Organização de eventos e cultos
                        </Text>
                        <Text className="text-muted text-sm">
                            ✅ Acompanhamento pastoral e discipulado
                        </Text>
                    </View>
                </View>

                {/* Info */}
                <View className="mt-6 bg-primary/10 border border-primary/20 rounded-xl p-4">
                    <Text className="text-primary text-sm leading-6">
                        💡 <Text className="font-bold">Dica:</Text> Escolha um nome único e fácil de lembrar.
                        Você poderá convidar outros membros da equipe depois.
                    </Text>
                </View>
            </ScrollView>

            {/* Footer Button */}
            <View className="p-6 border-t border-border bg-background">
                <Button
                    onPress={handleCreate}
                    isLoading={loading}
                    disabled={!churchName.trim() || !slug.trim() || !isAuthenticated}
                >
                    {isAuthenticated ? 'Criar Minha Igreja' : 'Conectando...'}
                </Button>
            </View>
        </Screen>
    );
}
