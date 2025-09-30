// apps/mobile/hooks/analytics/use-device-tracking-context.tsx
// Context para device tracking singleton

import React, { createContext, useContext, useRef } from 'react';
import { useDeviceTracking } from './use-device-tracking';

const DeviceTrackingContext = createContext<any>(null);

export const DeviceTrackingProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const deviceTracking = useDeviceTracking();
  
  return (
    <DeviceTrackingContext.Provider value={deviceTracking}>
      {children}
    </DeviceTrackingContext.Provider>
  );
};

export const useDeviceTrackingContext = () => {
  const context = useContext(DeviceTrackingContext);
  if (!context) {
    throw new Error('useDeviceTrackingContext must be used within DeviceTrackingProvider');
  }
  return context;
};
