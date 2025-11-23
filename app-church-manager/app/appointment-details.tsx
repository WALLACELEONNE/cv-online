import { Button } from '@/components/ui/Button';
import { Screen } from '@/components/ui/Screen';
import { api } from '@/convex/_generated/api';
import { Id } from '@/convex/_generated/dataModel';
import { useQuery } from 'convex/react';
import { router, useLocalSearchParams } from 'expo-router';
import { ArrowLeft, Calendar, Clock, User } from 'lucide-react-native';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';

export default function AppointmentDetailsScreen() {
    const { id } = useLocalSearchParams<{ id: string }>();
    const appointment = useQuery(api.appointments.getById, { id: id as Id<"appointments"> });

    if (!appointment) {
        return (
            <Screen safeArea>
                <View className="flex-1 items-center justify-center">
                    <Text className="text-muted">Carregando...</Text>
                </View>
            </Screen>
        );
    }

    const statusColors = {
        agendado: 'bg-yellow-500/20 border-yellow-500 text-yellow-500',
        concluido: 'bg-green-500/20 border-green-500 text-green-500',
        cancelado: 'bg-red-500/20 border-red-500 text-red-500',
    };

    const statusLabels = {
        agendado: 'Agendado',
        concluido: 'Concluído',
        cancelado: 'Cancelado',
    };

    return (
        <Screen safeArea>
            {/* Header */}
            <View className="px-6 py-4 flex-row items-center space-x-4 border-b border-border">
                <TouchableOpacity onPress={() => router.back()}>
                    <ArrowLeft color="white" size={24} />
                </TouchableOpacity>
                <Text className="text-white text-xl font-bold">Detalhes do Agendamento</Text>
            </View>

            <ScrollView className="flex-1 px-6 py-6">
                <View className="space-y-6">
                    {/* Status Badge */}
                    <View className="flex-row items-center justify-between">
                        <View className={`px-4 py-2 rounded-full border ${statusColors[appointment.status]}`}>
                            <Text className={`font-bold text-sm ${statusColors[appointment.status]}`}>
                                {statusLabels[appointment.status]}
                            </Text>
                        </View>
                        <Text className="text-muted text-sm">
                            ID: #{appointment._id.slice(-6)}
                        </Text>
                    </View>

                    {/* Título */}
                    <View className="bg-surface rounded-2xl p-4 border border-border">
                        <Text className="text-muted text-sm mb-2">Título</Text>
                        <Text className="text-white text-xl font-bold">{appointment.title}</Text>
                    </View>

                    {/* Tipo */}
                    <View className="bg-surface rounded-2xl p-4 border border-border">
                        <Text className="text-muted text-sm mb-2">Tipo</Text>
                        <View className="flex-row items-center space-x-2">
                            <User color="#CCFF00" size={20} />
                            <Text className="text-white font-bold capitalize">
                                {appointment.type}
                            </Text>
                        </View>
                    </View>

                    {/* Data e Hora */}
                    <View className="flex-row space-x-4">
                        <View className="flex-1 bg-surface rounded-2xl p-4 border border-border">
                            <Text className="text-muted text-sm mb-2">Data</Text>
                            <View className="flex-row items-center space-x-2">
                                <Calendar color="#CCFF00" size={20} />
                                <Text className="text-white font-bold">
                                    {new Date(appointment.dateTime).toLocaleDateString('pt-BR')}
                                </Text>
                            </View>
                        </View>
                        <View className="flex-1 bg-surface rounded-2xl p-4 border border-border">
                            <Text className="text-muted text-sm mb-2">Hora</Text>
                            <View className="flex-row items-center space-x-2">
                                <Clock color="#CCFF00" size={20} />
                                <Text className="text-white font-bold">
                                    {new Date(appointment.dateTime).toLocaleTimeString('pt-BR', {
                                        hour: '2-digit',
                                        minute: '2-digit',
                                    })}
                                </Text>
                            </View>
                        </View>
                    </View>

                    {/* Detalhes */}
                    {appointment.details && (
                        <View className="bg-surface rounded-2xl p-4 border border-border">
                            <Text className="text-muted text-sm mb-2">Observações</Text>
                            <Text className="text-white leading-6">{appointment.details}</Text>
                        </View>
                    )}

                    {/* Informações Adicionais */}
                    <View className="bg-surface/50 rounded-2xl p-4 border border-border/50">
                        <Text className="text-muted text-xs mb-2">Criado em</Text>
                        <Text className="text-white text-sm">
                            {new Date(appointment._creationTime).toLocaleString('pt-BR')}
                        </Text>
                    </View>
                </View>
            </ScrollView>

            {/* Actions */}
            {appointment.status === 'agendado' && (
                <View className="p-6 border-t border-border bg-background space-y-3">
                    <Button className="bg-red-500">
                        Cancelar Agendamento
                    </Button>
                </View>
            )}
        </Screen>
    );
}
