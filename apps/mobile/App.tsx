import { registerRootComponent } from "expo";
import { ExpoRoot } from "expo-router";
import "./global.css";
import { DeviceTrackingProvider } from './hooks/analytics/use-device-tracking-context';
import { AnalyticsConsentBanner } from './components/AnalyticsConsentBanner';

// Must be exported or Fast Refresh won't update the context
export function App() {
  const ctx = require.context("./app");
  return (
    <DeviceTrackingProvider>
      <ExpoRoot context={ctx} />
      <AnalyticsConsentBanner />
    </DeviceTrackingProvider>
  );
}

registerRootComponent(App);

// Commit
