import { Button } from '@/components/ui/Button';
import { Screen } from '@/components/ui/Screen';
import { api } from '@/convex/_generated/api';
import { Id } from '@/convex/_generated/dataModel';
import { useQuery } from 'convex/react';
import { router, useLocalSearchParams } from 'expo-router';
import { ArrowLeft, Calendar, Clock, MapPin, Ticket, Users } from 'lucide-react-native';
import { Image, ScrollView, Text, TouchableOpacity, View } from 'react-native';

export default function EventDetailsScreen() {
    const { id } = useLocalSearchParams<{ id: string }>();
    const eventId = id as Id<"events">;

    const event = useQuery(api.events.getById, { id: eventId });
    const stats = useQuery(api.tickets.getEventStats, { eventId });

    if (!event) {
        return (
            <Screen safeArea>
                <View className="flex-1 items-center justify-center">
                    <Text className="text-white">Carregando...</Text>
                </View>
            </Screen>
        );
    }

    const eventDate = new Date(event.startTime);
    const isTicketingEnabled = event.ticketEnabled;
    const isFree = event.ticketPrice === 0;
    const isSoldOut = stats?.availableSpots === 0;

    const handleBuyTicket = () => {
        router.push({
            pathname: '/ticket-checkout',
            params: { eventId: event._id },
        });
    };

    return (
        <Screen safeArea>
            {/* Header */}
            <View className="px-6 py-4 flex-row items-center space-x-4 border-b border-border">
                <TouchableOpacity onPress={() => router.back()}>
                    <ArrowLeft color="white" size={24} />
                </TouchableOpacity>
                <Text className="text-white text-xl font-bold">Detalhes do Evento</Text>
            </View>

            <ScrollView className="flex-1">
                {/* Event Image */}
                {event.imageUrl && (
                    <Image
                        source={{ uri: event.imageUrl }}
                        className="w-full h-64"
                        resizeMode="cover"
                    />
                )}

                <View className="px-6 py-6 space-y-6">
                    {/* Title and Type */}
                    <View>
                        <View className="flex-row items-center space-x-2 mb-2">
                            <View className="px-3 py-1 bg-primary/20 rounded-full">
                                <Text className="text-primary text-xs font-bold uppercase">{event.type}</Text>
                            </View>
                            {isTicketingEnabled && (
                                <View className={`px-3 py-1 rounded-full ${isFree ? 'bg-green-500/20' : 'bg-blue-500/20'}`}>
                                    <Text className={`text-xs font-bold ${isFree ? 'text-green-500' : 'text-blue-500'}`}>
                                        {isFree ? 'GRATUITO' : 'PAGO'}
                                    </Text>
                                </View>
                            )}
                        </View>
                        <Text className="text-white text-2xl font-bold">{event.title}</Text>
                    </View>

                    {/* Date, Time and Location */}
                    <View className="space-y-3">
                        <View className="flex-row items-center space-x-3">
                            <Calendar size={20} color="#CCFF00" />
                            <Text className="text-white font-medium">
                                {eventDate.toLocaleDateString('pt-BR', {
                                    weekday: 'long',
                                    year: 'numeric',
                                    month: 'long',
                                    day: 'numeric',
                                })}
                            </Text>
                        </View>

                        <View className="flex-row items-center space-x-3">
                            <Clock size={20} color="#CCFF00" />
                            <Text className="text-white font-medium">
                                {eventDate.toLocaleTimeString('pt-BR', {
                                    hour: '2-digit',
                                    minute: '2-digit',
                                })}
                            </Text>
                        </View>

                        <View className="flex-row items-start space-x-3">
                            <MapPin size={20} color="#CCFF00" />
                            <Text className="text-white font-medium flex-1">{event.location}</Text>
                        </View>
                    </View>

                    {/* Description */}
                    <View className="border-t border-border pt-6">
                        <Text className="text-white font-bold text-lg mb-3">Sobre o Evento</Text>
                        <Text className="text-muted leading-6">{event.description}</Text>
                    </View>

                    {/* Ticket Information */}
                    {isTicketingEnabled && (
                        <View className="border-t border-border pt-6">
                            <Text className="text-white font-bold text-lg mb-4">Informações do Ingresso</Text>

                            <View className="space-y-3">
                                {/* Price */}
                                <View className="flex-row items-center justify-between bg-surface border border-border rounded-xl px-4 py-3">
                                    <Text className="text-muted">Valor:</Text>
                                    <Text className="text-white font-bold text-lg">
                                        {isFree ? 'Gratuito' : `R$ ${(event.ticketPrice || 0).toFixed(2)}`}
                                    </Text>
                                </View>

                                {/* Availability */}
                                {event.ticketCapacity && (
                                    <View className="flex-row items-center justify-between bg-surface border border-border rounded-xl px-4 py-3">
                                        <View className="flex-row items-center space-x-2">
                                            <Users size={16} color="#A1A1AA" />
                                            <Text className="text-muted">Vagas disponíveis:</Text>
                                        </View>
                                        <Text className={`font-bold ${isSoldOut ? 'text-red-500' : 'text-primary'}`}>
                                            {stats?.availableSpots || 0} / {event.ticketCapacity}
                                        </Text>
                                    </View>
                                )}

                                {/* Stats */}
                                {stats && (
                                    <View className="flex-row space-x-3">
                                        <View className="flex-1 bg-surface border border-border rounded-xl px-3 py-2">
                                            <Text className="text-muted text-xs">Confirmados</Text>
                                            <Text className="text-white font-bold">{stats.confirmed}</Text>
                                        </View>
                                        <View className="flex-1 bg-surface border border-border rounded-xl px-3 py-2">
                                            <Text className="text-muted text-xs">Check-ins</Text>
                                            <Text className="text-white font-bold">{stats.used}</Text>
                                        </View>
                                    </View>
                                )}

                                {/* Ticket Description */}
                                {event.ticketDescription && (
                                    <View className="bg-primary/10 border border-primary/30 rounded-xl p-4">
                                        <Text className="text-primary text-sm">{event.ticketDescription}</Text>
                                    </View>
                                )}
                            </View>
                        </View>
                    )}
                </View>
            </ScrollView>

            {/* Footer CTA */}
            {isTicketingEnabled && (
                <View className="p-6 border-t border-border bg-background">
                    <Button
                        onPress={handleBuyTicket}
                        disabled={isSoldOut}
                        className={isSoldOut ? 'opacity-50' : ''}
                    >
                        <View className="flex-row items-center space-x-2">
                            <Ticket size={20} color="black" />
                            <Text className="text-black font-bold">
                                {isSoldOut ? 'Esgotado' : isFree ? 'Garantir Vaga' : 'Comprar Ingresso'}
                            </Text>
                        </View>
                    </Button>
                </View>
            )}
        </Screen>
    );
}
