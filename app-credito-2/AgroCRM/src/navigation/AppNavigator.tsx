import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createStackNavigator } from "@react-navigation/stack";
import { NavigationContainer } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import { View, ActivityIndicator, Text, TouchableOpacity } from "react-native";
import { useAuth } from "../hooks/useAuth";
import React, { useEffect, useState } from "react";

// Importação das telas
import LoginScreen from "../screens/auth/LoginScreen";
import RegisterScreen from "../screens/auth/RegisterScreen";
import DashboardScreen from "../screens/dashboard/DashboardScreen";
import ProducerListScreen from "../screens/producers/ProducerListScreen";
import ProducerDetailScreen from "../screens/producers/ProducerDetailScreen";
import ProducerFormScreen from "../screens/producers/ProducerFormScreen";
import VisitListScreen from "../screens/visits/VisitListScreen";
import VisitFormScreen from "../screens/visits/VisitFormScreen";
import VisitDetailScreen from "../screens/visits/VisitDetailScreen";
import CameraScreen from "../screens/visits/CameraScreen";
import ReportSelectionScreen from "../screens/reports/ReportSelectionScreen";
import VisitReportScreen from "../screens/reports/ReportScreen";
import ProfileScreen from "../screens/profile/ProfileScreen";
import AuthTestPanel from "../components/AuthTestPanel";
import { colors } from "../constants/colors";

const Tab = createBottomTabNavigator();
const Stack = createStackNavigator();

function TabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName: keyof typeof Ionicons.glyphMap = "home";

          if (route.name === "Dashboard") {
            iconName = focused ? "home" : "home-outline";
          } else if (route.name === "Produtores") {
            iconName = focused ? "people" : "people-outline";
          } else if (route.name === "Visitas") {
            iconName = focused ? "map" : "map-outline";
          } else if (route.name === "Relatórios") {
            iconName = focused ? "bar-chart" : "bar-chart-outline";
          } else if (route.name === "Perfil") {
            iconName = focused ? "person" : "person-outline";
          } else if (route.name === "Testes") {
            iconName = focused ? "bug" : "bug-outline";
          }

          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: "gray",
        tabBarStyle: {
          backgroundColor: "white",
          borderTopWidth: 1,
          borderTopColor: colors.border,
          paddingBottom: 5,
          paddingTop: 5,
          height: 60,
        },
        headerStyle: {
          backgroundColor: colors.primary,
        },
        headerTintColor: "white",
        headerTitleStyle: {
          fontWeight: "bold",
        },
      })}
    >
      <Tab.Screen 
        name="Dashboard" 
        component={DashboardScreen}
        options={{ title: "Início" }}
      />
      <Tab.Screen 
        name="Produtores" 
        component={ProducerStackNavigator}
        options={{ 
          headerShown: false,
          title: "Produtores"
        }}
      />
      <Tab.Screen 
        name="Visitas" 
        component={VisitStackNavigator}
        options={{ 
          headerShown: false,
          title: "Visitas"
        }}
      />
      <Tab.Screen 
        name="Relatórios" 
        component={ReportStackNavigator}
        options={{ 
          headerShown: false,
          title: "Relatórios"
        }}
      />
      <Tab.Screen 
        name="Perfil" 
        component={ProfileScreen}
      />
      <Tab.Screen 
        name="Testes" 
        component={AuthTestPanel}
        options={{ title: "Testes Auth" }}
      />
    </Tab.Navigator>
  );
}

function ProducerStackNavigator() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: {
          backgroundColor: colors.primary,
        },
        headerTintColor: "white",
        headerTitleStyle: {
          fontWeight: "bold",
        },
      }}
    >
      <Stack.Screen 
        name="ProducerList" 
        component={ProducerListScreen}
        options={{ title: "Produtores" }}
      />
      <Stack.Screen 
        name="ProducerDetail" 
        component={ProducerDetailScreen}
        options={{ title: "Detalhes do Produtor" }}
      />
      <Stack.Screen 
        name="ProducerForm" 
        component={ProducerFormScreen}
        options={{ title: "Cadastrar Produtor" }}
      />
    </Stack.Navigator>
  );
}

function VisitStackNavigator() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: {
          backgroundColor: colors.primary,
        },
        headerTintColor: "white",
        headerTitleStyle: {
          fontWeight: "bold",
        },
      }}
    >
      <Stack.Screen 
        name="VisitList" 
        component={VisitListScreen}
        options={({ navigation }) => ({
          title: "Visitas",
          headerRight: () => (
            <TouchableOpacity 
              onPress={() => navigation.navigate('VisitForm' as never)}
              style={{ marginRight: 15 }}
            >
              <Ionicons name="add" size={28} color="white" />
            </TouchableOpacity>
          ),
        })}
      />
      <Stack.Screen 
        name="VisitForm" 
        component={VisitFormScreen}
        options={{ title: "Nova Visita" }}
      />
      <Stack.Screen 
        name="VisitDetail" 
        component={VisitDetailScreen}
        options={{ title: "Detalhes da Visita" }}
      />
      <Stack.Screen 
        name="Camera" 
        component={CameraScreen}
        options={{ title: "Câmera" }}
      />
    </Stack.Navigator>
  );
}

function ReportStackNavigator() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: {
          backgroundColor: colors.primary,
        },
        headerTintColor: "white",
        headerTitleStyle: {
          fontWeight: "bold",
        },
      }}
    >
      <Stack.Screen 
        name="ReportSelection" 
        component={ReportSelectionScreen}
        options={{ title: "Relatórios" }}
      />
      <Stack.Screen 
        name="VisitReport" 
        component={VisitReportScreen}
        options={{ title: "Relatório de Visitas" }}
      />
    </Stack.Navigator>
  );
}

function AuthStackNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Register" component={RegisterScreen} />
    </Stack.Navigator>
  );
}

export default function AppNavigator() {
  const { isAuthenticated, isLoading, user } = useAuth();

  // Logs detalhados para depuração - executado a cada renderização
  console.log('📱 AppNavigator - Renderização:', {
    isLoading,
    isAuthenticated,
    user: user ? { email: user.email, name: user.name, role: user.role } : null,
    timestamp: new Date().toISOString()
  });

  // MODO DE TESTE: Sempre mostrar TabNavigator para testar funcionalidades
  console.log('🧪 MODO DE TESTE ATIVADO - Pulando autenticação');
  
  return (
    <NavigationContainer>
      <TabNavigator />
    </NavigationContainer>
  );
}