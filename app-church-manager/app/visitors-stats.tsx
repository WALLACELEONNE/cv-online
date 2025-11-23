import { Card } from '@/components/ui/Card';
import { Screen } from '@/components/ui/Screen';
import { api } from '@/convex/_generated/api';
import { useQuery } from 'convex/react';
import { router } from 'expo-router';
import { ArrowLeft, Calendar, CheckCircle, Users } from 'lucide-react-native';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';

export default function VisitorStatsScreen() {
    const stats = useQuery(api.people.getVisitorStats);

    return (
        <Screen safeArea>
            {/* Header */}
            <View className="px-6 py-4 flex-row items-center space-x-4 border-b border-border">
                <TouchableOpacity onPress={() => router.back()}>
                    <ArrowLeft color="white" size={24} />
                </TouchableOpacity>
                <Text className="text-white text-xl font-bold">Estatísticas de Visitantes</Text>
            </View>

            <ScrollView className="flex-1 px-6 py-6 space-y-6">
                {/* Cards Principais */}
                <View className="flex-row space-x-4">
                    <Card className="flex-1 bg-blue-500/10 border-blue-500/30 items-center py-6">
                        <Users color="#3B82F6" size={32} />
                        <Text className="text-white font-bold text-3xl mt-2">{stats?.totalVisitors || 0}</Text>
                        <Text className="text-blue-400 text-xs font-bold uppercase">Total de Visitantes</Text>
                    </Card>
                    <Card className="flex-1 bg-green-500/10 border-green-500/30 items-center py-6">
                        <CheckCircle color="#22c55e" size={32} />
                        <Text className="text-white font-bold text-3xl mt-2">{stats?.acceptedJesus || 0}</Text>
                        <Text className="text-green-500 text-xs font-bold uppercase">Aceitaram Jesus</Text>
                    </Card>
                </View>

                {/* Taxa de Conversão */}
                <Card className="p-4 flex-row items-center justify-between">
                    <View>
                        <Text className="text-white font-bold text-lg">Taxa de Conversão</Text>
                        <Text className="text-muted text-xs">Visitantes que aceitaram Jesus</Text>
                    </View>
                    <View className="items-end">
                        <Text className="text-primary font-bold text-2xl">
                            {stats?.conversionRate?.toFixed(1)}%
                        </Text>
                    </View>
                </Card>

                {/* Histórico Mensal */}
                <View>
                    <Text className="text-white font-bold text-lg mb-4">Visitantes por Mês</Text>
                    {stats?.monthlyStats && stats.monthlyStats.length > 0 ? (
                        <View className="space-y-3">
                            {stats.monthlyStats.map((item, index) => (
                                <View key={index} className="bg-surface border border-border rounded-xl p-4 flex-row justify-between items-center">
                                    <View className="flex-row items-center space-x-3">
                                        <Calendar color="#A1A1AA" size={20} />
                                        <Text className="text-white font-medium capitalize">{item.month}</Text>
                                    </View>
                                    <View className="bg-white/10 px-3 py-1 rounded-lg">
                                        <Text className="text-white font-bold">{item.count}</Text>
                                    </View>
                                </View>
                            ))}
                        </View>
                    ) : (
                        <Text className="text-muted text-center py-4">Sem dados históricos ainda.</Text>
                    )}
                </View>

                {/* Visitantes Recentes */}
                <View className="pb-8">
                    <Text className="text-white font-bold text-lg mb-4">Visitantes Recentes</Text>
                    {stats?.recentVisitors && stats.recentVisitors.length > 0 ? (
                        <View className="space-y-3">
                            {stats.recentVisitors.map((visitor) => (
                                <TouchableOpacity
                                    key={visitor._id}
                                    onPress={() => router.push(`/edit-member?id=${visitor._id}`)}
                                    className="bg-surface border border-border rounded-xl p-4 flex-row items-center justify-between"
                                >
                                    <View className="flex-row items-center space-x-3">
                                        <View className="w-10 h-10 bg-blue-500/20 rounded-full items-center justify-center">
                                            <Text className="text-blue-400 font-bold">{visitor.fullName.charAt(0)}</Text>
                                        </View>
                                        <View>
                                            <Text className="text-white font-bold">{visitor.fullName}</Text>
                                            <Text className="text-muted text-xs">
                                                {new Date(visitor._creationTime).toLocaleDateString('pt-BR')}
                                            </Text>
                                        </View>
                                    </View>
                                    {visitor.acceptedJesus && (
                                        <View className="bg-green-500/20 p-1.5 rounded-full">
                                            <CheckCircle size={14} color="#22c55e" />
                                        </View>
                                    )}
                                </TouchableOpacity>
                            ))}
                        </View>
                    ) : (
                        <Text className="text-muted text-center py-4">Nenhum visitante recente.</Text>
                    )}
                </View>
            </ScrollView>
        </Screen>
    );
}
