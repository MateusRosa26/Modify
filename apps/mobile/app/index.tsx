import React from 'react';
import { View, Text, StyleSheet, SafeAreaView } from 'react-native';

export default function HomeScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>👗 Modify</Text>
        <Text style={styles.subtitle}>
          Aplicativo para conectar designers de moda a clientes
        </Text>
        <View style={styles.statusContainer}>
          <Text style={styles.statusItem}>✅ Setup completo</Text>
          <Text style={styles.statusItem}>✅ Mobile App funcionando</Text>
          <Text style={styles.statusItem}>🚀 Pronto para desenvolvimento</Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  title: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 16,
  },
  subtitle: {
    fontSize: 18,
    color: '#6b7280',
    textAlign: 'center',
    marginBottom: 32,
    lineHeight: 24,
  },
  statusContainer: {
    gap: 8,
  },
  statusItem: {
    fontSize: 14,
    color: '#6b7280',
    textAlign: 'center',
  },
}); 