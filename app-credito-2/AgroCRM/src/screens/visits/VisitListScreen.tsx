import React from "react";
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from "react-native";
import { colors, spacing, typography } from "../../constants/colors";
import { useVisitsOffline } from "../../hooks/useVisitsOffline";
import { useProducersOffline } from "../../hooks/useProducersOffline";

export default function VisitListScreen({ navigation }: any) {
  const { visits, loading, error } = useVisitsOffline();
  const { producers, error: producersError } = useProducersOffline();

  const getProducerName = (producerId: string) => {
    try {
      if (!producers || !Array.isArray(producers)) {
        console.warn('Produtores não carregados ou inválidos');
        return "Produtor desconhecido";
      }
      const producer = producers.find(p => p && p._id === producerId);
      return producer?.name || "Produtor desconhecido";
    } catch (error) {
      console.error('Erro ao buscar nome do produtor:', error);
      return "Produtor desconhecido";
    }
  };

  const renderVisit = ({ item }: { item: any }) => {
    try {
      if (!item || !item._id) {
        console.warn('Item de visita inválido:', item);
        return null;
      }

      return (
        <TouchableOpacity 
          style={styles.visitCard}
          onPress={() => {
            try {
              navigation.navigate('VisitDetail', { visitId: item._id });
            } catch (navError) {
              console.error('Erro ao navegar para detalhes:', navError);
            }
          }}
        >
          <View style={styles.visitHeader}>
            <Text style={styles.visitType}>{item.type || 'Tipo não especificado'}</Text>
            <Text style={styles.visitDate}>
              {item.date ? new Date(item.date).toLocaleDateString('pt-BR') : 'Data inválida'}
            </Text>
          </View>
          <Text style={styles.producerName}>
            {getProducerName(item.producerId)}
          </Text>
          <Text style={styles.visitNotes} numberOfLines={2}>
            {item.notes || 'Sem observações'}
          </Text>
          {item.rating > 0 && (
            <Text style={styles.visitRating}>
              ⭐ {item.rating.toFixed(1)}/5.0
            </Text>
          )}
        </TouchableOpacity>
      );
    } catch (renderError) {
      console.error('Erro ao renderizar visita:', renderError, item);
      return null;
    }
  };

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyText}>Nenhuma visita registrada</Text>
      <Text style={styles.emptySubtext}>
        Toque no botão + para adicionar sua primeira visita
      </Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Visitas</Text>
      <Text style={styles.subtitle}>
        Gerencie suas visitas técnicas aos produtores
      </Text>
      
      {/* Mensagem de erro se houver */}
      {error && (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>Erro ao carregar visitas: {error}</Text>
        </View>
      )}
      
      {/* Indicador de loading */}
      {loading && visits.length === 0 && (
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Carregando visitas...</Text>
        </View>
      )}
      
      {/* Lista de visitas */}
      {!loading && (
        <FlatList
          data={visits}
          renderItem={renderVisit}
          keyExtractor={(item) => item?._id || Math.random().toString()}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={renderEmpty}
          showsVerticalScrollIndicator={false}
        />
      )}
      
      {/* Botão Flutuante para Adicionar Nova Visita */}
      <TouchableOpacity 
        style={styles.fab}
        onPress={() => {
          try {
            navigation.navigate('VisitForm' as never);
          } catch (navError) {
            console.error('Erro ao navegar para formulário:', navError);
          }
        }}
      >
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    padding: spacing.lg,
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
    marginBottom: spacing.lg,
  },
  listContent: {
    paddingBottom: spacing.xl,
  },
  visitCard: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: spacing.md,
    marginBottom: spacing.md,
    elevation: 2,
  },
  visitHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: spacing.sm,
  },
  visitType: {
    fontSize: typography.body1,
    fontWeight: "600",
    color: colors.text,
    textTransform: "capitalize",
  },
  visitDate: {
    fontSize: typography.caption,
    color: colors.textSecondary,
  },
  producerName: {
    fontSize: typography.body2,
    fontWeight: "500",
    color: colors.text,
    marginBottom: spacing.xs,
  },
  visitNotes: {
    fontSize: typography.body2,
    color: colors.textSecondary,
    marginBottom: spacing.sm,
  },
  visitRating: {
    fontSize: typography.body2,
    color: colors.primary,
    fontWeight: "600",
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: spacing.xxl,
  },
  emptyText: {
    fontSize: typography.h3,
    color: colors.textSecondary,
    marginBottom: spacing.sm,
    textAlign: "center",
  },
  emptySubtext: {
    fontSize: typography.body2,
    color: colors.textSecondary,
    textAlign: "center",
    paddingHorizontal: spacing.lg,
  },
  fab: {
    position: 'absolute',
    right: spacing.lg,
    bottom: spacing.lg,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  fabText: {
    fontSize: 24,
    color: 'white',
    fontWeight: 'bold',
  },
  errorContainer: {
    backgroundColor: colors.error + '20',
    padding: spacing.md,
    borderRadius: 8,
    marginBottom: spacing.md,
  },
  errorText: {
    color: colors.error,
    fontSize: typography.body2,
    textAlign: 'center',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: spacing.xxl,
  },
  loadingText: {
    fontSize: typography.body2,
    color: colors.textSecondary,
  },
});