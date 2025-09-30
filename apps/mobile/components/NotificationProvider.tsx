import React, { createContext, useContext, ReactNode } from 'react';
import { NotificationToast } from './NotificationToast';
import { useNotification } from '../hooks/use-notification';

interface NotificationContextType {
  showSuccess: (message: string, duration?: number) => void;
  showWarning: (message: string, duration?: number) => void;
  showError: (message: string, duration?: number) => void;
  hideNotification: () => void;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export const useNotificationContext = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotificationContext must be used within a NotificationProvider');
  }
  return context;
};

interface NotificationProviderProps {
  children: ReactNode;
}

export const NotificationProvider: React.FC<NotificationProviderProps> = ({ children }) => {
  const { notification, showSuccess, showWarning, showError, hideNotification } = useNotification();

  return (
    <NotificationContext.Provider
      value={{
        showSuccess,
        showWarning,
        showError,
        hideNotification
      }}
    >
      {children}
      
      {/* Toast global */}
      <NotificationToast
        visible={notification.visible}
        type={notification.type}
        message={notification.message}
        onClose={hideNotification}
        duration={3000}
      />
    </NotificationContext.Provider>
  );
};
