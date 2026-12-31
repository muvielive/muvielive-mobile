import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { LoginScreen } from '../modules/auth/screens/LoginScreen';
import { RegisterScreen } from '../modules/auth/screens/RegisterScreen';
import { ForgotPasswordScreen } from '../modules/auth/screens/ForgotPasswordScreen';
import { SharedScreens } from './SharedScreens';

import type { AuthStackParamList } from './type';
import { VerificationScreen } from '../modules/auth/screens/VerificationScreen';
import { MovieLibraryScreen } from '../modules/movie/screens/MovieLibraryScreen';
import { ProfileScreen } from '../modules/user/screens/ProfileScreen';
import { CategoriesScreen } from '../modules/market/screens/buyer/CategoriesScreen';
import { SellerDashboardScreen } from '../modules/market/screens/seller/SellerDashboardScreen';

const Stack = createNativeStackNavigator<AuthStackParamList>();

interface AuthNavigatorProps {
  initialRouteName?: keyof AuthStackParamList;
}

export function AuthNavigator({
  initialRouteName = 'Home',
}: AuthNavigatorProps) {
  return (
    <Stack.Navigator
      initialRouteName={initialRouteName}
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
        name="Login"
        component={LoginScreen}
        options={{ headerShown: false }}
      />

      <Stack.Screen
        name="Register"
        component={RegisterScreen}
        options={{ headerShown: false }}
      />

      <Stack.Screen
        name="ForgotPassword"
        component={ForgotPasswordScreen}
        options={{ headerShown: false }}
      />

      <Stack.Screen
        name="Verify"
        component={VerificationScreen}
        options={{ headerShown: false }}
      />

      <Stack.Screen
        name="Library"
        component={MovieLibraryScreen}
        options={{ headerShown: false }}
      />

      {/* <Stack.Screen
        name="Profile"
        component={ProfileScreen}
        options={{ headerShown: false }}
      />

      <Stack.Screen
        name="MarketCategories"
        component={CategoriesScreen}
        options={{ headerShown: false }}
      />

      <Stack.Screen
        name="SellerDashboard"
        component={SellerDashboardScreen}
        options={{ headerShown: false }}
      /> */}
    </Stack.Navigator>
  );
}