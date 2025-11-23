import { Screen } from '@/components/ui/Screen';
import { api } from '@/convex/_generated/api';
import { getEventPlaceholder } from '@/lib/image-utils';
import { useQuery } from 'convex/react';
import { router } from 'expo-router';
import { Calendar as CalendarIcon, MapPin, MessageCircle, Plus, Users } from 'lucide-react-native';
import { useState } from 'react';
import { Alert, FlatList, Image, Linking, RefreshControl, Text, TouchableOpacity, View } from 'react-native';

export default function CalendarScreen() {
    const [activeTab, setActiveTab] = useState<'events' | 'appointments'>('events');
    const [refreshing, setRefreshing] = useState(false);

    const events = useQuery(api.events.get) || [];
    const appointments = useQuery(api.appointments.get) || [];

    const onRefresh = async () => {
        setRefreshing(true);
        setTimeout(() => setRefreshing(false), 1000);
    };

    const handleWhatsApp = (phone: string | undefined, name: string, type: string, date: number) => {
        if (!phone) {
            Alert.alert("Ops", "Telefone não disponível.");
            return;
        }

        const dateStr = new Date(date).toLocaleDateString('pt-BR');
        const timeStr = new Date(date).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
        const message = `Olá ${name}, sobre o agendamento de ${type} dia ${dateStr} às ${timeStr}.`;

        const cleanPhone = phone.replace(/\D/g, '');
        Linking.openURL(`https://wa.me/55${cleanPhone}?text=${encodeURIComponent(message)}`);
    };

    return (
        <Screen safeArea>
            <View className="px-6 pt-4 pb-4">
                <Text className="text-white text-2xl font-bold mb-6">Agenda</Text>

                {/* Segmented Control */}
                <View className="flex-row bg-surface p-1 rounded-xl mb-6">
                    <TouchableOpacity
                        className={`flex-1 py-2 rounded-lg items-center ${activeTab === 'events' ? 'bg-primary' : 'bg-transparent'}`}
                        onPress={() => setActiveTab('events')}
                    >
                        <Text className={`font-bold ${activeTab === 'events' ? 'text-black' : 'text-muted'}`}>Eventos</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        className={`flex-1 py-2 rounded-lg items-center ${activeTab === 'appointments' ? 'bg-primary' : 'bg-transparent'}`}
                        onPress={() => setActiveTab('appointments')}
                    >
                        <Text className={`font-bold ${activeTab === 'appointments' ? 'text-black' : 'text-muted'}`}>Agendamentos</Text>
                    </TouchableOpacity>
                </View>
            </View>

            {activeTab === 'events' ? (
                <FlatList
                    data={events}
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
                        <Text className="text-muted text-center mt-10">Nenhum evento encontrado.</Text>
                    }
                    renderItem={({ item }) => (
                        <TouchableOpacity
                            onPress={() => router.push({
                                pathname: '/event-details',
                                params: { id: item._id }
                            })}
                            className="bg-surface rounded-2xl overflow-hidden mb-6 border border-border"
                        >
                            <View className="w-full h-48 bg-zinc-800">
                                <Image
                                    source={{ uri: item.imageUrl || getEventPlaceholder(item.title) }}
                                    className="w-full h-48"
                                    resizeMode="contain"
                                />
                            </View>
                            <View className="p-4">
                                <Text className="text-primary text-xs font-bold uppercase mb-1">
                                    {new Date(item.startTime).toLocaleDateString()}
                                </Text>
                                <Text className="text-white text-xl font-bold mb-2">{item.title}</Text>
                                <Text className="text-muted text-sm mb-4">{item.description}</Text>

                                <View className="flex-row items-center space-x-2 mb-4">
                                    <MapPin size={16} color="#A1A1AA" />
                                    <Text className="text-muted text-xs">{item.location}</Text>
                                </View>

                                {item.ticketEnabled && (
                                    <View className="bg-primary/10 border border-primary/30 rounded-lg p-3 mb-3">
                                        <Text className="text-primary text-xs font-bold">
                                            {item.ticketPrice === 0 ? '🎟️ Evento Gratuito' : `🎟️ R$ ${item.ticketPrice?.toFixed(2)}`}
                                        </Text>
                                    </View>
                                )}

                                <TouchableOpacity
                                    onPress={() => router.push(`/edit-event?id=${item._id}`)}
                                    className="bg-white/10 py-3 rounded-xl items-center"
                                >
                                    <Text className="text-white font-bold">Editar Evento</Text>
                                </TouchableOpacity>
                            </View>
                        </TouchableOpacity>
                    )}
                />
            ) : (
                <FlatList
                    data={appointments}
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
                        <Text className="text-muted text-center mt-10">Nenhum agendamento.</Text>
                    }
                    renderItem={({ item }) => {
                        // @ts-ignore - responsible vem do backend enriquecido
                        const responsible = item.responsible;

                        return (
                            <View className="bg-surface rounded-xl p-4 mb-4 border border-border">
                                <View className="flex-row items-center mb-3">
                                    <View className={`w-12 h-12 rounded-full items-center justify-center mr-4 ${item.type === 'aconselhamento' ? 'bg-purple-500/20' : 'bg-blue-500/20'}`}>
                                        {item.type === 'aconselhamento' ? (
                                            <Users color={item.type === 'aconselhamento' ? '#A855F7' : '#3B82F6'} size={24} />
                                        ) : (
                                            <CalendarIcon color="#3B82F6" size={24} />
                                        )}
                                    </View>
                                    <View className="flex-1">
                                        <Text className="text-white font-bold text-base">{item.title}</Text>
                                        <Text className="text-muted text-sm capitalize">{item.status}</Text>
                                    </View>
                                    <View className="items-end">
                                        <Text className="text-white font-bold">
                                            {new Date(item.dateTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                        </Text>
                                        <Text className="text-muted text-xs">
                                            {new Date(item.dateTime).toLocaleDateString()}
                                        </Text>
                                    </View>
                                </View>

                                {/* Detalhes do Responsável e Botão WhatsApp */}
                                {responsible && (
                                    <View className="flex-row items-center justify-between pt-3 border-t border-border/50">
                                        <View>
                                            <Text className="text-muted text-xs">Responsável:</Text>
                                            <Text className="text-white font-bold text-sm">{responsible.fullName}</Text>
                                        </View>

                                        {responsible.phone && (
                                            <TouchableOpacity
                                                onPress={() => handleWhatsApp(responsible.phone, responsible.fullName.split(' ')[0], item.type, item.dateTime)}
                                                className="bg-green-500/20 px-3 py-2 rounded-lg flex-row items-center space-x-2"
                                            >
                                                <MessageCircle size={16} color="#22c55e" />
                                                <Text className="text-green-500 font-bold text-xs">WhatsApp</Text>
                                            </TouchableOpacity>
                                        )}
                                    </View>
                                )}
                            </View>
                        );
                    }}
                />
            )}

            {/* FAB Button */}
            <TouchableOpacity
                className="absolute bottom-6 right-6 w-14 h-14 bg-primary rounded-full items-center justify-center shadow-lg"
                onPress={() => router.push(activeTab === 'events' ? '/new-event' : '/new-appointment')}
            >
                <Plus color="black" size={32} />
            </TouchableOpacity>
        </Screen>
    );
}
