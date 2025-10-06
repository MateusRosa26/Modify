import React, { Suspense, lazy } from 'react';
import { View, ActivityIndicator } from 'react-native';
import { LoadingSkeleton } from './LoadingSkeleton';

// Lazy imports para componentes pesados
const SalesFunnelChart = lazy(() => import('./SalesFunnelChart').then(module => ({ default: module.SalesFunnelChart })));
const AdvancedMetrics = lazy(() => import('./AdvancedMetrics').then(module => ({ default: module.AdvancedMetrics })));
const PeakHoursChart = lazy(() => import('./PeakHoursChart').then(module => ({ default: module.PeakHoursChart })));
const CategoryAnalysis = lazy(() => import('./CategoryAnalysis').then(module => ({ default: module.CategoryAnalysis })));
const LoyalCustomers = lazy(() => import('./LoyalCustomers').then(module => ({ default: module.LoyalCustomers })));
const PeriodComparison = lazy(() => import('./PeriodComparison').then(module => ({ default: module.PeriodComparison })));

// Loading component
const LoadingSpinner = () => <LoadingSkeleton />;

// Wrapper com Suspense
export const LazySalesFunnelChart = (props: any) => (
  <Suspense fallback={<LoadingSpinner />}>
    <SalesFunnelChart {...props} />
  </Suspense>
);

export const LazyAdvancedMetrics = (props: any) => (
  <Suspense fallback={<LoadingSpinner />}>
    <AdvancedMetrics {...props} />
  </Suspense>
);

export const LazyPeakHoursChart = (props: any) => (
  <Suspense fallback={<LoadingSpinner />}>
    <PeakHoursChart {...props} />
  </Suspense>
);

export const LazyCategoryAnalysis = (props: any) => (
  <Suspense fallback={<LoadingSpinner />}>
    <CategoryAnalysis {...props} />
  </Suspense>
);

export const LazyLoyalCustomers = (props: any) => (
  <Suspense fallback={<LoadingSpinner />}>
    <LoyalCustomers {...props} />
  </Suspense>
);

export const LazyPeriodComparison = (props: any) => (
  <Suspense fallback={<LoadingSpinner />}>
    <PeriodComparison {...props} />
  </Suspense>
);
