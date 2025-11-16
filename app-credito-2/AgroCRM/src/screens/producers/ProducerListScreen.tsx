import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { colors, spacing, typography, borderRadius, shadows } from "../../constants/colors";
import { Ionicons } from "@expo/vector-icons";
import { useProducersOffline } from "../../hooks/useProducersOffline";

export default function ProducerListScreen() {
  const navigation = useNavigation();
  const [search, setSearch] = useState("");
  
  const { producers, isLoading } = useProducersOffline();
  
  // Filter producers based on search
  const filteredProducers = producers.filter(producer => 
    producer.name.toLowerCase().includes(search.toLowerCase()) ||
    producer.cpfCnpj.includes(search)
  );

  const renderProducer = ({ item }: { item: any }) => (
    <TouchableOpacity
      style={styles.producerCard}
      onPress={() => (navigation.navigate as any)("ProducerDetail", { producerId: item._id })}
    >
      <View style={styles.producerInfo}>
        <Text style={styles.producerName}>{item.name}</Text>
        <Text style={styles.producerCnpj}>{item.cpfCnpj}</Text>
        <Text style={styles.producerCity}>{item.address.city}, {item.address.state}</Text>
      </View>
      <View style={[
        styles.statusBadge,
        { backgroundColor: getStatusColor(item.creditStatus) }
      ]}>
        <Text style={styles.statusText}>
          {getStatusLabel(item.creditStatus)}
        </Text>
      </View>
    </TouchableOpacity>
  );

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <Ionicons name="people-outline" size={64} color={colors.textSecondary} />
      <Text style={styles.emptyText}>Nenhum produtor cadastrado</Text>
      <Text style={styles.emptySubtext}>
        Toque no botão + para adicionar seu primeiro produtor
      </Text>
    </View>
  );

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>Carregando produtores...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Barra de pesquisa */}
      <View style={styles.searchContainer}>
        <Ionicons name="search" size={20} color={colors.textSecondary} style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Pesquisar produtor..."
          value={search}
          onChangeText={setSearch}
        />
        {search.length > 0 && (
          <TouchableOpacity onPress={() => setSearch("")}>
            <Ionicons name="close-circle" size={20} color={colors.textSecondary} />
          </TouchableOpacity>
        )}
      </View>

      {/* Lista de produtores */}
      <FlatList
        data={filteredProducers}
        renderItem={renderProducer}
        keyExtractor={(item) => item._id}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={renderEmpty}
        showsVerticalScrollIndicator={false}
      />

      {/* Botão flutuante para adicionar */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate("ProducerForm" as never)}
      >
        <Ionicons name="add" size={24} color="white" />
      </TouchableOpacity>
    </View>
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
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.surface,
    margin: spacing.lg,
    paddingHorizontal: spacing.md,
    borderRadius: borderRadius.medium,
    borderWidth: 1,
    borderColor: colors.border,
    elevation: 2,
  },
  searchIcon: {
    marginRight: spacing.sm,
  },
  searchInput: {
    flex: 1,
    paddingVertical: spacing.md,
    fontSize: typography.body1,
    color: colors.text,
  },
  listContent: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xl,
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
    marginBottom: spacing.xs,
  },
  producerCity: {
    fontSize: typography.caption,
    color: colors.textSecondary,
  },
  statusBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.small,
    marginLeft: spacing.sm,
  },
  statusText: {
    fontSize: typography.caption,
    fontWeight: "600",
    color: "white",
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
    marginTop: spacing.md,
    textAlign: "center",
  },
  emptySubtext: {
    fontSize: typography.body2,
    color: colors.textSecondary,
    textAlign: "center",
    marginTop: spacing.sm,
    paddingHorizontal: spacing.lg,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    fontSize: typography.body1,
    color: colors.textSecondary,
    marginTop: spacing.md,
  },
  fab: {
    position: "absolute",
    right: spacing.lg,
    bottom: spacing.lg,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.primary,
    justifyContent: "center",
    alignItems: "center",
    elevation: 8,
  },
});