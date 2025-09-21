import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAnalyticsConsent } from '../hooks/use-analytics-consent';

interface AnalyticsConsentBannerProps {
  visible?: boolean;
  onDismiss?: () => void;
}

export const AnalyticsConsentBanner: React.FC<AnalyticsConsentBannerProps> = ({
  visible = true,
  onDismiss,
}) => {
  const { consent, requestConsent, isLoading } = useAnalyticsConsent();

  // Se usuário já decidiu ou banner foi dispensado, não mostrar
  if (consent !== null || !visible) {
    return null;
  }

  // Debug visual - adicionar cor de fundo para confirmar que está sendo renderizado
  console.log("🍪 [CONSENT BANNER] Renderizando banner visualmente!");

  const handleAccept = async () => {
    await requestConsent('accept');
    onDismiss?.();
  };

  const handleReject = async () => {
    await requestConsent('reject');
    onDismiss?.();
  };

  return (
    <View style={styles.container}>
      {/* Overlay sutil para destacar o banner */}
      <View style={styles.overlay} />
      
      {/* Banner principal */}
      <View style={styles.banner}>
        {/* Header com ícone e título */}
        <View style={styles.header}>
          <View style={styles.iconContainer}>
            <Ionicons name="analytics-outline" size={20} color="#7A8450" />
          </View>
          
          <View style={styles.textContainer}>
            <Text style={styles.title}>
              🍪 Coleta de Dados para Analytics
            </Text>
            <Text style={styles.description}>
              Coletamos dados anônimos para melhorar sua experiência. 
              Você pode recusar e ainda assim usar o app normalmente.
            </Text>
          </View>
        </View>

        {/* Botões de ação */}
        <View style={styles.buttonContainer}>
          <View style={styles.buttonRow}>
            {/* Botão Recusar */}
            <TouchableOpacity
              onPress={handleReject}
              disabled={isLoading}
              style={[styles.button, styles.rejectButton]}
            >
              <Text style={styles.rejectButtonText}>
                {isLoading ? 'Processando...' : 'Recusar'}
              </Text>
            </TouchableOpacity>

            {/* Botão Aceitar */}
            <TouchableOpacity
              onPress={handleAccept}
              disabled={isLoading}
              style={[styles.button, styles.acceptButton]}
            >
              <Text style={styles.acceptButtonText}>
                {isLoading ? 'Processando...' : 'Aceitar'}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Link para mais informações */}
          <TouchableOpacity style={{ marginTop: 12, paddingVertical: 8, alignItems: 'center' }}>
            <Text style={{ color: '#7A8450', fontSize: 14, fontWeight: '500' }}>
              Saiba mais sobre nossa política de privacidade
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    zIndex: 9999,
    elevation: 9999,
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.2)',
  },
  banner: {
    backgroundColor: '#ffffff',
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
    borderWidth: 1,
    borderColor: '#e5e5e5',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: 16,
    paddingBottom: 12,
  },
  iconContainer: {
    width: 40,
    height: 40,
    backgroundColor: '#f0f4e8',
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
    marginTop: 2,
  },
  textContainer: {
    flex: 1,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1a1a1a',
    marginBottom: 4,
  },
  description: {
    fontSize: 14,
    color: '#666666',
    lineHeight: 20,
  },
  buttonContainer: {
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  buttonRow: {
    flexDirection: 'row',
  },
  button: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  rejectButton: {
    backgroundColor: '#f5f5f5',
    marginRight: 8,
  },
  acceptButton: {
    backgroundColor: '#7A8450',
    marginLeft: 8,
  },
  rejectButtonText: {
    color: '#666666',
    fontWeight: '600',
    fontSize: 16,
  },
  acceptButtonText: {
    color: '#ffffff',
    fontWeight: '600',
    fontSize: 16,
  },
});
