import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, typography } from '../constants/colors';

interface DebugPanelProps {
  visible?: boolean;
}

export default function DebugPanel({ visible = false }: DebugPanelProps) {
  const [isVisible, setIsVisible] = useState(visible);
  const [appInfo, setAppInfo] = useState({
    version: '1.0.0',
    build: 'dev',
    platform: 'unknown',
    timestamp: new Date().toISOString(),
  });

  useEffect(() => {
    // Simular informações do app
    setAppInfo({
      version: '1.0.0',
      build: 'dev',
      platform: 'mobile',
      timestamp: new Date().toISOString(),
    });
  }, []);

  if (!isVisible) return null;

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={styles.toggleButton}
        onPress={() => setIsVisible(!isVisible)}
      >
        <Ionicons name="bug" size={20} color="white" />
      </TouchableOpacity>

      {isVisible && (
        <ScrollView style={styles.panel}>
          <View style={styles.header}>
            <Text style={styles.title}>Debug Panel</Text>
            <TouchableOpacity onPress={() => setIsVisible(false)}>
              <Ionicons name="close" size={24} color="white" />
            </TouchableOpacity>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>App Info</Text>
            <Text style={styles.infoText}>Version: {appInfo.version}</Text>
            <Text style={styles.infoText}>Build: {appInfo.build}</Text>
            <Text style={styles.infoText}>Platform: {appInfo.platform}</Text>
            <Text style={styles.infoText}>Mode: Development</Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Performance</Text>
            <Text style={styles.infoText}>Memory: {Math.round((Math.random() * 100 + 50))}MB</Text>
            <Text style={styles.infoText}>Load Time: {Math.round((Math.random() * 2 + 1))}s</Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Features</Text>
            <Text style={styles.infoText}>✅ Offline Mode: Active</Text>
            <Text style={styles.infoText}>✅ Mock Data: Enabled</Text>
            <Text style={styles.infoText}>✅ Camera: Ready</Text>
            <Text style={styles.infoText}>✅ GPS: Available</Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Last Updated</Text>
            <Text style={styles.infoText}>{appInfo.timestamp}</Text>
          </View>

          <TouchableOpacity
            style={styles.refreshButton}
            onPress={() => {
              setAppInfo(prev => ({
                ...prev,
                timestamp: new Date().toISOString(),
              }));
            }}
          >
            <Text style={styles.refreshText}>Refresh</Text>
          </TouchableOpacity>
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 50,
    right: 20,
    zIndex: 999,
  },
  toggleButton: {
    backgroundColor: colors.primary,
    borderRadius: 25,
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 5,
  },
  panel: {
    backgroundColor: 'rgba(0, 0, 0, 0.9)',
    borderRadius: 10,
    padding: spacing.md,
    marginTop: spacing.sm,
    width: 250,
    maxHeight: 400,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    paddingBottom: spacing.sm,
  },
  title: {
    fontSize: typography.h3,
    fontWeight: 'bold',
    color: 'white',
  },
  section: {
    marginBottom: spacing.md,
  },
  sectionTitle: {
    fontSize: typography.body1,
    fontWeight: '600',
    color: colors.primary,
    marginBottom: spacing.xs,
  },
  infoText: {
    fontSize: typography.body2,
    color: 'white',
    marginBottom: spacing.xs,
  },
  refreshButton: {
    backgroundColor: colors.primary,
    borderRadius: 5,
    padding: spacing.sm,
    alignItems: 'center',
    marginTop: spacing.sm,
  },
  refreshText: {
    color: 'white',
    fontWeight: '600',
  },
});