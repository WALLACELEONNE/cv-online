import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { colors, spacing, typography, borderRadius, shadows } from "../constants/colors";

const { width: screenWidth } = Dimensions.get("window");

interface MenuItem {
  id: string;
  title: string;
  icon: keyof typeof Ionicons.glyphMap;
  screen: string;
  color: string;
}

interface HorizontalMenuProps {
  items?: MenuItem[];
}

const defaultMenuItems: MenuItem[] = [
  {
    id: "1",
    title: "Serviço",
    icon: "construct",
    screen: "ProducerList",
    color: "#10B981", // Verde principal
  },
  {
    id: "2", 
    title: "Parceiro",
    icon: "people",
    screen: "ProducerList",
    color: "#10B981",
  },
  {
    id: "3",
    title: "Maquinário",
    icon: "cog",
    screen: "VisitList",
    color: "#10B981",
  },
  {
    id: "4",
    title: "Dashboard",
    icon: "grid",
    screen: "Dashboard",
    color: "#10B981",
  },
  {
    id: "5",
    title: "Visitas",
    icon: "map",
    screen: "VisitList",
    color: "#10B981",
  },
  {
    id: "6",
    title: "Relatórios",
    icon: "bar-chart",
    screen: "ReportSelection",
    color: "#10B981",
  },
  {
    id: "7",
    title: "Perfil",
    icon: "person",
    screen: "Profile",
    color: "#10B981",
  },
  {
    id: "8",
    title: "Configurações",
    icon: "settings",
    screen: "Profile",
    color: "#10B981",
  },
];

export default function HorizontalMenu({ items = defaultMenuItems }: HorizontalMenuProps) {
  const navigation = useNavigation();

  const handleMenuPress = (screen: string) => {
    try {
      console.log(`🎯 Navegando para: ${screen}`);
      navigation.navigate(screen as never);
    } catch (error) {
      console.error(`❌ Erro ao navegar para ${screen}:`, error);
    }
  };

  const renderMenuItem = (item: MenuItem, index: number) => (
    <TouchableOpacity
      key={`${item.id}-${index}`}
      style={styles.menuItem}
      onPress={() => handleMenuPress(item.screen)}
      activeOpacity={0.8}
    >
      <View style={[styles.menuCard, { backgroundColor: item.color }]}>
        <Ionicons name={item.icon} size={32} color="white" />
      </View>
      <Text style={styles.menuTitle}>{item.title}</Text>
    </TouchableOpacity>
  );

  // Criar array duplicado para efeito infinito
  const duplicatedItems = [...items, ...items, ...items];

  return (
    <View style={styles.container}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        pagingEnabled={false}
        scrollEventThrottle={16}
        decelerationRate="fast"
        contentContainerStyle={styles.scrollContent}
      >
        {duplicatedItems.map((item, index) => renderMenuItem(item, index))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.background,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.sm,
  },
  scrollContent: {
    paddingHorizontal: spacing.sm,
    alignItems: "center",
  },
  menuItem: {
    alignItems: "center",
    marginRight: spacing.md,
    width: 80,
  },
  menuCard: {
    width: 70,
    height: 70,
    borderRadius: borderRadius.large,
    justifyContent: "center",
    alignItems: "center",
    elevation: 4,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    transform: [{ scale: 1 }],
  },
  menuTitle: {
    marginTop: spacing.sm,
    fontSize: typography.caption,
    fontWeight: "600",
    color: colors.text,
    textAlign: "center",
  },
});