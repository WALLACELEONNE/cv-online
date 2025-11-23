import { Screen } from '@/components/ui/Screen';
import { api } from '@/convex/_generated/api';
import { useQuery } from 'convex/react';
import { router } from 'expo-router';
import { Calendar, Clock, MapPin, Ticket } from 'lucide-react-native';
import { FlatList, Text, TouchableOpacity, View } from 'react-native';

export default function MyTicketsScreen() {
    const tickets = useQuery(api.tickets.getMyTickets, {});

    const activeTickets = tickets?.filter(t => t.status === 'confirmed' || t.status === 'pending') || [];
    const pastTickets = tickets?.filter(t => t.status === 'used' || t.status === 'cancelled') || [];

    const renderTicketCard = ({ item }: { item: typeof tickets[0] }) => {
        if (!item.event) return null;

        const event = item.event;
        const eventDate = new Date(event.startTime);
        const isUpcoming = eventDate.getTime() > Date.now();
        const isPending = item.status === 'pending';
        const isConfirmed = item.status === 'confirmed';
        const isUsed = item.status === 'used';
        const isCancelled = item.status === 'cancelled';

        return (
            <TouchableOpacity
                onPress={() => {
                    router.push({
                        pathname: '/ticket-confirmation',
                        params: { ticketId: item._id },
                    });
                }}
                className="bg-surface border border-border rounded-xl p-4 mb-3"
            >
                {/* Status Badge */}
                <View className="flex-row justify-between items-start mb-3">
                    <View className="flex-1">
                        <Text className="text-white font-bold text-lg">{event.title}</Text>
                        <Text className="text-muted text-xs mt-1">{event.type}</Text>
                    </View>
                    <View
                        className={`px-3 py-1 rounded-full ${isPending
                                ? 'bg-yellow-500/20'
                                : isConfirmed
                                    ? 'bg-green-500/20'
                                    : isUsed
                                        ? 'bg-blue-500/20'
                                        : 'bg-red-500/20'
                            }`}
                    >
                        <Text
                            className={`text-xs font-bold ${isPending
                                    ? 'text-yellow-500'
                                    : isConfirmed
                                        ? 'text-green-500'
                                        : isUsed
                                            ? 'text-blue-500'
                                            : 'text-red-500'
                                }`}
                        >
                            {isPending && 'Pendente'}
                            {isConfirmed && 'Confirmado'}
                            {isUsed && 'Utilizado'}
                            {isCancelled && 'Cancelado'}
                        </Text>
                    </View>
                </View>

                {/* Event Details */}
                <View className="space-y-2">
                    <View className="flex-row items-center space-x-2">
                        <Calendar size={14} color="#A1A1AA" />
                        <Text className="text-white text-sm">
                            {eventDate.toLocaleDateString('pt-BR', {
                                day: '2-digit',
                                month: 'short',
                                year: 'numeric',
                            })}
                        </Text>
                    </View>

                    <View className="flex-row items-center space-x-2">
                        <Clock size={14} color="#A1A1AA" />
                        <Text className="text-white text-sm">
                            {eventDate.toLocaleTimeString('pt-BR', {
                                hour: '2-digit',
                                minute: '2-digit',
                            })}
                        </Text>
                    </View>

                    <View className="flex-row items-start space-x-2">
                        <MapPin size={14} color="#A1A1AA" />
                        <Text className="text-white text-sm flex-1" numberOfLines={1}>
                            {event.location}
                        </Text>
                    </View>
                </View>

                {/* Footer */}
                <View className="flex-row justify-between items-center mt-4 pt-4 border-t border-border">
                    <Text className="text-muted text-xs">
                        Comprado em {new Date(item.purchaseDate).toLocaleDateString('pt-BR')}
                    </Text>
                    {isConfirmed && isUpcoming && (
                        <View className="flex-row items-center space-x-1">
                            <Ticket size={14} color="#CCFF00" />
                            <Text className="text-primary text-xs font-bold">Ver QR Code</Text>
                        </View>
                    )}
                </View>
            </TouchableOpacity>
        );
    };

    return (
        <Screen safeArea>
            {/* Header */}
            <View className="px-6 py-4 border-b border-border">
                <Text className="text-white text-2xl font-bold">Meus Ingressos</Text>
            </View>

            <FlatList
                data={[...activeTickets, ...pastTickets]}
                keyExtractor={(item) => item._id}
                renderItem={renderTicketCard}
                contentContainerStyle={{ padding: 24 }}
                ListEmptyComponent={
                    <View className="flex-1 items-center justify-center py-20">
                        <Ticket size={64} color="#3f3f46" />
                        <Text className="text-muted text-center mt-4 text-lg">
                            Você ainda não tem ingressos
                        </Text>
                        <Text className="text-muted text-center mt-2 text-sm px-8">
                            Confira os eventos disponíveis e garanta sua vaga!
                        </Text>

                        <TouchableOpacity
                            onPress={() => router.push('/(tabs)/events')}
                            className="mt-6 bg-primary px-6 py-3 rounded-xl"
                        >
                            <Text className="text-black font-bold">Ver Eventos</Text>
                        </TouchableOpacity>
                    </View>
                }
                ListHeaderComponent={
                    activeTickets.length > 0 ? (
                        <View className="mb-4">
                            <Text className="text-primary font-bold text-sm uppercase mb-3">
                                Próximos Eventos ({activeTickets.length})
                            </Text>
                        </View>
                    ) : null
                }
                ListFooterComponent={
                    pastTickets.length > 0 && activeTickets.length > 0 ? (
                        <View className="mt-6">
                            <Text className="text-muted font-bold text-sm uppercase mb-3">
                                Eventos Anteriores ({pastTickets.length})
                            </Text>
                        </View>
                    ) : null
                }
            />
        </Screen>
    );
}
