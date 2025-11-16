import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from "react-native";
import { useNavigation, useRoute } from "@react-navigation/native";
import { colors, spacing, typography } from "../../constants/colors";
import { useProducersOffline } from "../../hooks/useProducersOffline";
import { useVisitsOffline } from "../../hooks/useVisitsOffline";
import { useCreditAnalysesOffline } from "../../hooks/useCreditAnalysesOffline";

export default function ProducerDetailScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const { producerId } = route.params as { producerId: string };

  const { getProducerById } = useProducersOffline();
  const { getVisitsByProducer } = useVisitsOffline();
  const { getAnalysisByProducer, createAnalysis } = useCreditAnalysesOffline();
  
  const [loading, setLoading] = useState(false);
  
  const producer = getProducerById(producerId);
  const visits = getVisitsByProducer(producerId);
  const creditAnalysis = getAnalysisByProducer(producerId);
  const properties = producer?.properties || [];

  const handleCreditAnalysis = async () => {
    setLoading(true);
    try {
      await createAnalysis(producerId);
      Alert.alert("Sucesso", "Análise de crédito realizada com sucesso!");
    } catch (error) {
      Alert.alert("Erro", "Erro ao realizar análise de crédito");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const getRiskColor = (riskLevel: string) => {
    switch (riskLevel) {
      case "low": return colors.success;
      case "medium": return colors.warning;
      case "high": return colors.error;
      default: return colors.textSecondary;
    }
  };

  const getRiskLabel = (riskLevel: string) => {
    switch (riskLevel) {
      case "low": return "Baixo Risco";
      case "medium": return "Risco Médio";
      case "high": return "Alto Risco";
      default: return "N/A";
    }
  };

  const getCreditStatusLabel = (status: string) => {
    switch (status) {
      case "approved": return "Aprovado";
      case "pending": return "Pendente";
      case "denied": return "Negado";
      default: return "N/A";
    }
  };

  const getCreditStatusColor = (status: string) => {
    switch (status) {
      case "approved": return colors.success;
      case "pending": return colors.warning;
      case "denied": return colors.error;
      default: return colors.textSecondary;
    }
  };

  if (!producer) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>Carregando informações...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
      {/* Informações do Produtor */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Informações do Produtor</Text>
        
        <View style={styles.infoCard}>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Nome:</Text>
            <Text style={styles.infoValue}>{producer.name}</Text>
          </View>
          
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>CPF/CNPJ:</Text>
            <Text style={styles.infoValue}>{producer.cpfCnpj}</Text>
          </View>
          
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Telefone:</Text>
            <Text style={styles.infoValue}>{producer.phone}</Text>
          </View>
          
          {producer.email && (
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Email:</Text>
              <Text style={styles.infoValue}>{producer.email}</Text>
            </View>
          )}
          
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Status do Crédito:</Text>
            <Text style={[styles.infoValue, { color: getCreditStatusColor(producer.creditStatus) }]}>
              {getCreditStatusLabel(producer.creditStatus)}
            </Text>
          </View>
          
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Score de Crédito:</Text>
            <Text style={[styles.infoValue, { 
              color: producer.creditScore >= 70 ? colors.success : 
                     producer.creditScore >= 40 ? colors.warning : colors.error 
            }]}>
              {producer.creditScore}/100
            </Text>
          </View>
        </View>
      </View>

      {/* Endereço */}
      {producer.address && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Endereço</Text>
          
          <View style={styles.infoCard}>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Rua:</Text>
              <Text style={styles.infoValue}>{producer.address.street || "N/A"}</Text>
            </View>
            
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Cidade:</Text>
              <Text style={styles.infoValue}>{producer.address.city || "N/A"}</Text>
            </View>
            
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Estado:</Text>
              <Text style={styles.infoValue}>{producer.address.state || "N/A"}</Text>
            </View>
            
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>CEP:</Text>
              <Text style={styles.infoValue}>{producer.address.zipCode || "N/A"}</Text>
            </View>
            
            {producer.address.complement && (
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Complemento:</Text>
                <Text style={styles.infoValue}>{producer.address.complement}</Text>
              </View>
            )}
          </View>
        </View>
      )}

      {/* Propriedades */}
      {properties && properties.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Propriedades ({properties.length})</Text>
          
          {properties.map((property) => (
            <View key={property._id} style={styles.propertyCard}>
              <View style={styles.propertyHeader}>
                <Text style={styles.propertyName}>{property.name}</Text>
                <Text style={styles.propertyType}>{property.type}</Text>
              </View>
              
              <View style={styles.propertyInfo}>
                <Text style={styles.propertyText}>
                  Área Total: {property.totalArea} hectares
                </Text>
                <Text style={styles.propertyText}>
                  Área Cultivada: {property.cultivatedArea} hectares
                </Text>
                {property.cultures && property.cultures.length > 0 && (
                  <Text style={styles.propertyText}>
                    Culturas: {property.cultures.join(", ")}
                  </Text>
                )}
              </View>
            </View>
          ))}
        </View>
      )}

      {/* Análise de Crédito */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Análise de Crédito</Text>
        
        {creditAnalysis ? (
          <View style={styles.creditCard}>
            <View style={styles.creditHeader}>
              <Text style={styles.creditScore}>{creditAnalysis.score}/100</Text>
              <View style={[styles.riskBadge, { backgroundColor: getRiskColor(creditAnalysis.riskLevel) + "20" }]}>
                <Text style={[styles.riskText, { color: getRiskColor(creditAnalysis.riskLevel) }]}>
                  {getRiskLabel(creditAnalysis.riskLevel)}
                </Text>
              </View>
            </View>
            
            <View style={styles.creditInfo}>
              <Text style={styles.creditLabel}>Limite Recomendado:</Text>
              <Text style={styles.creditValue}>
                R$ {creditAnalysis.recommendedLimit.toLocaleString('pt-BR')}
              </Text>
            </View>
            
            <View style={styles.factorsContainer}>
              <Text style={styles.factorsTitle}>Fatores de Análise:</Text>
              {creditAnalysis.factors.map((factor, index) => (
                <View key={index} style={styles.factorRow}>
                  <View style={styles.factorInfo}>
                    <Text style={styles.factorName}>{factor.name}</Text>
                    <Text style={styles.factorDescription}>{factor.description}</Text>
                  </View>
                  <Text style={styles.factorScore}>{factor.score.toFixed(0)}/100</Text>
                </View>
              ))}
            </View>
            
            <View style={styles.historyContainer}>
              <Text style={styles.historyTitle}>Histórico</Text>
              <Text style={styles.historyText}>
                Total de Visitas: {creditAnalysis.history.totalVisits}
              </Text>
              <Text style={styles.historyText}>
                Avaliação Média: {creditAnalysis.history.averageRating.toFixed(1)}/5.0
              </Text>
              <Text style={styles.historyText}>
                Frequência de Visitas: {creditAnalysis.history.visitFrequency.toFixed(1)} visitas/mês
              </Text>
              <Text style={styles.historyText}>
                Última Visita: {new Date(creditAnalysis.history.lastVisitDate).toLocaleDateString('pt-BR')}
              </Text>
            </View>
          </View>
        ) : (
          <View style={styles.noAnalysisContainer}>
            <Text style={styles.noAnalysisText}>
              Nenhuma análise de crédito realizada
            </Text>
            <TouchableOpacity
              style={[styles.analysisButton, loading && styles.buttonDisabled]}
              onPress={handleCreditAnalysis}
              disabled={loading}
            >
              <Text style={styles.analysisButtonText}>
                {loading ? "Analisando..." : "Realizar Análise de Crédito"}
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      {/* Visitas Recentes */}
      {visits && visits.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Visitas Recentes ({visits.length})</Text>
          
          {visits.slice(0, 3).map((visit) => (
            <View key={visit._id} style={styles.visitCard}>
              <View style={styles.visitHeader}>
                <Text style={styles.visitType}>{visit.type}</Text>
                <Text style={styles.visitDate}>
                  {new Date(visit.date).toLocaleDateString('pt-BR')}
                </Text>
              </View>
              
              <Text style={styles.visitObservations} numberOfLines={2}>
                {visit.notes}
              </Text>
              
              {visit.gpsLatitude && visit.gpsLongitude && (
                <View style={styles.visitFooter}>
                  <Text style={styles.visitLocation}>
                    📍 {visit.gpsLatitude.toFixed(4)}, {visit.gpsLongitude.toFixed(4)}
                  </Text>
                </View>
              )}
            </View>
          ))}
          
          {visits.length > 3 && (
            <TouchableOpacity
              style={styles.viewAllButton}
              onPress={() => (navigation.navigate as any)("VisitList", { producerId })}
            >
              <Text style={styles.viewAllButtonText}>Ver Todas as Visitas</Text>
            </TouchableOpacity>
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
  scrollContent: {
    padding: spacing.lg,
    paddingBottom: spacing.xl,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: colors.background,
  },
  loadingText: {
    fontSize: typography.body1,
    color: colors.textSecondary,
    marginTop: spacing.md,
  },
  section: {
    marginBottom: spacing.xl,
  },
  sectionTitle: {
    fontSize: typography.h3,
    fontWeight: "600",
    color: colors.text,
    marginBottom: spacing.md,
  },
  infoCard: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: spacing.md,
    elevation: 2,
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  infoRowLast: {
    borderBottomWidth: 0,
  },
  infoLabel: {
    fontSize: typography.body2,
    color: colors.textSecondary,
    fontWeight: "500",
  },
  infoValue: {
    fontSize: typography.body1,
    color: colors.text,
    fontWeight: "500",
  },
  propertyCard: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: spacing.md,
    marginBottom: spacing.md,
    elevation: 2,
  },
  propertyHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: spacing.sm,
  },
  propertyName: {
    fontSize: typography.h3,
    fontWeight: "600",
    color: colors.text,
  },
  propertyType: {
    fontSize: typography.body2,
    color: colors.textSecondary,
    backgroundColor: colors.primary + "20",
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: 8,
  },
  propertyInfo: {
    marginTop: spacing.sm,
  },
  propertyText: {
    fontSize: typography.body2,
    color: colors.textSecondary,
    marginBottom: 2,
  },
  creditCard: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: spacing.md,
    elevation: 2,
  },
  creditHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: spacing.md,
  },
  creditScore: {
    fontSize: 32,
    fontWeight: "bold",
    color: colors.primary,
  },
  riskBadge: {
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: 20,
  },
  riskText: {
    fontSize: typography.body2,
    fontWeight: "600",
  },
  creditInfo: {
    marginBottom: spacing.md,
  },
  creditLabel: {
    fontSize: typography.body2,
    color: colors.textSecondary,
    marginBottom: 2,
  },
  creditValue: {
    fontSize: typography.h3,
    fontWeight: "600",
    color: colors.text,
  },
  factorsContainer: {
    marginTop: spacing.md,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  factorsTitle: {
    fontSize: typography.h3,
    fontWeight: "600",
    color: colors.text,
    marginBottom: spacing.sm,
  },
  factorRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  factorInfo: {
    flex: 1,
    marginRight: spacing.sm,
  },
  factorName: {
    fontSize: typography.body1,
    fontWeight: "500",
    color: colors.text,
  },
  factorDescription: {
    fontSize: typography.caption,
    color: colors.textSecondary,
    marginTop: 2,
  },
  factorScore: {
    fontSize: typography.body1,
    fontWeight: "600",
    color: colors.primary,
  },
  historyContainer: {
    marginTop: spacing.md,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  historyTitle: {
    fontSize: typography.h3,
    fontWeight: "600",
    color: colors.text,
    marginBottom: spacing.sm,
  },
  historyText: {
    fontSize: typography.body2,
    color: colors.textSecondary,
    marginBottom: 2,
  },
  noAnalysisContainer: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: spacing.md,
    alignItems: "center",
    elevation: 2,
  },
  noAnalysisText: {
    fontSize: typography.body1,
    color: colors.textSecondary,
    textAlign: "center",
    marginBottom: spacing.md,
  },
  analysisButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: 8,
  },
  buttonDisabled: {
    backgroundColor: colors.textSecondary,
  },
  analysisButtonText: {
    color: colors.surface,
    fontSize: typography.body1,
    fontWeight: "600",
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
  },
  visitDate: {
    fontSize: typography.body2,
    color: colors.textSecondary,
  },
  visitObservations: {
    fontSize: typography.body2,
    color: colors.textSecondary,
    marginBottom: spacing.sm,
  },
  visitFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  visitLocation: {
    fontSize: typography.caption,
    color: colors.textSecondary,
  },
  viewAllButton: {
    backgroundColor: colors.primary + "20",
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 8,
    alignItems: "center",
    marginTop: spacing.sm,
  },
  viewAllButtonText: {
    color: colors.primary,
    fontSize: typography.body2,
    fontWeight: "600",
  },
});