import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import { AnalyticsConsentBanner } from '../AnalyticsConsentBanner';
import { useAnalyticsConsent } from '../../hooks/use-analytics-consent';

// Mock do hook useAnalyticsConsent
jest.mock('../../hooks/use-analytics-consent', () => ({
  useAnalyticsConsent: jest.fn(),
}));

// Mock do Ionicons
jest.mock('@expo/vector-icons', () => ({
  Ionicons: 'Ionicons',
}));

const mockUseAnalyticsConsent = useAnalyticsConsent as jest.MockedFunction<typeof useAnalyticsConsent>;

describe('AnalyticsConsentBanner', () => {
  const mockRequestConsent = jest.fn();
  const mockOnDismiss = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    
    // Mock padrão do hook
    mockUseAnalyticsConsent.mockReturnValue({
      consent: null, // Usuário ainda não decidiu
      sessionId: null,
      isLoading: false,
      error: null,
      requestConsent: mockRequestConsent,
      trackEvent: jest.fn(),
      clearConsent: jest.fn(),
      retryPendingEvents: jest.fn(),
    });
  });

  it('deve renderizar o banner quando consentimento é null', () => {
    const { getByText } = render(
      <AnalyticsConsentBanner visible={true} onDismiss={mockOnDismiss} />
    );

    expect(getByText('🍪 Coleta de Dados para Analytics')).toBeTruthy();
    expect(getByText('Aceitar')).toBeTruthy();
    expect(getByText('Recusar')).toBeTruthy();
  });

  it('não deve renderizar quando consentimento já foi dado', () => {
    mockUseAnalyticsConsent.mockReturnValue({
      consent: true, // Usuário já aceitou
      sessionId: 'session-123',
      isLoading: false,
      error: null,
      requestConsent: mockRequestConsent,
      trackEvent: jest.fn(),
      clearConsent: jest.fn(),
      retryPendingEvents: jest.fn(),
    });

    const { queryByText } = render(
      <AnalyticsConsentBanner visible={true} onDismiss={mockOnDismiss} />
    );

    expect(queryByText('🍪 Coleta de Dados para Analytics')).toBeNull();
  });

  it('não deve renderizar quando visible é false', () => {
    const { queryByText } = render(
      <AnalyticsConsentBanner visible={false} onDismiss={mockOnDismiss} />
    );

    expect(queryByText('🍪 Coleta de Dados para Analytics')).toBeNull();
  });

  it('deve chamar requestConsent com "accept" quando botão Aceitar é pressionado', async () => {
    const { getByText } = render(
      <AnalyticsConsentBanner visible={true} onDismiss={mockOnDismiss} />
    );

    const acceptButton = getByText('Aceitar');
    fireEvent.press(acceptButton);

    await waitFor(() => {
      expect(mockRequestConsent).toHaveBeenCalledWith('accept');
    });
  });

  it('deve chamar requestConsent com "reject" quando botão Recusar é pressionado', async () => {
    const { getByText } = render(
      <AnalyticsConsentBanner visible={true} onDismiss={mockOnDismiss} />
    );

    const rejectButton = getByText('Recusar');
    fireEvent.press(rejectButton);

    await waitFor(() => {
      expect(mockRequestConsent).toHaveBeenCalledWith('reject');
    });
  });

  it('deve chamar onDismiss após aceitar consentimento', async () => {
    mockRequestConsent.mockResolvedValue(undefined);

    const { getByText } = render(
      <AnalyticsConsentBanner visible={true} onDismiss={mockOnDismiss} />
    );

    const acceptButton = getByText('Aceitar');
    fireEvent.press(acceptButton);

    await waitFor(() => {
      expect(mockOnDismiss).toHaveBeenCalled();
    });
  });

  it('deve chamar onDismiss após recusar consentimento', async () => {
    mockRequestConsent.mockResolvedValue(undefined);

    const { getByText } = render(
      <AnalyticsConsentBanner visible={true} onDismiss={mockOnDismiss} />
    );

    const rejectButton = getByText('Recusar');
    fireEvent.press(rejectButton);

    await waitFor(() => {
      expect(mockOnDismiss).toHaveBeenCalled();
    });
  });

  it('deve mostrar "Processando..." quando isLoading é true', () => {
    mockUseAnalyticsConsent.mockReturnValue({
      consent: null,
      sessionId: null,
      isLoading: true,
      error: null,
      requestConsent: mockRequestConsent,
      trackEvent: jest.fn(),
      clearConsent: jest.fn(),
      retryPendingEvents: jest.fn(),
    });

    const { getByText } = render(
      <AnalyticsConsentBanner visible={true} onDismiss={mockOnDismiss} />
    );

    expect(getByText('Processando...')).toBeTruthy();
    expect(getByText('Aceitar')).toBeNull();
    expect(getByText('Recusar')).toBeNull();
  });

  it('deve desabilitar botões quando isLoading é true', () => {
    mockUseAnalyticsConsent.mockReturnValue({
      consent: null,
      sessionId: null,
      isLoading: true,
      error: null,
      requestConsent: mockRequestConsent,
      trackEvent: jest.fn(),
      clearConsent: jest.fn(),
      retryPendingEvents: jest.fn(),
    });

    const { getByText } = render(
      <AnalyticsConsentBanner visible={true} onDismiss={mockOnDismiss} />
    );

    const buttons = getByText('Processando...').parent;
    expect(buttons?.props.disabled).toBe(true);
  });

  it('deve renderizar link para política de privacidade', () => {
    const { getByText } = render(
      <AnalyticsConsentBanner visible={true} onDismiss={mockOnDismiss} />
    );

    expect(getByText('Saiba mais sobre nossa política de privacidade')).toBeTruthy();
  });
});
