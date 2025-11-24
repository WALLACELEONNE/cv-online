import { Screen } from '@/components/ui/Screen';
import { api } from '@/convex/_generated/api';
import { useQuery } from 'convex/react';
import { router, useLocalSearchParams } from 'expo-router';
import { Phone, Plus, Search, User } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { FlatList, RefreshControl, Text, TextInput, TouchableOpacity, View } from 'react-native';

export default function MembersScreen() {
    const params = useLocalSearchParams<{ filter?: string }>();
    const people = useQuery(api.people.get) || [];
    const pendingRequests = useQuery(api.registration.listPending) || [];
    const [refreshing, setRefreshing] = useState(false);
    const [search, setSearch] = useState('');
    const [activeFilter, setActiveFilter] = useState<'all' | 'membro' | 'visitante'>('all');

    // Atualiza o filtro se vier via parâmetro de rota
    useEffect(() => {
        if (params.filter === 'members') {
            setActiveFilter('membro');
        } else if (params.filter === 'visitors') {
            setActiveFilter('visitante');
        }
    }, [params.filter]);

    const onRefresh = async () => {
        setRefreshing(true);
        setTimeout(() => setRefreshing(false), 1000);
    };

    // Filtragem combinada (Busca + Tipo)
    const filteredPeople = people.filter(person => {
        const matchesSearch = person.fullName.toLowerCase().includes(search.toLowerCase());
        const matchesType = activeFilter === 'all' || person.role === activeFilter;
        return matchesSearch && matchesType;
    });

    const pendingCount = pendingRequests.length;

    return (
        <Screen safeArea>
            <View className="px-6 pt-4">
                <View className="flex-row justify-between items-center mb-6">
                    <Text className="text-white text-2xl font-bold">Pessoas</Text>
                    <TouchableOpacity
                        onPress={() => router.push('/members/approvals')}
                        className="bg-surface border border-border px-3 py-2 rounded-lg relative"
                    >
                        <Text className="text-white text-xs font-bold">Aprovações</Text>
                        {pendingCount > 0 && (
                            <View className="absolute -top-2 -right-2 bg-red-500 rounded-full w-6 h-6 items-center justify-center">
                                <Text className="text-white text-xs font-bold">{pendingCount}</Text>
                            </View>
                        )}
                    </TouchableOpacity>
                </View>

                {/* Search Bar */}
                <View className="flex-row items-center bg-surface rounded-xl px-4 py-3 mb-4 border border-border">
                    <Search color="#A1A1AA" size={20} />
                    <TextInput
                        placeholder="Buscar por nome..."
                        placeholderTextColor="#A1A1AA"
                        className="flex-1 ml-3 text-white"
                        value={search}
                        onChangeText={setSearch}
                    />
                </View>

                {/* Filtros (Tabs) */}
                <View className="flex-row mb-6 bg-surface p-1 rounded-xl">
                    <TouchableOpacity
                        onPress={() => setActiveFilter('all')}
                        className={`flex-1 py-2 items-center rounded-lg ${activeFilter === 'all' ? 'bg-zinc-700' : ''}`}
                    >
                        <Text className={`text-xs font-bold ${activeFilter === 'all' ? 'text-white' : 'text-muted'}`}>Todos</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        onPress={() => setActiveFilter('membro')}
                        className={`flex-1 py-2 items-center rounded-lg ${activeFilter === 'membro' ? 'bg-primary' : ''}`}
                    >
                        <Text className={`text-xs font-bold ${activeFilter === 'membro' ? 'text-black' : 'text-muted'}`}>Membros</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        onPress={() => setActiveFilter('visitante')}
                        className={`flex-1 py-2 items-center rounded-lg ${activeFilter === 'visitante' ? 'bg-blue-500' : ''}`}
                    >
                        <Text className={`text-xs font-bold ${activeFilter === 'visitante' ? 'text-white' : 'text-muted'}`}>Visitantes</Text>
                    </TouchableOpacity>
                </View>
            </View>

            <FlatList
                data={filteredPeople}
                keyExtractor={item => item._id}
                contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: 100 }}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={onRefresh}
                        tintColor="#CCFF00"
                        colors={['#CCFF00']}
                    />
                }
                ListEmptyComponent={
                    <View className="items-center justify-center py-12">
                        <User color="#A1A1AA" size={48} />
                        <Text className="text-muted mt-4">Nenhum registro encontrado</Text>
                        <Text className="text-muted text-sm mt-2">Tente mudar o filtro ou adicionar novo</Text>
                    </View>
                }
                renderItem={({ item }) => (
                    <TouchableOpacity
                        onPress={() => router.push(`/edit-member?id=${item._id}`)}
                        className="bg-surface rounded-xl p-4 mb-4 border border-border flex-row items-center"
                    >
                        <View className="w-12 h-12 bg-background rounded-full items-center justify-center mr-4 border border-border">
                            <Text className="text-white font-bold">{item.fullName.charAt(0)}</Text>
                        </View>
                        <View className="flex-1">
                            <Text className="text-white font-bold text-base">{item.fullName}</Text>
                            <View className="flex-row items-center mt-1">
                                {item.phone && (
                                    <View className="flex-row items-center mr-4">
                                        <Phone color="#A1A1AA" size={12} />
                                        <Text className="text-muted text-xs ml-1">{item.phone}</Text>
                                    </View>
                                )}
                                <View className={`px-2 py-1 rounded-md ${item.role === 'membro' ? 'bg-primary/20' : 'bg-blue-500/20'}`}>
                                    <Text className={`text-xs font-bold ${item.role === 'membro' ? 'text-primary' : 'text-blue-400'}`}>
                                        {item.role === 'membro' ? (item.position ? item.position.toUpperCase() : 'MEMBRO') : 'VISITANTE'}
                                    </Text>
                                </View>
                            </View>
                        </View>
                    </TouchableOpacity>
                )}
            />

            {/* Add Button */}
            <TouchableOpacity
                className="absolute bottom-6 right-6 w-14 h-14 bg-primary rounded-full items-center justify-center shadow-lg"
                onPress={() => router.push('/add-member')}
            >
                <Plus color="black" size={32} />
            </TouchableOpacity>
        </Screen>
    );
}
