import React from "react";
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from "react-native";
import { colors, spacing, typography, borderRadius } from "../../constants/colors";
import { useVisitsOffline } from "../../hooks/useVisitsOffline";
import { useProducersOffline } from "../../hooks/useProducersOffline";

export default function VisitDetailScreen({ route, navigation }: any) {
  const { visitId } = route.params;
  const { visits } = useVisitsOffline();
  const { producers } = useProducersOffline();

  const visit = visits.find(v => v._id === visitId);
  
  if (!visit) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>Visita não encontrada</Text>
      </View>
    );
  }

  const producer = producers.find(p => p._id === visit.producerId);

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleDateString('pt-BR', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getVisitTypeLabel = (type: string) => {
    switch (type) {
      case 'initial': return 'Visita Inicial';
      case 'followup': return 'Acompanhamento';
      case 'inspection': return 'Inspeção';
      case 'delivery': return 'Entrega';
      default: return 'Visita';
    }
  };

  const getVisitIcon = (type: string) => {
    switch (type) {
      case 'initial': return '🎯';
      case 'followup': return '🔄';
      case 'inspection': return '🔍';
      case 'delivery': return '📦';
      default: return '📍';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return colors.statusApproved;
      case 'pending': return colors.statusPending;
      case 'cancelled': return colors.statusDenied;
      default: return colors.textSecondary;
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'completed': return 'Concluída';
      case 'pending': return 'Pendente';
      case 'cancelled': return 'Cancelada';
      default: return 'Desconhecido';
    }
  };

  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.backButtonText}>← Voltar</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Detalhes da Visita</Text>
      </View>

      {/* Card principal */}
      <View style={styles.mainCard}>
        <View style={styles.visitTypeHeader}>
          <Text style={styles.visitIcon}>{getVisitIcon(visit.type)}</Text>
          <Text style={styles.visitType}>{getVisitTypeLabel(visit.type)}</Text>
          {visit.status && (
            <View style={[styles.statusBadge, { backgroundColor: getStatusColor(visit.status) }]}>
              <Text style={styles.statusText}>{getStatusLabel(visit.status)}</Text>
            </View>
          )}
        </View>

        <Text style={styles.dateText}>{formatDate(new Date(visit.date).getTime())}</Text>

        {visit.rating > 0 && (
          <View style={styles.ratingContainer}>
            <Text style={styles.ratingText}>⭐ {visit.rating.toFixed(1)}/5.0</Text>
          </View>
        )}
      </View>

      {/* Produtor */}
      <View style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>Produtor</Text>
        <View style={styles.producerInfo}>
          <Text style={styles.producerName}>{producer?.name || "Produtor não encontrado"}</Text>
          {producer && (
            <>
              <Text style={styles.producerDetail}>📧 {producer.email}</Text>
              <Text style={styles.producerDetail}>📞 {producer.phone}</Text>
              <Text style={styles.producerDetail}>📍 {producer.address?.street}, {producer.address?.city} - {producer.address?.state}</Text>
              <Text style={styles.producerDetail}>🏢 CPF/CNPJ: {producer.cpfCnpj}</Text>
            </>
          )}
        </View>
      </View>

      {/* Fotos */}
      {visit.photos && visit.photos.length > 0 && (
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Fotos da Visita</Text>
          <View style={styles.photosContainer}>
            {visit.photos.map((photo: any, index: number) => (
              <View key={index} style={styles.photoItem}>
                <Text style={styles.photoLabel}>Foto {index + 1}</Text>
                {photo.location && (
                  <Text style={styles.photoLocation}>
                    📍 {photo.location.latitude.toFixed(6)}°, {photo.location.longitude.toFixed(6)}°
                  </Text>
                )}
                {!photo.location && (
                  <Text style={styles.photoNoLocation}>📍 Localização não disponível</Text>
                )}
              </View>
            ))}
          </View>
        </View>
      )}

      {/* Observações */}
      {visit.notes && (
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Observações</Text>
          <Text style={styles.notesText}>{visit.notes}</Text>
        </View>
      )}

      {/* Resultados da visita */}
      {visit.results && (
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Resultados</Text>
          <Text style={styles.resultsText}>{visit.results}</Text>
        </View>
      )}

      {/* Próximos passos */}
      {visit.nextSteps && (
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Próximos Passos</Text>
          <Text style={styles.nextStepsText}>{visit.nextSteps}</Text>
        </View>
      )}

      {/* Informações adicionais */}
      <View style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>Informações da Visita</Text>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Duração:</Text>
          <Text style={styles.infoValue}>{visit.duration || "Não especificada"}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Participantes:</Text>
          <Text style={styles.infoValue}>{visit.attendees || "Não especificados"}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Local:</Text>
          <Text style={styles.infoValue}>{visit.location || "Local do produtor"}</Text>
        </View>
      </View>

      {/* Botão de ação */}
      <View style={styles.actionSection}>
        <TouchableOpacity style={styles.actionButton}>
          <Text style={styles.actionButtonText}>Editar Visita</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.secondaryActionButton}>
          <Text style={styles.secondaryActionButtonText}>Compartilhar Relatório</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.lg,
    paddingTop: spacing.xl,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  backButton: {
    marginRight: spacing.md,
  },
  backButtonText: {
    fontSize: typography.body1,
    color: colors.primary,
    fontWeight: '600',
  },
  title: {
    fontSize: typography.h2,
    fontWeight: 'bold',
    color: colors.text,
    flex: 1,
  },
  mainCard: {
    backgroundColor: colors.surface,
    margin: spacing.lg,
    padding: spacing.lg,
    borderRadius: borderRadius.large,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  visitTypeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  visitIcon: {
    fontSize: 24,
    marginRight: spacing.sm,
  },
  visitType: {
    fontSize: typography.h3,
    fontWeight: '600',
    color: colors.text,
    flex: 1,
  },
  statusBadge: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.small,
  },
  statusText: {
    fontSize: typography.caption,
    fontWeight: '600',
    color: 'white',
  },
  dateText: {
    fontSize: typography.body1,
    color: colors.textSecondary,
    marginBottom: spacing.sm,
  },
  ratingContainer: {
    marginTop: spacing.sm,
  },
  ratingText: {
    fontSize: typography.body1,
    color: colors.primary,
    fontWeight: '600',
  },
  sectionCard: {
    backgroundColor: colors.surface,
    marginHorizontal: spacing.lg,
    marginBottom: spacing.md,
    padding: spacing.lg,
    borderRadius: borderRadius.medium,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  sectionTitle: {
    fontSize: typography.h3,
    fontWeight: '600',
    color: colors.text,
    marginBottom: spacing.md,
  },
  producerInfo: {
    marginTop: spacing.sm,
  },
  producerName: {
    fontSize: typography.h3,
    fontWeight: '600',
    color: colors.text,
    marginBottom: spacing.sm,
  },
  producerDetail: {
    fontSize: typography.body2,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  photosContainer: {
    marginTop: spacing.sm,
  },
  photoItem: {
    backgroundColor: colors.background,
    borderRadius: 8,
    padding: spacing.sm,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  photoLabel: {
    fontSize: typography.body2,
    fontWeight: "600",
    color: colors.text,
    marginBottom: spacing.xs,
  },
  photoLocation: {
    fontSize: typography.caption,
    color: colors.primary,
    fontWeight: "500",
  },
  photoNoLocation: {
    fontSize: typography.caption,
    color: colors.textSecondary,
    fontStyle: "italic",
  },
  notesText: {
    fontSize: typography.body1,
    color: colors.text,
    lineHeight: 22,
  },
  resultsText: {
    fontSize: typography.body1,
    color: colors.text,
    lineHeight: 22,
  },
  nextStepsText: {
    fontSize: typography.body1,
    color: colors.primary,
    lineHeight: 22,
    fontWeight: '500',
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  infoLabel: {
    fontSize: typography.body2,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  infoValue: {
    fontSize: typography.body2,
    color: colors.text,
    fontWeight: '500',
  },
  actionSection: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  actionButton: {
    backgroundColor: colors.primary,
    borderRadius: borderRadius.medium,
    padding: spacing.md,
    alignItems: 'center',
    marginBottom: spacing.sm,
    elevation: 2,
  },
  actionButtonText: {
    color: 'white',
    fontSize: typography.body1,
    fontWeight: '600',
  },
  secondaryActionButton: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.primary,
    borderRadius: borderRadius.medium,
    padding: spacing.md,
    alignItems: 'center',
    elevation: 1,
  },
  secondaryActionButtonText: {
    color: colors.primary,
    fontSize: typography.body1,
    fontWeight: '600',
  },
  errorText: {
    fontSize: typography.body1,
    color: colors.error,
    textAlign: 'center',
    marginTop: spacing.xxl,
  },
});