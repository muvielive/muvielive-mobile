import { HomeScreen } from '../modules/home/screens/HomeScreen';
import { SearchScreen } from '../modules/movie/screens/SearchScreen';
import { SideSettingScreen } from '../modules/auth/screens/SideSettingScreen';
import { EntryScreen } from '../modules/market/screens/EntryScreen';
import { LiveAuctionsScreen } from '../modules/market/screens/LiveAuctionsScreen';
import { ProfileScreen } from '../modules/user/screens/ProfileScreen';
import { CategoriesScreen } from '../modules/market/screens/buyer/CategoriesScreen';
import { SellerDashboardScreen } from '../modules/market/screens/seller/SellerDashboardScreen';

export const SharedScreens = [
  {
    name: 'Home',
    component: HomeScreen,
    options: { headerShown: false },
  },
  {
    name: 'Search',
    component: SearchScreen,
    options: { headerShown: false },
  },
  {
    name: 'Settings',
    component: SideSettingScreen,
    options: {},
  },
  {
    name: 'MarketEntry',
    component: EntryScreen,
    options: { headerShown: false },
  },
  {
    name: 'LiveAuctions',
    component: LiveAuctionsScreen,
    options: { headerShown: false },
  },
  {
    name: "Profile",
    component: ProfileScreen,
    options: { headerShown: false }
  },
  {
    name: "MarketCategories",
    component: CategoriesScreen,
    options: { headerShown: false }
  },
  {
    name: "SellerDashboard",
    component: SellerDashboardScreen,
    options: { headerShown: false }
  }
] as const;