
import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { QueryProvider } from './QueryProvider';

interface AppProviderProps {
  children: React.ReactNode;
  onNavigationReady?: () => void;
}

export function AppProvider({
  children,
  onNavigationReady,
}: AppProviderProps) {
  return (
    <QueryProvider>
      <NavigationContainer
        onReady={onNavigationReady}
      >
        {children}
      </NavigationContainer>
    </QueryProvider>
  );
}
