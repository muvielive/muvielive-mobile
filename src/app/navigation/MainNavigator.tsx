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
import { CategoriesScreen } from '../modules/market/screens/buyer/CategoriesScreen';
import { SubCategoriesScreen } from '../modules/market/screens/buyer/SubCategoriesScreen';
import { ListingsScreen } from '../modules/market/screens/buyer/ListingsScreen';
import { SellerDashboardScreen } from '../modules/market/screens/seller/SellerDashboardScreen';
import { CreateListingScreen } from '../modules/market/screens/seller/CreateListingScreen';
import { CreateListingWithCatScreen } from '../modules/market/screens/seller/CreateListingWithCatScreen';
import { CreateListingWithSubCatScreen } from '../modules/market/screens/seller/CreatelistingWithSubCatScreen';
import { SellerListingsScreen } from '../modules/market/screens/seller/SellerListingsScreen';
import { SellerListingScreen } from '../modules/market/screens/seller/SellerListingScreen';
import { EditListingScreen } from '../modules/market/screens/seller/EditListingScreen';
import { ListingScreen } from '../modules/market/screens/buyer/ListingScreen';
import { SellerProfileScreen } from '../modules/market/screens/buyer/SellerProfileScreen';
import { SellerReviewsScreen } from '../modules/market/screens/buyer/SellerReviewsScreen';
import { LoginScreen } from '../modules/auth/screens/LoginScreen';
import { JobServiceCategoriesScreen } from '../modules/market/screens/buyer/JobServiceCategoriesScreen';
import { SavedListingsScreen } from '../modules/market/screens/buyer/SavedListingsScreen';
import { MarketInboxScreen } from '../modules/chat/screens/MarketInboxScreen';
import ChatScreen from '../modules/chat/screens/ChatScreen';

const Stack = createNativeStackNavigator<UserStackParamList>();

interface Props {
  initialRouteName?: keyof UserStackParamList;
}

export function MainNavigator({ initialRouteName = 'Home' }: Props) {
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

      {/* <Stack.Screen
        name="Profile"
        component={ProfileScreen}
        options={{ headerShown: false }}
      /> */}

      <Stack.Screen
        name="ProfilePicture"
        component={ProfilePictureScreen}
        options={{ headerShown: false }}
      />

      {/* <Stack.Screen
        name="MarketCategories"
        component={CategoriesScreen}
        options={{ headerShown: false }}
      /> */}

      <Stack.Screen
        name="MarketSubCategories"
        component={SubCategoriesScreen}
        options={{ headerShown: false }}
      />

      <Stack.Screen
        name="MarketJobServiceCategories"
        component={JobServiceCategoriesScreen}
        options={{ headerShown: false }}
      />

      <Stack.Screen
        name="MarketListings"
        component={ListingsScreen}
        options={{ headerShown: false }}
      />

      <Stack.Screen
        name="MarketListing"
        component={ListingScreen}
        options={{ headerShown: false }}
      />

      <Stack.Screen
        name="CreateMarketListing"
        component={CreateListingScreen}
        options={{ headerShown: false }}
      />

      <Stack.Screen
        name="CreateMarketListingWithCat"
        component={CreateListingWithCatScreen}
        options={{ headerShown: false }}
      />

      <Stack.Screen
        name="CreateMarketListingWithSubCat"
        component={CreateListingWithSubCatScreen}
        options={{ headerShown: false }}
      />

      <Stack.Screen
        name="SellerMarketListings"
        component={SellerListingsScreen}
        options={{ headerShown: false }}
      />

      <Stack.Screen
        name="SellerMarketListing"
        component={SellerListingScreen}
        options={{ headerShown: false }}
      />

      <Stack.Screen
        name="EditMarketListing"
        component={EditListingScreen}
        options={{ headerShown: false }}
      />

      <Stack.Screen
        name="MarketSeller"
        component={SellerProfileScreen}
        options={{ headerShown: false }}
      />

      <Stack.Screen
        name="MarketSellerReviews"
        component={SellerReviewsScreen}
        options={{ headerShown: false }}
      />

      <Stack.Screen
        name="MarketSavedListings"
        component={SavedListingsScreen}
        options={{ headerShown: false }}
      />

      <Stack.Screen
        name="ChatInbox"
        component={MarketInboxScreen}
        options={{ headerShown: false }}
      />

      <Stack.Screen
        name="ChatMessage"
        component={ChatScreen}
        options={{ headerShown: false }}
      />
    </Stack.Navigator>
  );
}
