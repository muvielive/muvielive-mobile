import React from 'react';

import { AuthNavigator } from './AuthNavigator';
import { MainNavigator } from './MainNavigator';

import { useAuthStore } from '../modules/auth/store/auth.store';
import { Sidebar } from '../components/ui/Sidebar';

export function RootNavigator() {
  const authenticated = useAuthStore(state => state.authenticated);

  if (!authenticated) {
    return <AuthNavigator />;
  }

  return (
    <>
      <Sidebar />

      <MainNavigator />
    </>
  );
}