import React, { useState, useEffect } from 'react';
import { StatusBar } from 'react-native';

import { SafeAreaProvider } from 'react-native-safe-area-context';
import { BottomSheetModalProvider } from '@gorhom/bottom-sheet';

import './styles/global.css';
import './src/app/api/interceptors';
import { AppProvider } from './src/app/providers/AppProvider';
import { ToastProvider } from "./src/app/components/ui/ToastProvider";
import { RootNavigator } from './src/app/navigation/RootNavigator';
import { AuthStorage } from './src/app/storage/async-storage';
import { useAuthStore } from './src/app/modules/auth/store/auth.store';


export default function App() {
  const [initializing, setInitializing] = useState(true);
  const setAuth = useAuthStore(state => state.setAuth);

  useEffect(() => {
    AuthStorage.load()
      .then(session => {
        if (session) {
          setAuth(session.accessToken, session.refreshToken, session.user);
        }
      })
      .catch(error => {
        console.error('Failed to restore auth session', error);
      })
      .finally(() => setInitializing(false));
  }, [setAuth]);



  return (
    <SafeAreaProvider>
      <BottomSheetModalProvider>
        <AppProvider>
            <StatusBar
               barStyle="light-content"
            />
            <ToastProvider>
            {!initializing && <RootNavigator />}
            </ToastProvider>
        </AppProvider>
      </BottomSheetModalProvider>
    </SafeAreaProvider>
  );
}