import { Card } from '@/components/ui/Card';
import { Screen } from '@/components/ui/Screen';
import { api } from '@/convex/_generated/api';
import { useQuery } from 'convex/react';
import { router } from 'expo-router';
import { ArrowLeft, Clock, MapPin, Plus, Users } from 'lucide-react-native';
import { useState } from 'react';
import { FlatList, ScrollView, Text, TouchableOpacity, View } from 'react-native';

export default function GroupsListScreen() {
    const [selectedTypeId, setSelectedTypeId] = useState<string | null>(null);

    const types = useQuery(api.groups.getTypes) || [];
    const groups = useQuery(api.groups.list, selectedTypeId ? { typeId: selectedTypeId as any } : {}) || [];

    return (
        <Screen safeArea>
            {/* Header */}
            <View className="px-6 py-4 flex-row items-center justify-between border-b border-border">
                <View className="flex-row items-center space-x-4">
                    <TouchableOpacity onPress={() => router.push('/(tabs)')}>
                        <ArrowLeft color="white" size={24} />
                    </TouchableOpacity>
                    <Text className="text-white text-xl font-bold">Grupos e Equipes</Text>
                </View>
                <TouchableOpacity
                    onPress={() => router.push('/groups/new')}
                    className="bg-primary/20 p-2 rounded-full"
                >
                    <Plus color="#CCFF00" size={24} />
                </TouchableOpacity>
            </View>

            {/* Filtros de Tipo */}
            <View className="py-4">
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 24 }}>
                    <TouchableOpacity
                        onPress={() => setSelectedTypeId(null)}
                        className={`mr-3 px-4 py-2 rounded-xl border ${!selectedTypeId ? 'bg-primary border-primary' : 'bg-surface border-border'}`}
                    >
                        <Text className={`font-bold ${!selectedTypeId ? 'text-black' : 'text-white'}`}>Todos</Text>
                    </TouchableOpacity>
                    {types.map((type) => (
                        <TouchableOpacity
                            key={type._id}
                            onPress={() => setSelectedTypeId(type._id)}
                            className={`mr-3 px-4 py-2 rounded-xl border ${selectedTypeId === type._id ? 'bg-primary border-primary' : 'bg-surface border-border'}`}
                        >
                            <Text className={`font-bold ${selectedTypeId === type._id ? 'text-black' : 'text-white'}`}>
                                {type.name}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </ScrollView>
            </View>

            {/* Lista de Grupos */}
            <FlatList
                data={groups}
                keyExtractor={(item) => item._id}
                contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: 24 }}
                ListEmptyComponent={
                    <View className="items-center justify-center py-12">
                        <Users size={48} color="#A1A1AA" />
                        <Text className="text-muted mt-4 text-center">
                            Nenhum grupo encontrado.{'\n'}Crie um novo grupo para começar.
                        </Text>
                    </View>
                }
                renderItem={({ item }) => (
                    <TouchableOpacity
                        activeOpacity={0.7}
                        onPress={() => router.push(`/groups/edit?id=${item._id}`)}
                    >
                        <Card className="mb-4 p-4 bg-surface border-border">
                            <View className="flex-row justify-between items-start mb-2">
                                <View className="flex-1">
                                    <Text className="text-white font-bold text-lg">{item.name}</Text>
                                    <Text className="text-primary text-xs font-bold uppercase">{item.typeName}</Text>
                                </View>
                                <View className="bg-white/10 px-2 py-1 rounded-md flex-row items-center space-x-1">
                                    <Users size={12} color="white" />
                                    <Text className="text-white text-xs font-bold">{item.memberCount}</Text>
                                </View>
                            </View>

                            {item.description && (
                                <Text className="text-muted text-sm mb-3" numberOfLines={2}>
                                    {item.description}
                                </Text>
                            )}

                            <View className="space-y-1">
                                {item.leaderName && (
                                    <View className="flex-row items-center space-x-2">
                                        <Users size={14} color="#A1A1AA" />
                                        <Text className="text-muted text-xs">Líder: {item.leaderName}</Text>
                                    </View>
                                )}
                                {(item.meetingDay || item.meetingTime) && (
                                    <View className="flex-row items-center space-x-2">
                                        <Clock size={14} color="#A1A1AA" />
                                        <Text className="text-muted text-xs">
                                            {item.meetingDay} {item.meetingTime && `- ${item.meetingTime}`}
                                        </Text>
                                    </View>
                                )}
                                {item.location && (
                                    <View className="flex-row items-center space-x-2">
                                        <MapPin size={14} color="#A1A1AA" />
                                        <Text className="text-muted text-xs">{item.location}</Text>
                                    </View>
                                )}
                            </View>
                        </Card>
                    </TouchableOpacity>
                )}
            />
        </Screen>
    );
}
