// apps/mobile/hooks/analytics/use-connectivity.ts
// Fase 8.2.2: Hook de Conectividade
// Sistema de detecção de conectividade e retry automático

import { useState, useEffect, useCallback, useRef } from 'react';
import NetInfo from '@react-native-community/netinfo';
import {
  ConnectivityState,
  getCurrentConnectivity,
  shouldRetryBasedOnConnectivity,
  calculateRetryDelayBasedOnConnectivity,
  isConnectionStable,
  shouldPauseRetry,
  shouldAccelerateRetry
} from '../../utils/analytics/connectivity-utils';

export interface ConnectivityHookState extends ConnectivityState {
  lastConnectedTime: string | null;
  lastDisconnectedTime: string | null;
  connectionStable: boolean;
  retryEnabled: boolean;
  retryDelay: number;
}

export interface ConnectivityHookActions {
  checkConnectivity: () => Promise<void>;
  enableRetry: () => void;
  disableRetry: () => void;
  getRetryDelay: () => number;
  shouldRetry: () => boolean;
  shouldPause: () => boolean;
  shouldAccelerate: () => boolean;
}

export const useConnectivity = (): ConnectivityHookState & ConnectivityHookActions => {
  const [connectivity, setConnectivity] = useState<ConnectivityState>({
    isConnected: false,
    isInternetReachable: false,
    type: null,
    isConnectedFast: false,
    isConnectedSlow: false
  });
  
  const [lastConnectedTime, setLastConnectedTime] = useState<string | null>(null);
  const [lastDisconnectedTime, setLastDisconnectedTime] = useState<string | null>(null);
  const [retryEnabled, setRetryEnabled] = useState(true);
  
  const previousConnectedState = useRef<boolean>(false);
  const retryTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Verificar conectividade atual
  const checkConnectivity = useCallback(async (): Promise<void> => {
    try {
      const currentState = await getCurrentConnectivity();
      setConnectivity(currentState);
      
      // Atualizar timestamps de conexão/desconexão
      if (currentState.isConnected && !previousConnectedState.current) {
        // Conectou agora
        setLastConnectedTime(new Date().toISOString());
        setLastDisconnectedTime(null);
      } else if (!currentState.isConnected && previousConnectedState.current) {
        // Desconectou agora
        setLastDisconnectedTime(new Date().toISOString());
      }
      
      previousConnectedState.current = currentState.isConnected;
      
    } catch (error) {
      console.error('Erro ao verificar conectividade:', error);
    }
  }, []);

  // Verificar se deve tentar retry
  const shouldRetry = useCallback((): boolean => {
    return retryEnabled && shouldRetryBasedOnConnectivity(connectivity);
  }, [retryEnabled, connectivity]);

  // Verificar se deve pausar retry
  const shouldPause = useCallback((): boolean => {
    return shouldPauseRetry(connectivity);
  }, [connectivity]);

  // Verificar se deve acelerar retry
  const shouldAccelerate = useCallback((): boolean => {
    return shouldAccelerateRetry(connectivity);
  }, [connectivity]);

  // Obter delay de retry baseado na conectividade
  const getRetryDelay = useCallback((): number => {
    return calculateRetryDelayBasedOnConnectivity(connectivity);
  }, [connectivity]);

  // Habilitar retry
  const enableRetry = useCallback((): void => {
    setRetryEnabled(true);
  }, []);

  // Desabilitar retry
  const disableRetry = useCallback((): void => {
    setRetryEnabled(false);
  }, []);

  // Configurar listener de conectividade
  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener(state => {
      const newConnectivity: ConnectivityState = {
        isConnected: state.isConnected ?? false,
        isInternetReachable: state.isInternetReachable ?? false,
        type: state.type,
        isConnectedFast: state.type ? ['wifi', 'ethernet'].includes(state.type) : false,
        isConnectedSlow: state.type ? ['cellular', 'bluetooth', 'wimax'].includes(state.type) : false
      };
      
      setConnectivity(newConnectivity);
      
      // Atualizar timestamps
      if (newConnectivity.isConnected && !previousConnectedState.current) {
        setLastConnectedTime(new Date().toISOString());
        setLastDisconnectedTime(null);
      } else if (!newConnectivity.isConnected && previousConnectedState.current) {
        setLastDisconnectedTime(new Date().toISOString());
      }
      
      previousConnectedState.current = newConnectivity.isConnected;
    });

    // Verificar conectividade inicial
    checkConnectivity();

    return () => {
      unsubscribe();
      if (retryTimeoutRef.current) {
        clearTimeout(retryTimeoutRef.current);
      }
    };
  }, [checkConnectivity]);

  // Calcular se conexão é estável
  const connectionStable = isConnectionStable(lastConnectedTime);

  return {
    // Estado de conectividade
    ...connectivity,
    lastConnectedTime,
    lastDisconnectedTime,
    connectionStable,
    retryEnabled,
    retryDelay: getRetryDelay(),
    
    // Ações
    checkConnectivity,
    enableRetry,
    disableRetry,
    getRetryDelay,
    shouldRetry,
    shouldPause,
    shouldAccelerate
  };
};
