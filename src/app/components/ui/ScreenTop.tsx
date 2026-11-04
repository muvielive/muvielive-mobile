import React from 'react';
import {
  Image,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from 'react-native';

import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { AuthStackParamList } from '../../navigation/type';

import Ionicons from 'react-native-vector-icons/Ionicons';
import MaterialCommunityIcons from '@react-native-vector-icons/material-design-icons';

import Logo from '../../../../assets/logos/red-white.png';
// Replace with the path to your centered/scrolled logo.
import ScrolledLogo from '../../../../assets/logos/red-white-icon.png';

import { useAuthStore } from '../../modules/auth/store/auth.store';
import { getInitials } from '../../lib/utils';

type HomeNavigationProp = NativeStackNavigationProp<AuthStackParamList, "Settings">;

interface ScreenTopProps {
  compact?: boolean;
}

export default function ScreenTop({
  compact = false,
}: ScreenTopProps) {
  const authenticated = useAuthStore(state => state.authenticated);
  const user = useAuthStore(state => state.user);
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<HomeNavigationProp>();

  return (
    <View
      style={[
        styles.header,
        {
          paddingTop: insets.top,
          height: insets.top + 60,
          backgroundColor: compact ? '#000000' : 'transparent',
        },
      ]}
    >
      <View style={styles.row}>
        {!compact ? (
          <Image
            source={Logo}
            resizeMode="contain"
            style={styles.originalLogo}
          />
        ) : (
          <View style={styles.logoPlaceholder} />
        )}

        {compact && (
          <View pointerEvents="none" style={styles.centeredLogo}>
            <Image
              source={ScrolledLogo}
              resizeMode="contain"
              style={styles.scrolledLogo}
            />
          </View>
        )}

        <View style={styles.actions}>
          <TouchableOpacity
            className="h-11 w-11 items-center justify-center rounded-full bg-white/15"
            onPress={() => navigation.navigate('Settings')}
          >
            <Ionicons name="volume-mute" size={26} color="#fff" />
          </TouchableOpacity>

          <TouchableOpacity
            className="h-11 w-11 items-center justify-center rounded-full bg-white/15"
            onPress={() => {
                navigation.navigate('Settings')
            }}
          >
            {authenticated ? (
              <Text style={styles.initials}>
                {user ? getInitials(user.name) : ''}
              </Text>
            ) : (
              <Ionicons name="person" size={20} color="#fff" />
            )}
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 100,
    elevation: 10,
  },
  row: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingRight: 12,
    paddingLeft: 6
  },
  originalLogo: {
    width: 144,
    height: 48,
  },
  logoPlaceholder: {
    width: 36,
  },
  centeredLogo: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrolledLogo: {
    width: 120,
    height: 42,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  initials: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
});