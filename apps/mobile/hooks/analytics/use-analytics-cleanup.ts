// apps/mobile/hooks/analytics/use-analytics-cleanup.ts
// Fase 8.2.3: Hook de Limpeza
// Sistema de limpeza automática de eventos antigos

import { useState, useEffect, useCallback } from 'react';
import {
  CleanupResult,
  shouldRunCleanup,
  runFullCleanup,
  getCutoffDate,
  CLEANUP_CONFIG
} from '../../utils/analytics/cleanup-utils';

export interface AnalyticsCleanupState {
  isCleaning: boolean;
  lastCleanup: string | null;
  nextCleanup: string | null;
  cleanupResult: CleanupResult | null;
  cleanupError: string | null;
  shouldCleanup: boolean;
}

export interface AnalyticsCleanupActions {
  runCleanup: () => Promise<CleanupResult>;
  checkCleanupStatus: () => Promise<void>;
  forceCleanup: () => Promise<CleanupResult>;
  getCleanupStatus: () => {
    shouldRun: boolean;
    lastCleanup: string | null;
    nextCleanup: string | null;
  };
}

export const useAnalyticsCleanup = (): AnalyticsCleanupState & AnalyticsCleanupActions => {
  const [isCleaning, setIsCleaning] = useState(false);
  const [lastCleanup, setLastCleanup] = useState<string | null>(null);
  const [nextCleanup, setNextCleanup] = useState<string | null>(null);
  const [cleanupResult, setCleanupResult] = useState<CleanupResult | null>(null);
  const [cleanupError, setCleanupError] = useState<string | null>(null);
  const [shouldCleanup, setShouldCleanup] = useState(false);

  // Verificar status de limpeza
  const checkCleanupStatus = useCallback(async (): Promise<void> => {
    try {
      const shouldRun = await shouldRunCleanup();
      setShouldCleanup(shouldRun);
      
      // Calcular próxima limpeza
      const now = new Date();
      const nextCleanupTime = new Date(now.getTime() + (CLEANUP_CONFIG.CLEANUP_INTERVAL_HOURS * 60 * 60 * 1000));
      setNextCleanup(nextCleanupTime.toISOString());
      
    } catch (error) {
      console.error('Erro ao verificar status de limpeza:', error);
      setCleanupError('Erro ao verificar status de limpeza');
    }
  }, []);

  // Executar limpeza
  const runCleanup = useCallback(async (): Promise<CleanupResult> => {
    if (isCleaning) {
      console.log('Limpeza já em andamento');
      return cleanupResult || {
        eventsRemoved: 0,
        metricsRemoved: 0,
        insightsRemoved: 0,
        pendingEventsRemoved: 0,
        totalSpaceFreed: 0,
        errors: ['Limpeza já em andamento']
      };
    }

    setIsCleaning(true);
    setCleanupError(null);
    setCleanupResult(null);

    try {
      console.log('Iniciando limpeza de analytics...');
      const result = await runFullCleanup();
      
      setCleanupResult(result);
      setLastCleanup(new Date().toISOString());
      setShouldCleanup(false);
      
      // Recalcular próxima limpeza
      const now = new Date();
      const nextCleanupTime = new Date(now.getTime() + (CLEANUP_CONFIG.CLEANUP_INTERVAL_HOURS * 60 * 60 * 1000));
      setNextCleanup(nextCleanupTime.toISOString());
      
      console.log('Limpeza concluída:', result);
      return result;
      
    } catch (error) {
      console.error('Erro durante limpeza:', error);
      const errorResult: CleanupResult = {
        eventsRemoved: 0,
        metricsRemoved: 0,
        insightsRemoved: 0,
        pendingEventsRemoved: 0,
        totalSpaceFreed: 0,
        errors: [`Erro durante limpeza: ${error}`]
      };
      
      setCleanupError(`Erro durante limpeza: ${error}`);
      setCleanupResult(errorResult);
      return errorResult;
      
    } finally {
      setIsCleaning(false);
    }
  }, [isCleaning, cleanupResult]);

  // Forçar limpeza (ignorar verificação de tempo)
  const forceCleanup = useCallback(async (): Promise<CleanupResult> => {
    console.log('Forçando limpeza de analytics...');
    return await runCleanup();
  }, [runCleanup]);

  // Obter status de limpeza
  const getCleanupStatus = useCallback(() => {
    return {
      shouldRun: shouldCleanup,
      lastCleanup,
      nextCleanup
    };
  }, [shouldCleanup, lastCleanup, nextCleanup]);

  // Verificar status na inicialização
  useEffect(() => {
    checkCleanupStatus();
  }, [checkCleanupStatus]);

  // Configurar limpeza automática (opcional) - REMOVIDO para evitar loops infinitos
  // A limpeza deve ser executada apenas via cron jobs no servidor
  // useEffect(() => {
  //   if (shouldCleanup && !isCleaning) {
  //     console.log('Executando limpeza automática...');
  //     runCleanup();
  //   }
  // }, [shouldCleanup, isCleaning, runCleanup]);

  return {
    // Estado
    isCleaning,
    lastCleanup,
    nextCleanup,
    cleanupResult,
    cleanupError,
    shouldCleanup,
    
    // Ações
    runCleanup,
    checkCleanupStatus,
    forceCleanup,
    getCleanupStatus
  };
};
