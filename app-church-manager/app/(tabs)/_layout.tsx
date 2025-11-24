import { InfiniteMenu } from '@/components/ui/InfiniteMenu';
import { Stack } from 'expo-router';
import React from 'react';
import { View } from 'react-native';

export default function TabLayout() {
  return (
    <View className="flex-1 bg-background">
      <Stack
        screenOptions={{
          headerShown: false,
          animation: 'fade',
        }}
      >
        <Stack.Screen name="index" />
        <Stack.Screen name="members" />
        <Stack.Screen name="calendar" />
        <Stack.Screen name="visitors" />
        <Stack.Screen name="settings" />
      </Stack>
      <InfiniteMenu />
    </View>
  );
}
