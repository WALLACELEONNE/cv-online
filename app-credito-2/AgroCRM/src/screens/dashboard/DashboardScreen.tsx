import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Pressable,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { useAuth } from "../../hooks/useAuth";
import { useProducersOffline } from "../../hooks/useProducersOffline";
import { useVisitsOffline } from "../../hooks/useVisitsOffline";
import { colors, spacing, typography, borderRadius, shadows } from "../../constants/colors";

export default function DashboardScreen({ navigation }: any) {
  const navigationHook = useNavigation();
  const { user } = useAuth();
  const { producers } = useProducersOffline();
  const { visits } = useVisitsOffline();
  const [isNavigating, setIsNavigating] = useState(false);

  const stats = {
    totalProducers: producers.length,
    totalVisits: visits.length,
    pendingVisits: visits.filter(v => v.type === 'initial').length,
    approvedCredits: producers.filter(p => p.creditStatus === 'approved').length,
  };

  const recentVisits = visits.slice(0, 3);
  const recentProducers = producers.slice(0, 3);

  const handleQuickAction = async (screenName: string, actionName: string) => {
    try {
      console.log(`🎯 Ação rápida: ${actionName}`);
      setIsNavigating(true);
      
      // Usar o navigationHook que é garantido existir
      const nav = navigation || navigationHook;
      
      // Validações antes de navegar
      if (!nav) {
        throw new Error('Navegação não disponível');
      }
      
      if (!screenName) {
        throw new Error('Nome da tela inválido');
      }

      console.log(`🚀 Navegando para: ${screenName}`);
      
      // Navegação correta através dos stacks
      if (screenName === 'ProducerForm') {
        // Navegar primeiro para o stack de produtores, depois para o formulário
        nav.navigate('Produtores' as never, { screen: 'ProducerForm' } as never);
      } else if (screenName === 'VisitForm') {
        // Navegar primeiro para o stack de visitas, depois para o formulário
        nav.navigate('Visitas' as never, { screen: 'VisitForm' } as never);
      } else {
        // Para outras telas, navegação direta
        nav.navigate(screenName as never);
      }
      
      console.log(`✅ Navegação bem-sucedida para: ${screenName}`);
      
    } catch (error) {
      console.error(`❌ Erro na ação rápida ${actionName}:`, error);
      
      // Feedback visual para o usuário
      Alert.alert(
        'Erro',
        `Não foi possível abrir ${actionName.toLowerCase()}. Tente novamente.`,
        [{ text: 'OK' }]
      );
    } finally {
      setIsNavigating(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      {/* Banner de Modo de Teste */}
      <View style={styles.testModeBanner}>
        <Text style={styles.testModeText}>🧪 MODO DE TESTE ATIVADO</Text>
        <Text style={styles.testModeSubtext}>Autenticação desativada temporariamente</Text>
      </View>

      <View style={styles.header}>
        <Text style={styles.greeting}>Olá, {user?.name || "Consultor"}!</Text>
        <Text style={styles.subtitle}>Visão geral do seu dia</Text>
      </View>

      {/* Cards de estatísticas */}
      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{stats.totalProducers}</Text>
          <Text style={styles.statLabel}>Produtores</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{stats.totalVisits}</Text>
          <Text style={styles.statLabel}>Visitas</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{stats.pendingVisits}</Text>
          <Text style={styles.statLabel}>Pendentes</Text>
        </View>
      </View>

      {/* Visitas recentes */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Visitas Recentes</Text>
        {recentVisits.map((visit) => {
          const visitStyle = getVisitStyle(visit.type);
          const producer = producers.find(p => p._id === visit.producerId);
          const producerName = producer?.name || "Produtor não encontrado";
          
          return (
            <Pressable 
              key={visit._id} 
              style={({ pressed }) => [
                styles.enhancedVisitCard,
                pressed && styles.enhancedVisitCardPressed
              ]}
              onPress={() => {
                console.log('📱 Navegando para detalhes da visita:', visit._id);
                // Navegação para tela de detalhes da visita pode ser adicionada aqui
              }}
              accessibilityRole="button"
              accessibilityLabel={`Ver detalhes da visita: ${visitStyle.label} para ${producerName}`}
              accessibilityHint={`Toque para ver detalhes da visita de ${visitStyle.label} realizada em ${formatVisitDate(visit.date)}`}
            >
              {/* Header com tipo e data */}
              <View style={styles.visitCardHeader}>
                <View style={styles.visitTypeSection}>
                  <View style={[
                    styles.visitTypeIndicator, 
                    { backgroundColor: visitStyle.color }
                  ]} />
                  <Text style={styles.visitIcon}>{visitStyle.icon}</Text>
                  <View style={styles.visitTypeInfo}>
                    <Text style={styles.visitTypeLabel}>{visitStyle.label}</Text>
                    <Text style={styles.visitTypeDescription}>{visitStyle.description}</Text>
                  </View>
                </View>
                <View style={styles.visitDateSection}>
                  <Text style={styles.visitDate}>{formatVisitDate(visit.date)}</Text>
                  {visit.rating > 0 && (
                    <View style={styles.ratingBadge}>
                      <Text style={styles.ratingText}>⭐ {visit.rating.toFixed(1)}</Text>
                    </View>
                  )}
                </View>
              </View>

              {/* Informações do produtor */}
              <View style={styles.producerSection}>
                <Text style={styles.producerLabel}>👨‍🌾 Produtor</Text>
                <Text style={styles.producerName}>{producerName}</Text>
              </View>

              {/* Observações */}
              {visit.notes && (
                <View style={styles.notesSection}>
                  <Text style={styles.notesLabel}>📝 Observações</Text>
                  <Text style={styles.visitNotes} numberOfLines={2}>
                    {visit.notes}
                  </Text>
                </View>
              )}

              {/* Rodapé com indicadores */}
              <View style={styles.visitFooter}>
                {visit.photos && visit.photos.length > 0 && (
                  <View style={styles.photoIndicator}>
                    <Text style={styles.photoText}>📷 {visit.photos.length} foto(s)</Text>
                  </View>
                )}
                {visit.gpsLatitude && visit.gpsLongitude && (
                  <View style={styles.locationIndicator}>
                    <Text style={styles.locationText}>📍 GPS</Text>
                  </View>
                )}
              </View>
            </Pressable>
          );
        })}
        {recentVisits.length === 0 && (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyIcon}>📋</Text>
            <Text style={styles.emptyText}>Nenhuma visita recente</Text>
            <Text style={styles.emptySubtext}>Suas últimas visitas aparecerão aqui</Text>
          </View>
        )}
      </View>

      {/* Produtores recentes */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Produtores Recentes</Text>
        {recentProducers.map((producer) => (
          <TouchableOpacity key={producer._id} style={styles.producerCard}>
            <View style={styles.producerInfo}>
              <Text style={styles.producerName}>{producer.name}</Text>
              <Text style={styles.producerCnpj}>{producer.cpfCnpj}</Text>
            </View>
            <View style={[
              styles.statusBadge,
              { backgroundColor: getStatusColor(producer.creditStatus) }
            ]}>
              <Text style={styles.statusText}>
                {getStatusLabel(producer.creditStatus)}
              </Text>
            </View>
          </TouchableOpacity>
        ))}
        {recentProducers.length === 0 && (
          <Text style={styles.emptyText}>Nenhum produtor cadastrado</Text>
        )}
      </View>

      {/* Ações rápidas */}
      <View style={styles.actionsSection}>
        <Text style={styles.sectionTitle}>Ações Rápidas</Text>
        <View style={styles.actionsContainer}>
          <TouchableOpacity 
            style={[
              styles.actionButton,
              isNavigating && styles.actionButtonDisabled
            ]}
            onPress={() => handleQuickAction('VisitForm', 'Nova Visita')}
            disabled={isNavigating}
          >
            <Text style={[
              styles.actionButtonText,
              isNavigating && styles.actionButtonTextDisabled
            ]}>
              Nova Visita
            </Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[
              styles.actionButton,
              isNavigating && styles.actionButtonDisabled
            ]}
            onPress={() => handleQuickAction('ProducerForm', 'Novo Produtor')}
            disabled={isNavigating}
          >
            <Text style={[
              styles.actionButtonText,
              isNavigating && styles.actionButtonTextDisabled
            ]}>
              Novo Produtor
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
}

function getStatusColor(status: string): string {
  switch (status) {
    case "approved": return colors.statusApproved;
    case "pending": return colors.statusPending;
    case "denied": return colors.statusDenied;
    default: return colors.textSecondary;
  }
}

function getVisitStyle(type: string) {
  switch (type) {
    case 'initial': 
      return { 
        icon: '🎯', 
        color: '#10B981', // verde para primeira visita
        label: 'Primeira Visita',
        description: 'Primeira visita ao produtor'
      };
    case 'monitoring': 
      return { 
        icon: '🔄', 
        color: '#3B82F6', // azul para acompanhamento
        label: 'Acompanhamento',
        description: 'Visita de rotina'
      };
    case 'harvest': 
      return { 
        icon: '🌾', 
        color: '#F59E0B', // laranja para colheita
        label: 'Colheita',
        description: 'Acompanhamento de colheita'
      };
    case 'emergency': 
      return { 
        icon: '🚨', 
        color: '#EF4444', // vermelho para emergência
        label: 'Emergência',
        description: 'Problema urgente'
      };
    default: 
      return { 
        icon: '📍', 
        color: '#6B7280', // cinza padrão
        label: 'Visita',
        description: 'Visita geral'
      };
  }
}

function formatVisitDate(dateString: string): string {
  const date = new Date(dateString);
  const today = new Date();
  const diffTime = Math.abs(today.getTime() - date.getTime());
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  
  if (diffDays === 0) {
    return 'Hoje';
  } else if (diffDays === 1) {
    return 'Ontem';
  } else if (diffDays <= 7) {
    return `Há ${diffDays} dias`;
  } else {
    return date.toLocaleDateString('pt-BR', { 
      day: '2-digit', 
      month: '2-digit', 
      year: 'numeric' 
    });
  }
}

function getStatusLabel(status: string): string {
  switch (status) {
    case "approved": return "Aprovado";
    case "pending": return "Pendente";
    case "denied": return "Negado";
    default: return "Desconhecido";
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  testModeBanner: {
    backgroundColor: '#FF6B35',
    padding: spacing.sm,
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#E55A2B',
  },
  testModeText: {
    fontSize: typography.body2,
    fontWeight: 'bold',
    color: 'white',
    textAlign: 'center',
  },
  testModeSubtext: {
    fontSize: typography.caption,
    color: 'rgba(255, 255, 255, 0.8)',
    textAlign: 'center',
    marginTop: spacing.xs,
  },
  header: {
    backgroundColor: colors.primary,
    padding: spacing.lg,
    paddingTop: spacing.xxl,
  },
  greeting: {
    fontSize: typography.h2,
    fontWeight: "bold",
    color: "white",
    marginBottom: spacing.xs,
  },
  subtitle: {
    fontSize: typography.body1,
    color: "rgba(255, 255, 255, 0.8)",
  },
  statsContainer: {
    flexDirection: "row",
    justifyContent: "space-around",
    padding: spacing.lg,
    backgroundColor: colors.surface,
    marginHorizontal: spacing.md,
    marginTop: -spacing.lg,
    borderRadius: borderRadius.medium,
    elevation: 4,
  },
  statCard: {
    alignItems: "center",
  },
  statNumber: {
    fontSize: typography.h2,
    fontWeight: "bold",
    color: colors.primary,
    marginBottom: spacing.xs,
  },
  statLabel: {
    fontSize: typography.caption,
    color: colors.textSecondary,
    textAlign: "center",
  },
  section: {
    marginHorizontal: spacing.lg,
    marginVertical: spacing.md,
  },
  sectionTitle: {
    fontSize: typography.h3,
    fontWeight: "600",
    color: colors.text,
    marginBottom: spacing.md,
  },
  visitCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.medium,
    padding: spacing.md,
    marginBottom: spacing.sm,
    elevation: 2,
  },
  visitHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: spacing.xs,
  },
  visitType: {
    fontSize: typography.body2,
    fontWeight: "600",
    color: colors.text,
    textTransform: "capitalize",
  },
  visitDate: {
    fontSize: typography.caption,
    color: colors.textSecondary,
  },
  visitObservations: {
    fontSize: typography.body2,
    color: colors.textSecondary,
  },
  producerCard: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: colors.surface,
    borderRadius: borderRadius.medium,
    padding: spacing.md,
    marginBottom: spacing.sm,
    elevation: 2,
  },
  producerInfo: {
    flex: 1,
  },
  producerName: {
    fontSize: typography.body1,
    fontWeight: "600",
    color: colors.text,
    marginBottom: spacing.xs,
  },
  producerCnpj: {
    fontSize: typography.caption,
    color: colors.textSecondary,
  },
  statusBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.small,
  },
  statusText: {
    fontSize: typography.caption,
    fontWeight: "600",
    color: "white",
  },
  emptyText: {
    fontSize: typography.body2,
    color: colors.textSecondary,
    textAlign: "center",
    fontStyle: "italic",
  },
  // Estilos aprimorados para cards de visitas
  enhancedVisitCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.large,
    padding: spacing.md,
    marginBottom: spacing.md,
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    borderLeftWidth: 4,
    borderLeftColor: colors.primary,
    // Animação suave para interações
    transitionProperty: "all",
    transitionDuration: "200ms",
  },
  enhancedVisitCardPressed: {
    transform: [{ scale: 0.98 }],
    opacity: 0.9,
    elevation: 1,
  },
  visitCardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: spacing.md,
  },
  visitTypeSection: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    marginRight: spacing.sm,
  },
  visitTypeIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: spacing.sm,
  },
  visitIcon: {
    fontSize: 20,
    marginRight: spacing.sm,
  },
  visitTypeInfo: {
    flex: 1,
  },
  visitTypeLabel: {
    fontSize: typography.body2,
    fontWeight: "600",
    color: colors.text,
    marginBottom: spacing.xs,
    lineHeight: 18,
  },
  visitTypeDescription: {
    fontSize: typography.caption,
    color: colors.textSecondary,
    lineHeight: 16,
  },
  visitDateSection: {
    alignItems: "flex-end",
    marginLeft: spacing.sm,
  },
  visitDate: {
    fontSize: typography.caption,
    color: colors.textSecondary,
    fontWeight: "500",
    marginBottom: spacing.xs,
  },
  ratingBadge: {
    backgroundColor: colors.primary + "20",
    borderRadius: borderRadius.small,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  ratingText: {
    fontSize: typography.caption,
    color: colors.primary,
    fontWeight: "600",
  },
  producerSection: {
    backgroundColor: colors.background,
    borderRadius: borderRadius.medium,
    padding: spacing.sm,
    marginBottom: spacing.sm,
  },
  producerLabel: {
    fontSize: typography.caption,
    color: colors.textSecondary,
    fontWeight: "600",
    marginBottom: spacing.xs,
  },
  producerName: {
    fontSize: typography.body2,
    color: colors.text,
    fontWeight: "500",
  },
  notesSection: {
    backgroundColor: colors.background,
    borderRadius: borderRadius.medium,
    padding: spacing.sm,
    marginBottom: spacing.sm,
  },
  notesLabel: {
    fontSize: typography.caption,
    color: colors.textSecondary,
    fontWeight: "600",
    marginBottom: spacing.xs,
  },
  visitNotes: {
    fontSize: typography.body2,
    color: colors.textSecondary,
    lineHeight: 20,
  },
  visitFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: spacing.sm,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border + "40",
  },
  photoIndicator: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.primary + "10",
    borderRadius: borderRadius.small,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  photoText: {
    fontSize: typography.caption,
    color: colors.primary,
    fontWeight: "500",
    marginLeft: spacing.xs,
  },
  locationIndicator: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.success + "10",
    borderRadius: borderRadius.small,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  locationText: {
    fontSize: typography.caption,
    color: colors.success,
    fontWeight: "500",
  },
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    padding: spacing.xl,
    backgroundColor: colors.background,
    borderRadius: borderRadius.medium,
    marginTop: spacing.md,
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: spacing.md,
    opacity: 0.5,
  },
  emptySubtext: {
    fontSize: typography.caption,
    color: colors.textSecondary,
    textAlign: "center",
    marginTop: spacing.xs,
  },
  actionsSection: {
    marginHorizontal: spacing.lg,
    marginVertical: spacing.md,
    marginBottom: spacing.xl,
  },
  actionsContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  actionButton: {
    flex: 1,
    backgroundColor: colors.primary,
    borderRadius: borderRadius.medium,
    padding: spacing.md,
    marginHorizontal: spacing.xs,
    alignItems: "center",
  },
  actionButtonText: {
    color: "white",
    fontSize: typography.body2,
    fontWeight: "600",
  },
  actionButtonDisabled: {
    backgroundColor: colors.textSecondary + '40',
    elevation: 0,
  },
  actionButtonTextDisabled: {
    color: colors.textSecondary + '80',
  },
});