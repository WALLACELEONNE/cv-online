import { Button } from '@/components/ui/Button';
import { Screen } from '@/components/ui/Screen';
import { useAuth } from '@clerk/clerk-expo';
import { router } from 'expo-router';
import { CreditCard, Settings as SettingsIcon, Ticket } from 'lucide-react-native';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';

export default function SettingsScreen() {
    const { signOut } = useAuth();

    const menuItens = [
        {
            icon: <Ticket size={20} color="#CCFF00" />,
            title: 'Meus Ingressos',
            description: 'Ver ingressos de eventos',
            onPress: () => router.push('/my-tickets'),
        },
        {
            icon: <SettingsIcon size={20} color="#3B82F6" />,
            title: 'Gerenciar Ingressos',
            description: 'Confirmar pagamentos (Admin)',
            onPress: () => router.push('/manage-tickets'),
        },
        {
            icon: <CreditCard size={20} color="#3B82F6" />,
            title: 'Pagamentos',
            description: 'Configurar PIX para recebimentos',
            onPress: () => router.push('/payment-settings'),
        },
    ];

    return (
        <Screen safeArea>
            <ScrollView className="flex-1">
                <View className="px-6 pt-4">
                    <Text className="text-white text-2xl font-bold mb-6">Ajustes</Text>

                    {/* Menu Items */}
                    <View className="space-y-3 mb-6">
                        {menuItens.map((item, index) => (
                            <TouchableOpacity
                                key={index}
                                onPress={item.onPress}
                                className="bg-surface p-4 rounded-xl border border-border flex-row items-center"
                            >
                                <View className="w-10 h-10 bg-primary/10 rounded-lg items-center justify-center mr-4">
                                    {item.icon}
                                </View>
                                <View className="flex-1">
                                    <Text className="text-white font-bold">{item.title}</Text>
                                    <Text className="text-muted text-xs mt-0.5">{item.description}</Text>
                                </View>
                            </TouchableOpacity>
                        ))}
                    </View>

                    {/* Logout */}
                    <View className="bg-surface p-4 rounded-xl border border-border">
                        <Text className="text-white font-bold mb-2">Conta</Text>
                        <Button
                            onPress={async () => {
                                try {
                                    // Primeiro redireciona para a tela de login
                                    router.replace('/');
                                    // Depois faz o signOut (isso evita que o AuthContext tente redirecionar)
                                    await signOut();
                                } catch (error) {
                                    console.error('Erro ao fazer logout:', error);
                                }
                            }}
                            variant="outline"
                            className="mt-2"
                        >
                            Sair da Conta
                        </Button>
                    </View>

                    {/* Version */}
                    <View className="bg-surface/50 p-3 rounded-xl border border-border/30 mt-6">
                        <Text className="text-muted text-xs">
                            Versão 1.0.0
                        </Text>
                    </View>
                </View>
            </ScrollView>
        </Screen>
    );
}
