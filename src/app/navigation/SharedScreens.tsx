import { HomeScreen } from '../modules/home/screens/HomeScreen';
import { SearchScreen } from '../modules/home/screens/SearchScreen';
import { SideSettingScreen } from '../modules/auth/screens/SideSettingScreen';
import { EntryScreen } from '../modules/market/screens/EntryScreen';
import { LiveAuctionsScreen } from '../modules/market/screens/LiveAuctionsScreen';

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
] as const;