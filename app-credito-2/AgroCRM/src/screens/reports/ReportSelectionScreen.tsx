import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from "react-native";
import { colors, spacing, typography, borderRadius, shadows } from "../../constants/colors";
import { Ionicons } from "@expo/vector-icons";

interface ReportOption {
  id: string;
  title: string;
  description: string;
  icon: keyof typeof Ionicons.glyphMap;
  screen: string;
  color: string;
}

const reportOptions: ReportOption[] = [
  {
    id: 'visits',
    title: 'Relatório de Visitas',
    description: 'Visualize todas as visitas técnicas em formato de timeline',
    icon: 'calendar-outline',
    screen: 'VisitReport',
    color: colors.primary,
  },
  {
    id: 'producers',
    title: 'Relatório de Produtores',
    description: 'Análise de produtores e suas propriedades',
    icon: 'people-outline',
    screen: 'ProducerReport',
    color: colors.success,
  },
  {
    id: 'credits',
    title: 'Relatório de Créditos',
    description: 'Status e análise de créditos agrícolas',
    icon: 'cash-outline',
    screen: 'CreditReport',
    color: colors.warning,
  },
  {
    id: 'performance',
    title: 'Desempenho do Consultor',
    description: 'Métricas e indicadores de performance',
    icon: 'stats-chart-outline',
    screen: 'PerformanceReport',
    color: colors.info,
  },
];

export default function ReportSelectionScreen({ navigation }: any) {
  const [isNavigating, setIsNavigating] = useState(false);

  const handleReportSelection = async (option: ReportOption) => {
    try {
      console.log(`📊 Selecionando relatório: ${option.title}`);
      setIsNavigating(true);
      
      if (!navigation) {
        throw new Error('Navegação não disponível');
      }

      // Navega para a tela específica do relatório
      await navigation.navigate(option.screen);
      
      console.log(`✅ Navegação bem-sucedida para: ${option.screen}`);
      
    } catch (error) {
      console.error(`❌ Erro ao navegar para relatório ${option.title}:`, error);
      
      // Feedback visual para o usuário
      Alert.alert(
        'Erro',
        'Não foi possível abrir o relatório. Tente novamente.',
        [{ text: 'OK' }]
      );
    } finally {
      setIsNavigating(false);
    }
  };

  const renderReportOption = ({ item }: { item: ReportOption }) => (
    <TouchableOpacity
      style={[
        styles.reportCard,
        isNavigating && styles.reportCardDisabled
      ]}
      onPress={() => handleReportSelection(item)}
      disabled={isNavigating}
    >
      <View style={styles.reportIconContainer}>
        <Ionicons 
          name={item.icon} 
          size={32} 
          color={item.color}
        />
      </View>
      <View style={styles.reportContent}>
        <Text style={styles.reportTitle}>{item.title}</Text>
        <Text style={styles.reportDescription}>{item.description}</Text>
      </View>
      <View style={styles.reportArrow}>
        <Ionicons name="chevron-forward" size={24} color={colors.textSecondary} />
      </View>
    </TouchableOpacity>
  );

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Relatórios</Text>
        <Text style={styles.headerSubtitle}>
          Escolha o tipo de relatório que deseja visualizar
        </Text>
      </View>

      <View style={styles.content}>
        {reportOptions.map((option) => (
          <View key={option.id}>
            {renderReportOption({ item: option })}
          </View>
        ))}
      </View>

      {/* Card informativo */}
      <View style={styles.infoCard}>
        <Ionicons name="information-circle-outline" size={24} color={colors.info} />
        <View style={styles.infoContent}>
          <Text style={styles.infoTitle}>Dica</Text>
          <Text style={styles.infoText}>
            Os relatórios são gerados com base nos dados mais recentes do sistema.
            Você pode filtrar e exportar as informações conforme necessário.
          </Text>
        </View>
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
    backgroundColor: colors.primary,
    padding: spacing.lg,
    paddingTop: spacing.xxl,
  },
  headerTitle: {
    fontSize: typography.h2,
    fontWeight: "bold",
    color: "white",
    marginBottom: spacing.xs,
  },
  headerSubtitle: {
    fontSize: typography.body1,
    color: "rgba(255, 255, 255, 0.8)",
  },
  content: {
    padding: spacing.lg,
  },
  reportCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.surface,
    borderRadius: borderRadius.medium,
    padding: spacing.md,
    marginBottom: spacing.md,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
  },
  reportCardDisabled: {
    opacity: 0.6,
    elevation: 0,
  },
  reportIconContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: colors.background,
    justifyContent: "center",
    alignItems: "center",
    marginRight: spacing.md,
  },
  reportContent: {
    flex: 1,
  },
  reportTitle: {
    fontSize: typography.h4,
    fontWeight: "600",
    color: colors.text,
    marginBottom: spacing.xs,
  },
  reportDescription: {
    fontSize: typography.body2,
    color: colors.textSecondary,
    lineHeight: 20,
  },
  reportArrow: {
    marginLeft: spacing.sm,
  },
  infoCard: {
    flexDirection: "row",
    backgroundColor: colors.info + '10',
    borderRadius: borderRadius.medium,
    padding: spacing.md,
    margin: spacing.lg,
    marginTop: spacing.sm,
    borderWidth: 1,
    borderColor: colors.info + '30',
  },
  infoContent: {
    flex: 1,
    marginLeft: spacing.md,
  },
  infoTitle: {
    fontSize: typography.body1,
    fontWeight: "600",
    color: colors.info,
    marginBottom: spacing.xs,
  },
  infoText: {
    fontSize: typography.body2,
    color: colors.textSecondary,
    lineHeight: 20,
  },
});