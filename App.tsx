
import React, {
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';

import {
  StatusBar,
  View,
} from 'react-native';

import BootSplash from 'react-native-bootsplash';

import { SafeAreaProvider } from 'react-native-safe-area-context';
import { BottomSheetModalProvider } from '@gorhom/bottom-sheet';

import './styles/global.css';
import './src/app/api/interceptors';

import { AppProvider } from './src/app/providers/AppProvider';
import { ToastProvider } from './src/app/components/ui/ToastProvider';
import { AppSplashScreen } from './src/app/components/ui/AppSplashScreen';
import { RootNavigator } from './src/app/navigation/RootNavigator';

import { AuthStorage } from './src/app/storage/async-storage';
import { useAuthStore } from './src/app/modules/auth/store/auth.store';

export default function App() {
  const [initializing, setInitializing] = useState(true);
  const [navigationReady, setNavigationReady] = useState(false);

  const nativeSplashHidden = useRef(false);

  const setAuth = useAuthStore(state => state.setAuth);

  // Restore authentication
  useEffect(() => {
    let mounted = true;

    const initializeApp = async () => {
      try {
        const session = await AuthStorage.load();

        if (mounted && session) {
          setAuth(
            session.accessToken,
            session.refreshToken,
            session.user,
            session.onlineStatus ?? undefined,
            session.wallet ?? undefined,
          );
        }
      } catch (error) {
        console.error('Failed to restore auth session:', error);
      } finally {
        if (mounted) {
          setInitializing(false);
        }
      }
    };

    initializeApp();

    return () => {
      mounted = false;
    };
  }, [setAuth]);

  // Hide native splash only after React Native splash is laid out
  const handleSplashLayout = useCallback(() => {
    if (nativeSplashHidden.current) return;

    nativeSplashHidden.current = true;

    BootSplash.hide({ fade: false }).catch(error => {
      console.error('Failed to hide native splash:', error);
    });
  }, []);

  const handleNavigationReady = useCallback(() => {
    setNavigationReady(true);
  }, []);

  const splashVisible = initializing || !navigationReady;

  return (
    <SafeAreaProvider>
      <BottomSheetModalProvider>
        <View className="flex-1 bg-[#080808]">

          <AppProvider
            onNavigationReady={handleNavigationReady}
          >
            <StatusBar
              barStyle="light-content"
              // backgroundColor="#080808"
            />

            <ToastProvider>
              {!initializing && <RootNavigator />}
            </ToastProvider>
          </AppProvider>

          <AppSplashScreen
            visible={splashVisible}
            onLayout={handleSplashLayout}
          />

        </View>
      </BottomSheetModalProvider>
    </SafeAreaProvider>
  );
}
