'use client';

import { useBackendStatus } from '@modify/utils';

export function BackendStatus() {
  const { isOnline, status, isLoading } = useBackendStatus();

  if (isLoading) {
    return (
      <div className="fixed top-4 right-4 bg-yellow-100 border border-yellow-400 text-yellow-700 px-3 py-2 rounded-md text-sm">
        Verificando backend...
      </div>
    );
  }

  return (
    <div
      className={`fixed top-4 right-4 px-3 py-2 rounded-md text-sm font-medium ${
        isOnline
          ? 'bg-green-100 border border-green-400 text-green-700'
          : 'bg-red-100 border border-red-400 text-red-700'
      }`}
    >
      Backend: {status}
    </div>
  );
} 