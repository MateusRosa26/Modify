// apps/mobile/hooks/__tests__/use-analytics-unified.test.ts
import { renderHook } from '@testing-library/react-hooks';
import { useAnalyticsUnified } from '../use-analytics-unified';
import { useAuthSupabase } from '../use-auth-supabase';
import { useAnalytics } from '../use-analytics';
import { useAnalyticsConsent } from '../use-analytics-consent';

// Mock dos hooks
jest.mock('../use-auth-supabase');
jest.mock('../use-analytics');
jest.mock('../use-analytics-consent');

const mockUseAuth = useAuthSupabase as jest.MockedFunction<typeof useAuthSupabase>;
const mockUseAnalytics = useAnalytics as jest.MockedFunction<typeof useAnalytics>;
const mockUseAnalyticsConsent = useAnalyticsConsent as jest.MockedFunction<typeof useAnalyticsConsent>;

describe('useAnalyticsUnified', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Usuário logado', () => {
    it('deve usar useAnalytics quando usuário está logado', () => {
      // Mock usuário logado
      mockUseAuth.mockReturnValue({
        data: { user: { id: 'user-123', email: 'test@example.com' } }
      } as any);

      // Mock useAnalytics
      const mockAnalytics = {
        isTracking: false,
        trackingError: null,
        trackProductView: jest.fn(),
        trackStoreView: jest.fn(),
        trackCartAdd: jest.fn(),
        trackOrderReview: jest.fn(),
        trackSale: jest.fn(),
        trackEvent: jest.fn(),
        resetError: jest.fn()
      };
      mockUseAnalytics.mockReturnValue(mockAnalytics as any);

      const { result } = renderHook(() => useAnalyticsUnified());

      // Verificar se está usando useAnalytics
      expect(mockUseAnalytics).toHaveBeenCalled();
      expect(mockUseAnalyticsConsent).not.toHaveBeenCalled();

      // Verificar se métodos estão disponíveis
      expect(result.current.trackProductView).toBe(mockAnalytics.trackProductView);
      expect(result.current.trackStoreView).toBe(mockAnalytics.trackStoreView);
      expect(result.current.trackCartAdd).toBe(mockAnalytics.trackCartAdd);
      expect(result.current.trackOrderReview).toBe(mockAnalytics.trackOrderReview);
      expect(result.current.trackSale).toBe(mockAnalytics.trackSale);
      expect(result.current.trackEvent).toBe(mockAnalytics.trackEvent);
      expect(result.current.resetError).toBe(mockAnalytics.resetError);

      // Verificar estado de consentimento para usuário logado
      expect(result.current.consent).toBe(true);
      expect(result.current.sessionId).toBe('user-123');
      expect(result.current.isLoading).toBe(false);
      expect(result.current.error).toBe(null);
    });

    it('deve ter métodos de consentimento como undefined para usuário logado', () => {
      mockUseAuth.mockReturnValue({
        data: { user: { id: 'user-123' } }
      } as any);

      mockUseAnalytics.mockReturnValue({
        isTracking: false,
        trackingError: null,
        trackProductView: jest.fn(),
        trackStoreView: jest.fn(),
        trackCartAdd: jest.fn(),
        trackOrderReview: jest.fn(),
        trackSale: jest.fn(),
        trackEvent: jest.fn(),
        resetError: jest.fn()
      } as any);

      const { result } = renderHook(() => useAnalyticsUnified());

      expect(result.current.requestConsent).toBeUndefined();
      expect(result.current.clearConsent).toBeUndefined();
      expect(result.current.retryPendingEvents).toBeUndefined();
    });
  });

  describe('Usuário não logado', () => {
    it('deve usar useAnalyticsConsent quando usuário não está logado', () => {
      // Mock usuário não logado
      mockUseAuth.mockReturnValue({
        data: { user: null }
      } as any);

      // Mock useAnalyticsConsent
      const mockConsentAnalytics = {
        consent: null,
        sessionId: null,
        isLoading: false,
        error: null,
        requestConsent: jest.fn(),
        trackEvent: jest.fn(),
        clearConsent: jest.fn(),
        retryPendingEvents: jest.fn()
      };
      mockUseAnalyticsConsent.mockReturnValue(mockConsentAnalytics as any);

      const { result } = renderHook(() => useAnalyticsUnified());

      // Verificar se está usando useAnalyticsConsent
      expect(mockUseAnalyticsConsent).toHaveBeenCalled();
      expect(mockUseAnalytics).not.toHaveBeenCalled();

      // Verificar estado de consentimento
      expect(result.current.consent).toBe(null);
      expect(result.current.sessionId).toBe(null);
      expect(result.current.isLoading).toBe(false);
      expect(result.current.error).toBe(null);

      // Verificar se métodos de consentimento estão disponíveis
      expect(result.current.requestConsent).toBe(mockConsentAnalytics.requestConsent);
      expect(result.current.clearConsent).toBe(mockConsentAnalytics.clearConsent);
      expect(result.current.retryPendingEvents).toBe(mockConsentAnalytics.retryPendingEvents);
    });

    it('deve adaptar métodos de tracking para usuário não logado', () => {
      mockUseAuth.mockReturnValue({
        data: { user: null }
      } as any);

      const mockTrackEvent = jest.fn();
      mockUseAnalyticsConsent.mockReturnValue({
        consent: true,
        sessionId: 'session-123',
        isLoading: false,
        error: null,
        requestConsent: jest.fn(),
        trackEvent: mockTrackEvent,
        clearConsent: jest.fn(),
        retryPendingEvents: jest.fn()
      } as any);

      const { result } = renderHook(() => useAnalyticsUnified());

      // Testar trackProductView
      result.current.trackProductView('product-123', 'seller-456', { test: 'data' });
      expect(mockTrackEvent).toHaveBeenCalledWith({
        event_type: 'product_view',
        product_id: 'product-123',
        seller_id: 'seller-456',
        event_data: { test: 'data' }
      });

      // Testar trackStoreView
      result.current.trackStoreView('seller-456', { test: 'data' });
      expect(mockTrackEvent).toHaveBeenCalledWith({
        event_type: 'store_view',
        seller_id: 'seller-456',
        event_data: { test: 'data' }
      });

      // Testar trackCartAdd
      result.current.trackCartAdd('product-123', 'seller-456', 2, { test: 'data' });
      expect(mockTrackEvent).toHaveBeenCalledWith({
        event_type: 'cart_add',
        product_id: 'product-123',
        seller_id: 'seller-456',
        event_data: {
          quantity: 2,
          test: 'data'
        }
      });

      // Testar trackOrderReview
      const orderData = { order_id: 'order-123', total: 100 };
      result.current.trackOrderReview(orderData, 'seller-456');
      expect(mockTrackEvent).toHaveBeenCalledWith({
        event_type: 'order_review',
        seller_id: 'seller-456',
        event_data: {
          order_data: orderData
        }
      });

      // Testar trackSale
      result.current.trackSale('order-123', 100, 'seller-456', { test: 'data' });
      expect(mockTrackEvent).toHaveBeenCalledWith({
        event_type: 'sale',
        seller_id: 'seller-456',
        event_data: {
          order_id: 'order-123',
          total: 100,
          test: 'data'
        }
      });
    });
  });

  describe('Transição entre estados', () => {
    it('deve reagir a mudanças no estado de autenticação', () => {
      // Primeiro render - usuário não logado
      mockUseAuth.mockReturnValue({
        data: { user: null }
      } as any);

      mockUseAnalyticsConsent.mockReturnValue({
        consent: null,
        sessionId: null,
        isLoading: false,
        error: null,
        requestConsent: jest.fn(),
        trackEvent: jest.fn(),
        clearConsent: jest.fn(),
        retryPendingEvents: jest.fn()
      } as any);

      const { result, rerender } = renderHook(() => useAnalyticsUnified());

      expect(result.current.consent).toBe(null);
      expect(mockUseAnalyticsConsent).toHaveBeenCalled();

      // Segundo render - usuário logado
      mockUseAuth.mockReturnValue({
        data: { user: { id: 'user-123' } }
      } as any);

      mockUseAnalytics.mockReturnValue({
        isTracking: false,
        trackingError: null,
        trackProductView: jest.fn(),
        trackStoreView: jest.fn(),
        trackCartAdd: jest.fn(),
        trackOrderReview: jest.fn(),
        trackSale: jest.fn(),
        trackEvent: jest.fn(),
        resetError: jest.fn()
      } as any);

      rerender();

      expect(result.current.consent).toBe(true);
      expect(result.current.sessionId).toBe('user-123');
      expect(mockUseAnalytics).toHaveBeenCalled();
    });
  });
});
