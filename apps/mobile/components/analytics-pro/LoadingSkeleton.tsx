import React from 'react';
import { View } from 'react-native';

export const LoadingSkeleton = () => (
  <View className="bg-white rounded-xl p-4 border border-neutral-100 mb-4">
    <View className="animate-pulse">
      {/* Header skeleton */}
      <View className="flex-row items-center justify-between mb-4">
        <View className="h-6 bg-neutral-200 rounded w-32"></View>
        <View className="h-8 w-8 bg-neutral-200 rounded"></View>
      </View>
      
      {/* Content skeleton */}
      <View className="space-y-3">
        <View className="h-4 bg-neutral-200 rounded w-full"></View>
        <View className="h-4 bg-neutral-200 rounded w-3/4"></View>
        <View className="h-4 bg-neutral-200 rounded w-1/2"></View>
      </View>
      
      {/* Chart skeleton */}
      <View className="mt-4 h-32 bg-neutral-200 rounded"></View>
    </View>
  </View>
);
