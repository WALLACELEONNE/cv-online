import { Card } from '@/components/ui/Card';
import { Screen } from '@/components/ui/Screen';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/convex/_generated/api';
import { useQuery } from 'convex/react';
import { router } from 'expo-router';
import { Calendar, Plus, Users } from 'lucide-react-native';
import { useState } from 'react';
import { RefreshControl, ScrollView, Text, TouchableOpacity, View } from 'react-native';

export default function Dashboard() {
  const { user } = useAuth();
  const isSuperAdmin = user?.role === 'super_admin';
  const stats = useQuery(api.dashboard.getStats);

  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = async () => {
    setRefreshing(true);
    setTimeout(() => {
      setRefreshing(false);
    }, 1000);
  };

  return (
    <Screen safeArea>
      <ScrollView
        contentContainerStyle={{ paddingBottom: 20 }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#CCFF00"
            colors={['#CCFF00']}
          />
        }
      >
        {/* Header */}
        <View className="px-6 pt-4 pb-6 flex-row justify-between items-center">
          <View>
            <Text className="text-muted text-sm font-medium">Bem-vindo de volta,</Text>
            <View className="flex-row items-center">
              <Text className="text-white text-2xl font-bold mr-2">{user?.name || 'Usuário'}</Text>
              {isSuperAdmin && (
                <View className="bg-primary/20 px-2 py-0.5 rounded border border-primary/30">
                  <Text className="text-primary text-[10px] font-bold uppercase">Super Admin</Text>
                </View>
              )}
            </View>
          </View>
          <View className="w-10 h-10 bg-surface rounded-full border border-border items-center justify-center">
            <Text className="text-primary font-bold">
              {user?.name?.substring(0, 2).toUpperCase() || 'US'}
            </Text>
          </View>
        </View>

        {/* Quick Stats */}
        <View className="px-6 mb-8">
          <View className="flex-row space-x-3">
            {/* Card Membros */}
            <TouchableOpacity
              className="flex-1"
              activeOpacity={0.7}
              onPress={() => router.push('/(tabs)/members?filter=members')}
            >
              <Card className="bg-surface border-border items-center justify-center py-6 rounded-2xl shadow-sm">
                <View className="w-10 h-10 bg-primary/10 rounded-full items-center justify-center mb-2">
                  <Users color="#CCFF00" size={20} />
                </View>
                <Text className="text-white font-bold text-2xl">{stats?.members || 0}</Text>
                <Text className="text-muted text-xs font-medium">Membros</Text>
              </Card>
            </TouchableOpacity>

            {/* Card Eventos */}
            <TouchableOpacity
              className="flex-1"
              activeOpacity={0.7}
              onPress={() => router.push('/(tabs)/calendar')}
            >
              <Card className="bg-surface border-border items-center justify-center py-6 rounded-2xl shadow-sm">
                <View className="w-10 h-10 bg-blue-500/10 rounded-full items-center justify-center mb-2">
                  <Calendar color="#3B82F6" size={20} />
                </View>
                <Text className="text-white font-bold text-2xl">{stats?.eventsCount || 0}</Text>
                <Text className="text-muted text-xs font-medium">Eventos</Text>
              </Card>
            </TouchableOpacity>

            {/* Card Visitantes */}
            <TouchableOpacity
              className="flex-1"
              activeOpacity={0.7}
              onPress={() => router.push('/(tabs)/visitors')}
            >
              <Card className="bg-surface border-border items-center justify-center py-6 rounded-2xl shadow-sm">
                <View className="w-10 h-10 bg-purple-500/10 rounded-full items-center justify-center mb-2">
                  <Users color="#A855F7" size={20} />
                </View>
                <Text className="text-white font-bold text-2xl">{stats?.visitors || 0}</Text>
                <Text className="text-muted text-xs font-medium">Visitantes</Text>
              </Card>
            </TouchableOpacity>
          </View>
        </View>

        {/* Quick Actions */}
        <View className="px-6 mb-8">
          <Text className="text-white font-bold text-lg mb-4">Ações Rápidas</Text>
          <View className="flex-row space-x-4">
            <TouchableOpacity
              onPress={() => router.push('/add-member')}
              className="flex-1 bg-surface border border-border rounded-xl p-4 flex-row items-center space-x-3"
              activeOpacity={0.7}
            >
              <View className="w-10 h-10 bg-primary/20 rounded-full items-center justify-center">
                <Plus color="#CCFF00" size={20} />
              </View>
              <View>
                <Text className="text-white font-bold text-sm">Novo Membro</Text>
                <Text className="text-muted text-[10px]">Cadastrar pessoa</Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => router.push('/new-event')}
              className="flex-1 bg-surface border border-border rounded-xl p-4 flex-row items-center space-x-3"
              activeOpacity={0.7}
            >
              <View className="w-10 h-10 bg-blue-500/20 rounded-full items-center justify-center">
                <Calendar color="#3B82F6" size={20} />
              </View>
              <View>
                <Text className="text-white font-bold text-sm">Novo Evento</Text>
                <Text className="text-muted text-[10px]">Criar na agenda</Text>
              </View>
            </TouchableOpacity>
          </View>
        </View>

        {/* Next Events */}
        <View className="px-6">
          <Text className="text-white font-bold text-lg mb-4">Próximos Eventos</Text>

          {stats?.nextEvents && stats.nextEvents.length > 0 ? (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} className="-mx-6 px-6">
              {stats.nextEvents.map((event) => {
                const eventDate = new Date(event.startTime);
                const isToday = eventDate.toDateString() === new Date().toDateString();

                return (
                  <TouchableOpacity
                    key={event._id}
                    onPress={() => router.push({
                      pathname: '/event-details',
                      params: { id: event._id }
                    })}
                    className="mr-4 w-72"
                  >
                    <Card className="flex-row items-center p-4 h-24">
                      <View className="w-14 h-14 bg-surface rounded-xl items-center justify-center border border-border mr-4">
                        <Text className="text-primary font-bold text-xl">{eventDate.getDate()}</Text>
                        <Text className="text-muted text-[10px] uppercase font-bold">
                          {eventDate.toLocaleString('pt-BR', { month: 'short' }).replace('.', '')}
                        </Text>
                      </View>
                      <View className="flex-1 justify-center">
                        <Text className="text-white font-bold text-base" numberOfLines={1}>{event.title}</Text>
                        <Text className="text-muted text-xs mt-1" numberOfLines={1}>
                          {eventDate.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })} • {event.location}
                        </Text>
                      </View>
                      {isToday && (
                        <View className="absolute top-2 right-2 bg-red-500/20 px-2 py-0.5 rounded-full border border-red-500/30">
                          <Text className="text-red-500 text-[8px] font-bold uppercase">Hoje</Text>
                        </View>
                      )}
                    </Card>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          ) : (
            <Card className="p-4 items-center justify-center bg-surface/50 border-dashed">
              <Text className="text-muted text-sm">Nenhum evento agendado</Text>
            </Card>
          )}
        </View>
      </ScrollView>
    </Screen>
  );
}
