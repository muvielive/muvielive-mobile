import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { MovieScreen } from '../modules/movie/screens/MovieScreen';
import { CastScreen } from '../modules/movie/screens/CastScreen';
import { MovieStreamScreen } from '../modules/movie/screens/MovieStreamScreen';
import { MovieLibraryScreen } from '../modules/movie/screens/MovieLibraryScreen';
import { SharedScreens } from './SharedScreens';

import type { UserStackParamList } from './type';
import { WalletScreen } from '../modules/user/screens/WalletScreen';
import { TopupScreen } from '../modules/user/screens/TopupScreen';
import { ProfileScreen } from '../modules/user/screens/ProfileScreen';
import { ProfilePictureScreen } from '../modules/user/screens/ProfilePictureScreen';
import { CategoriesScreen } from '../modules/market/screens/CategoriesScreen';

const Stack = createNativeStackNavigator<UserStackParamList>();

export function MainNavigator() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: '#000' },
        headerTintColor: '#fff',
        headerTitleAlign: 'center',
        headerTitleStyle: { fontWeight: 'bold' },
      }}
    >
      {SharedScreens.map(screen => (
        <Stack.Screen
          key={screen.name}
          name={screen.name}
          component={screen.component}
          options={screen.options}
        />
      ))}

      <Stack.Screen
        name="Movie"
        component={MovieScreen}
        options={{ headerShown: false }}
      />

      <Stack.Screen
        name="Cast"
        component={CastScreen}
        options={{ headerShown: false }}
      />

      <Stack.Screen
        name="MovieStream"
        component={MovieStreamScreen}
        options={{ headerShown: false }}
      />

      <Stack.Screen
        name="Wallet"
        component={WalletScreen}
        options={{ headerShown: false }}
      />

      <Stack.Screen
        name="Topup"
        component={TopupScreen}
        options={{ headerShown: false }}
      />

      <Stack.Screen
        name="Library"
        component={MovieLibraryScreen}
        options={{ headerShown: false }}
      />

      <Stack.Screen
        name="Profile"
        component={ProfileScreen}
        options={{ headerShown: false }}
      />

      <Stack.Screen
        name="ProfilePicture"
        component={ProfilePictureScreen}
        options={{ headerShown: false }}
      />

      <Stack.Screen
        name="MarketCategories"
        component={CategoriesScreen}
        options={{ headerShown: false }}
      />
    </Stack.Navigator>
  );
}
