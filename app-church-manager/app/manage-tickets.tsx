import { Screen } from '@/components/ui/Screen';
import { api } from '@/convex/_generated/api';
import { Id } from '@/convex/_generated/dataModel';
import { useMutation, useQuery } from 'convex/react';
import { router } from 'expo-router';
import { ArrowLeft, CheckCircle, Clock, DollarSign, Mail, Phone, XCircle } from 'lucide-react-native';
import { useState } from 'react';
import { Alert, FlatList, RefreshControl, ScrollView, Text, TouchableOpacity, View } from 'react-native';

type StatusFilter = 'all' | 'pending' | 'confirmed' | 'cancelled' | 'used';

export default function ManageTicketsScreen() {
    const [selectedEventId, setSelectedEventId] = useState<Id<"events"> | null>(null);
    const [statusFilter, setStatusFilter] = useState<StatusFilter>('pending');
    const [refreshing, setRefreshing] = useState(false);

    const events = useQuery(api.events.get) || [];
    const allTickets = useQuery(
        api.tickets.getEventTickets,
        selectedEventId ? { eventId: selectedEventId } : 'skip'
    );

    const confirmTicket = useMutation(api.tickets.confirm);
    const cancelTicket = useMutation(api.tickets.cancel);

    const onRefresh = async () => {
        setRefreshing(true);
        setTimeout(() => setRefreshing(false), 1000);
    };

    // Filtrar tickets por status
    const filteredTickets = allTickets?.filter(ticket => {
        if (statusFilter === 'all') return true;
        return ticket.status === statusFilter;
    }) || [];

    const handleConfirm = async (ticketId: Id<"tickets">, buyerName: string) => {
        Alert.alert(
            'Confirmar Pagamento',
            `Confirmar o pagamento de ${buyerName}?`,
            [
                { text: 'Cancelar', style: 'cancel' },
                {
                    text: 'Confirmar',
                    onPress: async () => {
                        try {
                            await confirmTicket({ ticketId });
                            Alert.alert('Sucesso!', 'Pagamento confirmado!');
                        } catch (error) {
                            console.error('Erro ao confirmar:', error);
                            Alert.alert('Erro', 'Não foi possível confirmar o pagamento.');
                        }
                    },
                },
            ]
        );
    };

    const handleCancel = async (ticketId: Id<"tickets">, buyerName: string) => {
        Alert.alert(
            'Cancelar Ingresso',
            `Cancelar o ingresso de ${buyerName}?`,
            [
                { text: 'Não', style: 'cancel' },
                {
                    text: 'Sim, Cancelar',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            await cancelTicket({ ticketId });
                            Alert.alert('Cancelado', 'Ingresso cancelado.');
                        } catch (error) {
                            console.error('Erro ao cancelar:', error);
                            Alert.alert('Erro', 'Não foi possível cancelar o ingresso.');
                        }
                    },
                },
            ]
        );
    };

    const statusOptions: { value: StatusFilter; label: string; color: string }[] = [
        { value: 'all', label: 'Todos', color: '#A1A1AA' },
        { value: 'pending', label: 'Pendentes', color: '#facc15' },
        { value: 'confirmed', label: 'Confirmados', color: '#22c55e' },
        { value: 'used', label: 'Utilizados', color: '#6b7280' },
        { value: 'cancelled', label: 'Cancelados', color: '#ef4444' },
    ];

    // Header com filtros
    const ListHeader = () => (
        <View className="px-6 py-6 space-y-4">
            {/* Filtro de Evento */}
            <View className="space-y-2">
                <Text className="text-white font-bold">Selecione o Evento</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} className="space-x-2">
                    {events
                        .filter(e => e.ticketEnabled)
                        .map((event) => (
                            <TouchableOpacity
                                key={event._id}
                                onPress={() => setSelectedEventId(event._id)}
                                className={`px-4 py-3 rounded-xl border ${selectedEventId === event._id
                                        ? 'bg-primary/20 border-primary'
                                        : 'bg-surface border-border'
                                    }`}
                            >
                                <Text
                                    className={`font-bold ${selectedEventId === event._id ? 'text-primary' : 'text-white'
                                        }`}
                                >
                                    {event.title}
                                </Text>
                                <Text className="text-muted text-xs mt-1">
                                    {new Date(event.startTime).toLocaleDateString('pt-BR')}
                                </Text>
                            </TouchableOpacity>
                        ))}
                </ScrollView>
            </View>

            {/* Filtro de Status */}
            {selectedEventId && (
                <View className="space-y-2">
                    <Text className="text-white font-bold">Filtrar por Status</Text>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} className="space-x-2">
                        {statusOptions.map((option) => (
                            <TouchableOpacity
                                key={option.value}
                                onPress={() => setStatusFilter(option.value)}
                                className={`px-4 py-2 rounded-xl border ${statusFilter === option.value
                                        ? 'bg-primary/20 border-primary'
                                        : 'bg-surface border-border'
                                    }`}
                            >
                                <Text
                                    className={`font-bold text-sm ${statusFilter === option.value ? 'text-primary' : 'text-white'
                                        }`}
                                >
                                    {option.label}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </ScrollView>
                </View>
            )}
        </View>
    );

    return (
        <Screen safeArea>
            {/* Header */}
            <View className="px-6 py-4 flex-row items-center space-x-4 border-b border-border">
                <TouchableOpacity onPress={() => router.back()}>
                    <ArrowLeft color="white" size={24} />
                </TouchableOpacity>
                <Text className="text-white text-xl font-bold">Gerenciar Ingressos</Text>
            </View>

            {/* Lista de Tickets */}
            {selectedEventId ? (
                <FlatList
                    data={filteredTickets}
                    keyExtractor={(item) => item._id}
                    ListHeaderComponent={ListHeader}
                    contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: 24 }}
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
                            <Clock size={48} color="#A1A1AA" />
                            <Text className="text-muted mt-4">
                                Nenhum ingresso {statusFilter !== 'all' ? statusFilter : ''}
                            </Text>
                        </View>
                    }
                    renderItem={({ item }) => {
                        const isPending = item.status === 'pending';
                        const isConfirmed = item.status === 'confirmed';
                        const isCancelled = item.status === 'cancelled';
                        const isUsed = item.status === 'used';

                        return (
                            <View className="bg-surface border border-border rounded-xl p-4 mb-4 space-y-3">
                                {/* Header do Ticket */}
                                <View className="flex-row justify-between items-start">
                                    <View className="flex-1">
                                        <Text className="text-white font-bold text-base">{item.buyerName}</Text>
                                        <View
                                            className={`self-start px-2 py-1 rounded-md mt-1 ${isPending
                                                    ? 'bg-yellow-500/20'
                                                    : isConfirmed
                                                        ? 'bg-green-500/20'
                                                        : isCancelled
                                                            ? 'bg-red-500/20'
                                                            : 'bg-gray-500/20'
                                                }`}
                                        >
                                            <Text
                                                className={`text-xs font-bold ${isPending
                                                        ? 'text-yellow-500'
                                                        : isConfirmed
                                                            ? 'text-green-500'
                                                            : isCancelled
                                                                ? 'text-red-500'
                                                                : 'text-gray-500'
                                                    }`}
                                            >
                                                {isPending && '⏳ Pendente'}
                                                {isConfirmed && '✓ Confirmado'}
                                                {isCancelled && '✗ Cancelado'}
                                                {isUsed && '✓ Utilizado'}
                                            </Text>
                                        </View>
                                    </View>
                                    <Text className="text-primary font-bold text-lg">
                                        {item.amount === 0 ? 'Gratuito' : `R$ ${item.amount?.toFixed(2)}`}
                                    </Text>
                                </View>

                                {/* Informações de Contato */}
                                <View className="space-y-2">
                                    {item.buyerEmail && (
                                        <View className="flex-row items-center space-x-2">
                                            <Mail size={14} color="#A1A1AA" />
                                            <Text className="text-muted text-xs">{item.buyerEmail}</Text>
                                        </View>
                                    )}
                                    {item.buyerPhone && (
                                        <View className="flex-row items-center space-x-2">
                                            <Phone size={14} color="#A1A1AA" />
                                            <Text className="text-muted text-xs">{item.buyerPhone}</Text>
                                        </View>
                                    )}
                                    <View className="flex-row items-center space-x-2">
                                        <Clock size={14} color="#A1A1AA" />
                                        <Text className="text-muted text-xs">
                                            Comprado em {new Date(item.purchaseDate).toLocaleDateString('pt-BR')}
                                        </Text>
                                    </View>
                                    {item.paymentMethod && (
                                        <View className="flex-row items-center space-x-2">
                                            <DollarSign size={14} color="#A1A1AA" />
                                            <Text className="text-muted text-xs uppercase">{item.paymentMethod}</Text>
                                        </View>
                                    )}
                                </View>

                                {/* Ações */}
                                {isPending && (
                                    <View className="flex-row space-x-2 mt-2">
                                        <TouchableOpacity
                                            onPress={() => handleConfirm(item._id, item.buyerName)}
                                            className="flex-1 bg-green-500/20 border border-green-500/30 rounded-lg py-3 flex-row items-center justify-center space-x-2"
                                        >
                                            <CheckCircle size={18} color="#22c55e" />
                                            <Text className="text-green-500 font-bold">Confirmar</Text>
                                        </TouchableOpacity>
                                        <TouchableOpacity
                                            onPress={() => handleCancel(item._id, item.buyerName)}
                                            className="flex-1 bg-red-500/20 border border-red-500/30 rounded-lg py-3 flex-row items-center justify-center space-x-2"
                                        >
                                            <XCircle size={18} color="#ef4444" />
                                            <Text className="text-red-500 font-bold">Cancelar</Text>
                                        </TouchableOpacity>
                                    </View>
                                )}
                            </View>
                        );
                    }}
                />
            ) : (
                <View className="flex-1">
                    <ListHeader />
                    <View className="items-center justify-center py-12 px-6">
                        <Text className="text-muted text-center">
                            Selecione um evento acima para gerenciar os ingressos
                        </Text>
                    </View>
                </View>
            )}
        </Screen>
    );
}
