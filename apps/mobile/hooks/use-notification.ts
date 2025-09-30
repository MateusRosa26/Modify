import { useState, useCallback } from 'react';

interface NotificationState {
  visible: boolean;
  type: 'success' | 'warning' | 'error';
  message: string;
}

export const useNotification = () => {
  const [notification, setNotification] = useState<NotificationState>({
    visible: false,
    type: 'success',
    message: ''
  });

  const showNotification = useCallback((
    type: 'success' | 'warning' | 'error',
    message: string,
    duration: number = 3000
  ) => {
    setNotification({
      visible: true,
      type,
      message
    });

    if (duration > 0) {
      setTimeout(() => {
        setNotification(prev => ({ ...prev, visible: false }));
      }, duration);
    }
  }, []);

  const hideNotification = useCallback(() => {
    setNotification(prev => ({ ...prev, visible: false }));
  }, []);

  const showSuccess = useCallback((message: string, duration?: number) => {
    showNotification('success', message, duration);
  }, [showNotification]);

  const showWarning = useCallback((message: string, duration?: number) => {
    showNotification('warning', message, duration);
  }, [showNotification]);

  const showError = useCallback((message: string, duration?: number) => {
    showNotification('error', message, duration);
  }, [showNotification]);

  return {
    notification,
    showNotification,
    hideNotification,
    showSuccess,
    showWarning,
    showError
  };
};
