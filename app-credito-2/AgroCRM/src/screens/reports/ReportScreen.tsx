import React from "react";
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from "react-native";
import { colors, spacing, typography, borderRadius } from "../../constants/colors";
import { useVisitsOffline } from "../../hooks/useVisitsOffline";
import { useProducersOffline } from "../../hooks/useProducersOffline";

export default function ReportScreen({ navigation }: any) {
  const { visits } = useVisitsOffline();
  const { producers } = useProducersOffline();

  // Ordenar visitas por data (mais recente primeiro)
  const sortedVisits = [...visits].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const getProducerName = (producerId: string) => {
    const producer = producers.find(p => p._id === producerId);
    return producer?.name || "Produtor desconhecido";
  };

  const getProducerLocation = (producerId: string) => {
    const producer = producers.find(p => p._id === producerId);
    return producer?.address?.city ? `${producer.address.city} - ${producer.address.state}` : "Local não especificado";
  };

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp);
    const today = new Date();
    const diffTime = Math.abs(today.getTime() - date.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) return "Hoje";
    if (diffDays === 1) return "Ontem";
    if (diffDays <= 7) return `${diffDays} dias atrás`;
    
    return date.toLocaleDateString('pt-BR', { 
      day: '2-digit', 
      month: '2-digit', 
      year: 'numeric' 
    });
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

  const getVisitTypeLabel = (type: string) => {
    switch (type) {
      case 'initial': return 'Visita Inicial';
      case 'followup': return 'Acompanhamento';
      case 'inspection': return 'Inspeção';
      case 'delivery': return 'Entrega';
      default: return 'Visita';
    }
  };

  const handleVisitPress = (visit: any) => {
    navigation.navigate('VisitDetail', { visitId: visit._id });
  };

  const renderTimelineItem = ({ item, index }: { item: any; index: number }) => {
    const isLastItem = index === sortedVisits.length - 1;
    
    return (
      <TouchableOpacity 
        key={item._id} 
        style={styles.timelineItem}
        onPress={() => handleVisitPress(item)}
      >
        {/* Linha do timeline */}
        <View style={styles.timelineLine}>
          <View style={styles.timelineDot}>
            <Text style={styles.timelineIcon}>{getVisitIcon(item.type)}</Text>
          </View>
          {!isLastItem && <View style={styles.timelineConnector} />}
        </View>

        {/* Conteúdo do card */}
        <View style={styles.timelineContent}>
          <View style={styles.visitCard}>
            <View style={styles.visitHeader}>
              <Text style={styles.visitType}>{getVisitTypeLabel(item.type)}</Text>
              <Text style={styles.visitDate}>{formatDate(item.date)}</Text>
            </View>
            
            <Text style={styles.producerName}>
              {getProducerName(item.producerId)}
            </Text>
            
            <Text style={styles.producerLocation}>
              📍 {getProducerLocation(item.producerId)}
            </Text>
            
            {item.photos && item.photos.length > 0 && item.photos.some((photo: any) => photo.location) && (
              <View style={styles.photoLocations}>
                <Text style={styles.photoLocationTitle}>📸 Localização das fotos:</Text>
                {item.photos.filter((photo: any) => photo.location).map((photo: any, index: number) => (
                  <Text key={index} style={styles.photoLocationText}>
                    Foto {index + 1}: {photo.location.latitude.toFixed(4)}°, {photo.location.longitude.toFixed(4)}°
                  </Text>
                ))}
              </View>
            )}
            
            {item.notes && (
              <Text style={styles.visitNotes} numberOfLines={2}>
                {item.notes}
              </Text>
            )}
            
            {item.rating > 0 && (
              <View style={styles.ratingContainer}>
                <Text style={styles.visitRating}>
                  ⭐ {item.rating.toFixed(1)}/5.0
                </Text>
                <Text style={styles.statusText}>
                  {item.status === 'completed' ? '✅ Concluída' : '⏰ Pendente'}
                </Text>
              </View>
            )}
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Timeline de Visitas</Text>
        <Text style={styles.subtitle}>
          Acompanhe todas as visitas realizadas
        </Text>
      </View>

      {sortedVisits.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyEmoji}>📋</Text>
          <Text style={styles.emptyTitle}>Nenhuma visita registrada</Text>
          <Text style={styles.emptyText}>
            Suas visitas aparecerão aqui em formato de timeline
          </Text>
          <TouchableOpacity 
            style={styles.emptyButton}
            onPress={() => navigation.navigate('VisitForm' as never)}
          >
            <Text style={styles.emptyButtonText}>Registrar Primeira Visita</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View style={styles.timelineContainer}>
          {sortedVisits.map((visit, index) => 
            renderTimelineItem({ item: visit, index })
          )}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    padding: spacing.lg,
    paddingTop: spacing.xl,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  title: {
    fontSize: typography.h1,
    fontWeight: "bold",
    color: colors.text,
    marginBottom: spacing.sm,
  },
  subtitle: {
    fontSize: typography.body2,
    color: colors.textSecondary,
  },
  timelineContainer: {
    paddingVertical: spacing.lg,
  },
  timelineItem: {
    flexDirection: 'row',
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.lg,
  },
  timelineLine: {
    width: 40,
    alignItems: 'center',
    position: 'relative',
  },
  timelineDot: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    zIndex: 2,
  },
  timelineIcon: {
    fontSize: 18,
  },
  timelineConnector: {
    position: 'absolute',
    top: 40,
    bottom: -spacing.lg,
    width: 2,
    backgroundColor: colors.border,
    zIndex: 1,
  },
  timelineContent: {
    flex: 1,
    marginLeft: spacing.md,
  },
  visitCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.medium,
    padding: spacing.md,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  visitHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  visitType: {
    fontSize: typography.body1,
    fontWeight: '600',
    color: colors.text,
  },
  visitDate: {
    fontSize: typography.caption,
    color: colors.textSecondary,
  },
  producerName: {
    fontSize: typography.h3,
    fontWeight: '600',
    color: colors.text,
    marginBottom: spacing.xs,
  },
  producerLocation: {
    fontSize: typography.body2,
    color: colors.textSecondary,
    marginBottom: spacing.sm,
  },
  photoLocations: {
    backgroundColor: colors.primary + "10",
    borderRadius: 8,
    padding: spacing.sm,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: colors.primary + "20",
  },
  photoLocationTitle: {
    fontSize: typography.caption,
    color: colors.primary,
    fontWeight: "600",
    marginBottom: spacing.xs,
  },
  photoLocationText: {
    fontSize: typography.caption,
    color: colors.textSecondary,
    marginBottom: spacing.xs / 2,
  },
  visitNotes: {
    fontSize: typography.body2,
    color: colors.text,
    lineHeight: 20,
    marginBottom: spacing.sm,
  },
  ratingContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: spacing.sm,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  visitRating: {
    fontSize: typography.body2,
    color: colors.primary,
    fontWeight: '600',
  },
  statusText: {
    fontSize: typography.caption,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xxl,
    marginTop: spacing.xxl,
  },
  emptyEmoji: {
    fontSize: 64,
    marginBottom: spacing.lg,
  },
  emptyTitle: {
    fontSize: typography.h2,
    fontWeight: '600',
    color: colors.text,
    marginBottom: spacing.sm,
    textAlign: 'center',
  },
  emptyText: {
    fontSize: typography.body1,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: spacing.lg,
    paddingHorizontal: spacing.lg,
  },
  emptyButton: {
    backgroundColor: colors.primary,
    borderRadius: borderRadius.medium,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    elevation: 2,
  },
  emptyButtonText: {
    color: 'white',
    fontSize: typography.body1,
    fontWeight: '600',
  },
});