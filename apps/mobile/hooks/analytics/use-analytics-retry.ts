// apps/mobile/hooks/analytics/use-analytics-retry.ts
// Fase 8.2.1: Hook de Retry Inteligente
// Sistema de retry com backoff exponencial e persistência local

import { useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from '../../lib/supabase';
import {
  PendingEvent,
  savePendingEvent,
  getPendingEvents,
  removePendingEvent,
  updatePendingEventAttempts,
  cleanupOldPendingEvents,
  getEventsReadyForRetry,
  calculateRetryDelay
} from '../../utils/analytics/retry-utils';

export interface AnalyticsRetryState {
  pendingEvents: PendingEvent[];
  isRetrying: boolean;
  retryError: string | null;
  lastRetryTime: string | null;
}

export interface AnalyticsRetryActions {
  trackEventWithRetry: (eventData: any) => Promise<string | null>;
  retryPendingEvents: () => Promise<void>;
  clearPendingEvents: () => Promise<void>;
  cleanupOldEvents: () => Promise<number>;
  getPendingCount: () => number;
}

export const useAnalyticsRetry = (): AnalyticsRetryState & AnalyticsRetryActions => {
  const [pendingEvents, setPendingEvents] = useState<PendingEvent[]>([]);
  const [isRetrying, setIsRetrying] = useState(false);
  const [retryError, setRetryError] = useState<string | null>(null);
  const [lastRetryTime, setLastRetryTime] = useState<string | null>(null);

  // Carregar eventos pendentes na inicialização
  useEffect(() => {
    const loadPendingEvents = async () => {
      try {
        const events = await getPendingEvents();
        setPendingEvents(events);
      } catch (error) {
        console.error('Erro ao carregar eventos pendentes:', error);
        setRetryError('Erro ao carregar eventos pendentes');
      }
    };

    loadPendingEvents();
  }, []);

  // Rastrear evento com retry automático
  const trackEventWithRetry = useCallback(async (eventData: any): Promise<string | null> => {
    try {
      setRetryError(null);
      
      // Tentar enviar evento diretamente
      const { error } = await supabase
        .from('analytics_events')
        .insert(eventData);

      if (error) {
        throw error;
      }

      // Sucesso - evento enviado
      return null;
    } catch (error) {
      console.warn('Falha ao enviar evento, salvando para retry:', error);
      
      try {
        // Salvar evento para retry posterior
        const eventId = await savePendingEvent(eventData);
        
        // Atualizar estado local
        const events = await getPendingEvents();
        setPendingEvents(events);
        
        return eventId;
      } catch (saveError) {
        console.error('Erro ao salvar evento pendente:', saveError);
        setRetryError('Erro ao salvar evento pendente');
        return null;
      }
    }
  }, []);

  // Retry de eventos pendentes
  const retryPendingEvents = useCallback(async (): Promise<void> => {
    if (isRetrying) return;
    
    setIsRetrying(true);
    setRetryError(null);
    
    try {
      const eventsReady = await getEventsReadyForRetry();
      
      if (eventsReady.length === 0) {
        setLastRetryTime(new Date().toISOString());
        return;
      }

      let successCount = 0;
      let failureCount = 0;

      for (const event of eventsReady) {
        try {
          // Tentar enviar evento
          const { error } = await supabase
            .from('analytics_events')
            .insert(event.eventData);

          if (error) {
            throw error;
          }

          // Sucesso - remover evento pendente
          await removePendingEvent(event.id);
          successCount++;
          
        } catch (error) {
          console.warn(`Falha ao enviar evento ${event.id}:`, error);
          
          try {
            // Atualizar contador de tentativas
            await updatePendingEventAttempts(event.id);
            failureCount++;
            
            // Se excedeu máximo de tentativas, remover evento
            if (event.attempts + 1 >= event.maxAttempts) {
              await removePendingEvent(event.id);
              console.warn(`Evento ${event.id} removido após ${event.maxAttempts} tentativas`);
            }
          } catch (updateError) {
            console.error('Erro ao atualizar tentativas:', updateError);
          }
        }
      }

      // Atualizar estado local
      const updatedEvents = await getPendingEvents();
      setPendingEvents(updatedEvents);
      setLastRetryTime(new Date().toISOString());
      
      console.log(`Retry concluído: ${successCount} sucessos, ${failureCount} falhas`);
      
    } catch (error) {
      console.error('Erro durante retry de eventos:', error);
      setRetryError('Erro durante retry de eventos');
    } finally {
      setIsRetrying(false);
    }
  }, [isRetrying]);

  // Limpar todos os eventos pendentes
  const clearPendingEvents = useCallback(async (): Promise<void> => {
    try {
      await AsyncStorage.removeItem('pending_analytics_events');
      setPendingEvents([]);
      setRetryError(null);
    } catch (error) {
      console.error('Erro ao limpar eventos pendentes:', error);
      setRetryError('Erro ao limpar eventos pendentes');
    }
  }, []);

  // Limpar eventos antigos
  const cleanupOldEvents = useCallback(async (): Promise<number> => {
    try {
      const removedCount = await cleanupOldPendingEvents();
      
      // Atualizar estado local
      const events = await getPendingEvents();
      setPendingEvents(events);
      
      return removedCount;
    } catch (error) {
      console.error('Erro ao limpar eventos antigos:', error);
      setRetryError('Erro ao limpar eventos antigos');
      return 0;
    }
  }, []);

  // Obter contagem de eventos pendentes
  const getPendingCount = useCallback((): number => {
    return pendingEvents.length;
  }, [pendingEvents]);

  return {
    // Estado
    pendingEvents,
    isRetrying,
    retryError,
    lastRetryTime,
    
    // Ações
    trackEventWithRetry,
    retryPendingEvents,
    clearPendingEvents,
    cleanupOldEvents,
    getPendingCount
  };
};
