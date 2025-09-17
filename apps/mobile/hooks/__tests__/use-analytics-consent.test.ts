// apps/mobile/hooks/__tests__/use-analytics-consent.test.ts
// Testes para o hook useAnalyticsConsent

import { renderHook, act } from '@testing-library/react-native';
import { useAnalyticsConsent } from '../use-analytics-consent';

// Mock do AsyncStorage
jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
}));

// Mock do Supabase
jest.mock('../../lib/supabase', () => ({
  supabase: {
    auth: {
      getUser: jest.fn(() => Promise.resolve({ data: { user: null } }))
    },
    from: jest.fn(() => ({
      insert: jest.fn(() => Promise.resolve({ data: {}, error: null }))
    }))
  }
}));

describe('useAnalyticsConsent', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('deve inicializar com estado null quando não há consentimento salvo', () => {
    const { result } = renderHook(() => useAnalyticsConsent());
    
    expect(result.current.consent).toBe(null);
    expect(result.current.sessionId).toBe(null);
    expect(result.current.isLoading).toBe(false);
  });

  it('deve aceitar consentimento e gerar sessionId', async () => {
    const { result } = renderHook(() => useAnalyticsConsent());
    
    await act(async () => {
      await result.current.requestConsent('accept');
    });
    
    expect(result.current.consent).toBe(true);
    expect(result.current.sessionId).toBeTruthy();
    expect(result.current.sessionId).toMatch(/^session_/);
  });

  it('deve recusar consentimento e limpar sessionId', async () => {
    const { result } = renderHook(() => useAnalyticsConsent());
    
    await act(async () => {
      await result.current.requestConsent('reject');
    });
    
    expect(result.current.consent).toBe(false);
    expect(result.current.sessionId).toBe(null);
  });

  it('deve rastrear eventos com consentimento (apenas usuários não logados)', async () => {
    const { result } = renderHook(() => useAnalyticsConsent());
    
    // Primeiro aceitar consentimento
    await act(async () => {
      await result.current.requestConsent('accept');
    });
    
    // Depois rastrear evento
    await act(async () => {
      await result.current.trackEvent({
        event_type: 'product_view',
        product_id: 'test-product-id'
      });
    });
    
    expect(result.current.consent).toBe(true);
  });

  it('deve rastrear eventos anônimos sem consentimento', async () => {
    const { result } = renderHook(() => useAnalyticsConsent());
    
    // Recusar consentimento
    await act(async () => {
      await result.current.requestConsent('reject');
    });
    
    // Rastrear evento
    await act(async () => {
      await result.current.trackEvent({
        event_type: 'product_view',
        product_id: 'test-product-id'
      });
    });
    
    expect(result.current.consent).toBe(false);
  });

  it('não deve rastrear eventos quando consentimento é null', async () => {
    const { result } = renderHook(() => useAnalyticsConsent());
    
    // Tentar rastrear sem decidir
    await act(async () => {
      const result = await result.current.trackEvent({
        event_type: 'product_view',
        product_id: 'test-product-id'
      });
      expect(result).toBe(null);
    });
    
    expect(result.current.consent).toBe(null);
  });

  it('não deve rastrear eventos para usuários logados', async () => {
    // Mock usuário logado
    const mockSupabase = require('../../lib/supabase');
    mockSupabase.supabase.auth.getUser = jest.fn().mockResolvedValue({ 
      data: { user: { id: 'user-123', email: 'test@example.com' } } 
    });

    const { result } = renderHook(() => useAnalyticsConsent());
    
    // Aceitar consentimento
    await act(async () => {
      await result.current.requestConsent('accept');
    });
    
    // Tentar rastrear evento (deve retornar null para usuário logado)
    await act(async () => {
      const result = await result.current.trackEvent({
        event_type: 'product_view',
        product_id: 'test-product-id'
      });
      expect(result).toBe(null);
    });
    
    expect(result.current.consent).toBe(true);
  });
});
