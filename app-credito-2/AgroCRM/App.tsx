import React from "react";
import { StatusBar } from "react-native";
import AppNavigator from "./src/navigation/AppNavigator";
import { LogBox } from "react-native";
import AppInitializer from "./src/components/AppInitializer";
import "react-native-gesture-handler";

// Configurações de desenvolvimento para Expo Go
// Ignorar warnings específicos em desenvolvimento
LogBox.ignoreLogs([
  'Non-serializable values were found in the navigation state',
  'Warning: ComponentWillMount has been renamed',
  'Warning: ComponentWillReceiveProps has been renamed',
  'Require cycle:',
  'Remote debugger',
]);

// Ativar logs detalhados
console.log('🌱 AgroCRM - Modo Desenvolvimento Ativado');

export default function App() {
  return (
    <AppInitializer>
      <StatusBar barStyle="light-content" backgroundColor="#2E7D32" />
      <AppNavigator />
    </AppInitializer>
  );
}