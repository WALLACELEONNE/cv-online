import { router, usePathname } from 'expo-router';
import { Calendar, CreditCard, Home, Settings, Users, Users2 } from 'lucide-react-native';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';

const MENU_ITEMS = [
    { id: 'home', label: 'Início', icon: Home, route: '/(tabs)' },
    { id: 'members', label: 'Membros', icon: Users, route: '/(tabs)/members' },
    { id: 'groups', label: 'Grupos', icon: Users2, route: '/groups' },
    { id: 'events', label: 'Agenda', icon: Calendar, route: '/(tabs)/calendar' },
    { id: 'visitors', label: 'Visitantes', icon: Users, route: '/(tabs)/visitors' }, // Reutilizando ícone
    { id: 'financial', label: 'Financeiro', icon: CreditCard, route: '/financial' }, // Futuro
    { id: 'settings', label: 'Ajustes', icon: Settings, route: '/(tabs)/settings' },
];

export function InfiniteMenu() {
    const pathname = usePathname();

    return (
        <View className="bg-background border-t border-border py-2">
            <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ paddingHorizontal: 16, paddingVertical: 8 }}
            >
                {MENU_ITEMS.map((item) => {
                    const isActive = (() => {
                        if (item.id === 'home') {
                            return pathname === '/' || pathname === '/(tabs)' || pathname === '/(tabs)/index';
                        }
                        if (item.id === 'groups') {
                            return pathname.startsWith('/groups');
                        }
                        // Para outros itens, verifica correspondência exata ou parcial segura
                        // Normaliza removendo /(tabs) para comparação
                        const normalizedPath = pathname.replace('/(tabs)', '');
                        const normalizedRoute = item.route.replace('/(tabs)', '');

                        return normalizedPath === normalizedRoute || normalizedPath.startsWith(normalizedRoute + '/');
                    })();

                    return (
                        <TouchableOpacity
                            key={item.id}
                            onPress={() => {
                                if (pathname !== item.route) {
                                    // Se for rota de grupos (fora do stack atual), usa push para manter histórico se quiser, 
                                    // ou replace se quiser comportamento de aba.
                                    // Como grupos tem seu próprio layout, push é mais seguro para entrar nele, 
                                    // mas para as abas internas (index, members, etc), replace é melhor.

                                    if (item.id === 'groups') {
                                        router.push(item.route as any);
                                    } else {
                                        router.replace(item.route as any);
                                    }
                                }
                            }}
                            className={`mr-4 items-center justify-center px-4 py-2 rounded-xl ${isActive ? 'bg-primary/20' : 'bg-transparent'}`}
                        >
                            <item.icon
                                size={24}
                                color={isActive ? '#CCFF00' : '#A1A1AA'}
                            />
                            <Text
                                className={`text-[10px] mt-1 font-medium ${isActive ? 'text-primary' : 'text-muted'}`}
                            >
                                {item.label}
                            </Text>
                        </TouchableOpacity>
                    );
                })}
            </ScrollView>
        </View>
    );
}
