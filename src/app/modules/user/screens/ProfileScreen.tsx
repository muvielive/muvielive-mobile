import React, { useState, useEffect } from 'react';

import {
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  View,
  Text,
  Image,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Ionicons from 'react-native-vector-icons/Ionicons';

import { useAuthStore } from '../../auth/store/auth.store';
import type { AppStackParamList } from '../../../navigation/type';
import { useLogout } from '../../auth/hooks';
import { currentYear, formatDate, getInitials, toInteger } from '../../../lib/utils';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { ScreenTopCenter } from '../../../components/ui/ScreenTopCenter';
import { NameModal } from '../components/profile/NameModal';
import { GenderModal } from '../components/profile/GenderModal';
import { EmailModal } from '../components/profile/EmailModal';
import { PhoneModal } from '../components/profile/PhoneModal';
import { BirthdayModal } from '../components/profile/BirthdayModal';
import { HomeAddressModal } from '../components/profile/HomeAddressModal';
import { ChangePasswordModal } from '../components/profile/ChangePasswordModal';
import { OfficeAddressModal } from '../components/profile/OfficeAddressModal';
import { LanguageModal } from '../components/profile/LanguageModal';
import { LocationModal } from '../components/profile/LocationModal';

type HomeNavigationProp = NativeStackNavigationProp<AppStackParamList>;

export function ProfileScreen() {
  const navigation = useNavigation<HomeNavigationProp>();
  const user = useAuthStore(state => state.user);
  const [avatarImageFailed, setAvatarImageFailed] = useState(false);
  const [openName, setOpenName] = useState(false);
  const [openGender, setOpenGender] = useState(false);
  const [openEmail, setOpenEmail] = useState(false);
  const [openPhone, setOpenPhone] = useState(false);
  const [openDob, setOpenDob] = useState(false);
  const [openPassword, setOpenPassword] = useState(false);
  const [openHomeAddess, setOpenHomeAddress] = useState(false);
  const [openOfficeAddress, setOpenOfficeAddress] = useState(false);
  const [openLocation, setOpenLocation] = useState(false);
  const [openLanguage, setOpenLanguage] = useState(false);
  const logout = useLogout();
  const [isLoggingOut, setIsLoggingOut] = React.useState(false);

  const handleLogout = () => {
    setIsLoggingOut(true);
    logout.mutate();
  };

  useEffect(() => {
    navigation.setOptions({
      headerLeft: () => (
        <TouchableOpacity
          onPress={() => navigation.navigate('Home')}
          className="bg-gray rounded-full h-12 w-12 flex items-center justify-center"
        >
          <Ionicons
            name="arrow-back-sharp" // Or "chevron-back" for an iOS style arrow
            size={28}
            color="#fff"
          />
        </TouchableOpacity>
      ),
    });
  }, [navigation]);

  useEffect(() => {
    setAvatarImageFailed(false);
  }, [user?.avatar_url]);

  return (
    <SafeAreaView className="flex-1 bg-black pt-12">
      <ScrollView showsVerticalScrollIndicator={false}>
        <ScreenTopCenter title="Account Settings" />
        <View className="flex-col gap-2">
          <View
            className="flex-row items-center justify-between bg-gray rounded-xl py-4 shadow-md mx-2 gap-5"
          >
            <TouchableOpacity
              className="flex-row items-center gap-4 mx-4"
              onPress={() => navigation.navigate('ProfilePicture')}
            >
              <Ionicons name="camera" size={28} color="#fff" />
              <Text className="text-primary text-xl">
                Profile Picture
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              className="relative h-14 w-14 mx-5 items-center justify-center rounded-full bg-white"
              onPress={() => navigation.navigate('ProfilePicture')}
            >
              {user?.avatar_url && !avatarImageFailed ? (
                <Image
                  source={{ uri: user.avatar_url }}
                  resizeMode="cover"
                  className="h-full w-full rounded-full"
                  onError={() => setAvatarImageFailed(true)}
                />
              ) : user ? (
                <Text className="text-black text-2xl font-bold">
                  {getInitials(user.name)}
                </Text>
              ) : (
                <Ionicons name="person" size={22} color="#fff" />
              )}
            </TouchableOpacity>
          </View>

          <View
            className="flex-row items-center justify-between bg-gray rounded-xl py-4 shadow-md mx-2 gap-5"
          >
            <View className="flex-row items-center gap-4 mx-4">
              <Ionicons name="card" size={28} color="#fff" />
              <TouchableOpacity className=""
                onPress={() => setOpenName(true)}
              >
                <Text className="text-primary text-xl">
                  Name
                </Text>
                <Text className="text-white text-md">
                  {user?.name}
                </Text>
              </TouchableOpacity>

            </View>
            <TouchableOpacity
              className="relative h-14 w-14 mx-3 items-center justify-center"
              onPress={() => setOpenName(true)}
            >
              <Ionicons name="pencil" size={22} color="#DD171E" />
            </TouchableOpacity>
            <NameModal
              visible={openName}
              setVisible={setOpenName}
            />
          </View>

          <View
            className="flex-row items-center justify-between bg-gray rounded-xl py-4 shadow-md mx-2 gap-5"
          >
            <View className="flex-row items-center gap-4 mx-4">
              <Ionicons name="person" size={28} color="#fff" />
              <TouchableOpacity className=""
                onPress={() => setOpenGender(true)}
              >
                <Text className="text-primary text-xl">
                  Gender
                </Text>
                {user?.gender ?
                  <Text className="text-white text-md">
                    {user?.gender}
                  </Text>
                  :
                  <Text className="text-white/50 text-md">
                    None
                  </Text>
                }
              </TouchableOpacity>

            </View>
            <TouchableOpacity
              className="relative h-14 w-14 mx-3 items-center justify-center"
              onPress={() => setOpenGender(true)}
            >
              <Ionicons name="pencil" size={22} color="#DD171E" />
            </TouchableOpacity>
            <GenderModal
              visible={openGender}
              setVisible={setOpenGender}
            />
          </View>

          <View
            className="flex-row items-center justify-between bg-gray rounded-xl py-4 shadow-md mx-2 gap-5"
          >
            <View className="flex-row items-center gap-4 mx-4">
              <Ionicons name="mail" size={28} color="#fff" />
              <TouchableOpacity className=""
                onPress={() => setOpenEmail(true)}
              >
                <Text className="text-primary text-xl">
                  Email
                </Text>

                <Text className="text-white text-md">
                  {user?.email}
                </Text>

              </TouchableOpacity>

            </View>
            <TouchableOpacity
              className="relative h-14 w-14 mx-3 items-center justify-center"
              onPress={() => setOpenEmail(true)}
            >
              <Ionicons name="pencil" size={22} color="#DD171E" />
            </TouchableOpacity>
            <EmailModal
              visible={openEmail}
              setVisible={setOpenEmail}
            />
          </View>

          <View
            className="flex-row items-center justify-between bg-gray rounded-xl py-4 shadow-md mx-2 gap-5"
          >
            <View className="flex-row items-center gap-4 mx-4">
              <Ionicons name="call" size={28} color="#fff" />
              <TouchableOpacity className=""
                onPress={() => setOpenPhone(true)}
              >
                <Text className="text-primary text-xl">
                  Phone
                </Text>

                <Text className="text-white text-md">
                  {user?.phone}
                </Text>

              </TouchableOpacity>

            </View>
            <TouchableOpacity
              className="relative h-14 w-14 mx-3 items-center justify-center"
              onPress={() => setOpenPhone(true)}
            >
              <Ionicons name="pencil" size={22} color="#DD171E" />
            </TouchableOpacity>
            <PhoneModal
              visible={openPhone}
              setVisible={setOpenPhone}
            />
          </View>

          <View
            className="flex-row items-center justify-between bg-gray rounded-xl py-4 shadow-md mx-2 gap-5"
          >
            <View className="flex-row items-center gap-4 mx-4">
              <Ionicons name="calendar" size={28} color="#fff" />
              <TouchableOpacity className=""
                onPress={() => setOpenDob(true)}
              >
                <View className="flex-row items-center gap-1">
                  <Text className="text-primary text-xl">
                    Birthday
                  </Text>
                  {
                    user?.who_can_see_dob === 'only-me' ?
                      <Ionicons name="lock-closed" size={14} color="#DD171E" />
                      :
                      user?.who_can_see_dob === 'anyone' ?
                        <Ionicons name="people" size={14} color="#DD171E" />
                        :
                        ''
                  }

                </View>
                {user?.dob ?
                  <Text className="text-white text-md">
                    {user.dob}
                  </Text>
                  :
                  <Text className="text-white/50 text-md">
                    None
                  </Text>
                }
              </TouchableOpacity>

            </View>
            <TouchableOpacity
              className="relative h-14 w-14 mx-3 items-center justify-center"
              onPress={() => setOpenDob(true)}
            >
              <Ionicons name="pencil" size={22} color="#DD171E" />
            </TouchableOpacity>
            <BirthdayModal
              visible={openDob}
              setVisible={setOpenDob}
            />
          </View>

          <View
            className="flex-row items-center justify-between bg-gray rounded-xl py-4 shadow-md mx-2 gap-5"
          >
            <View className="flex-row items-center gap-4 mx-4">
              <Ionicons name="lock-closed" size={28} color="#fff" />
              <TouchableOpacity className=""
                onPress={() => setOpenPassword(true)}
              >
                <Text className="text-primary text-xl">
                  Password
                </Text>
                {user?.password_changed_at ?
                  <Text className="text-white text-md">
                    Last changed {formatDate(user.password_changed_at)}
                  </Text>
                  :
                  <Text className="text-white/50 text-md">
                    Never changed
                  </Text>
                }
              </TouchableOpacity>

            </View>
            <TouchableOpacity
              className="relative h-14 w-14 mx-3 items-center justify-center"
              onPress={() => setOpenPassword(true)}
            >
              <Ionicons name="pencil" size={22} color="#DD171E" />
            </TouchableOpacity>
            <ChangePasswordModal
              visible={openPassword}
              setVisible={setOpenPassword}
            />
          </View>

          <View
            className="flex-row items-center justify-between bg-gray rounded-xl py-4 shadow-md mx-2 gap-5"
          >
            <View className="flex-row items-center gap-4 mx-4">
              <Ionicons name="home" size={28} color="#fff" />
              <TouchableOpacity className=""
                onPress={() => setOpenHomeAddress(true)}
              >
                <Text className="text-primary text-xl">
                  Home Address
                </Text>
                {user?.home_address ?
                  <Text className="text-white text-md">
                    {user.home_address}
                  </Text>
                  :
                  <Text className="text-white/50 text-md">
                    None
                  </Text>
                }
              </TouchableOpacity>

            </View>
            <TouchableOpacity
              className="relative h-14 w-14 mx-3 items-center justify-center"
              onPress={() => setOpenHomeAddress(true)}
            >
              <Ionicons name="pencil" size={22} color="#DD171E" />
            </TouchableOpacity>
            <HomeAddressModal
              visible={openHomeAddess}
              setVisible={setOpenHomeAddress}
            />
          </View>

          <View
            className="flex-row items-center justify-between bg-gray rounded-xl py-4 shadow-md mx-2 gap-5"
          >
            <View className="flex-row items-center gap-4 mx-4">
              <Ionicons name="briefcase" size={28} color="#fff" />
              <TouchableOpacity className=""
                onPress={() => setOpenOfficeAddress(true)}
              >
                <Text className="text-primary text-xl">
                  Office Address
                </Text>
                {user?.office_address ?
                  <Text className="text-white text-md">
                    {user.office_address}
                  </Text>
                  :
                  <Text className="text-white/50 text-md">
                    None
                  </Text>
                }
              </TouchableOpacity>

            </View>
            <TouchableOpacity
              className="relative h-14 w-14 mx-3 items-center justify-center"
              onPress={() => setOpenOfficeAddress(true)}
            >
              <Ionicons name="pencil" size={22} color="#DD171E" />
            </TouchableOpacity>
            <OfficeAddressModal
              visible={openOfficeAddress}
              setVisible={setOpenOfficeAddress}
            />
          </View>

          <View
            className="flex-row items-center justify-between bg-gray rounded-xl py-4 shadow-md mx-2 gap-5"
          >
            <View className="flex-row items-center gap-4 mx-4">
              <Ionicons name="earth-outline" size={28} color="#fff" />
              <TouchableOpacity
                className=""
                onPress={() => setOpenLocation(true)}
              >
                <Text className="text-primary text-xl">
                  Location
                </Text>
                {user?.country || user?.city ?
                  <Text className="text-white text-md">
                    {user.city && `${user?.city?.name}, `}{user.country && user?.country?.name}
                  </Text>
                  :
                  <Text className="text-white/50 text-md">
                    None
                  </Text>
                }
              </TouchableOpacity>

            </View>
            <TouchableOpacity
              className="relative h-14 w-14 mx-3 items-center justify-center"
              onPress={() => setOpenLocation(true)}
            >
              <Ionicons name="pencil" size={20} color="#DD171E" />
            </TouchableOpacity>
            <LocationModal
              visible={openLocation}
              setVisible={setOpenLocation}
            />
          </View>

          <View
            className="flex-row items-center justify-between bg-gray rounded-xl py-4 shadow-md mx-2 gap-5"
          >
            <View className="flex-row items-center gap-4 mx-4">
              <Ionicons name="globe-outline" size={28} color="#fff" />
              <TouchableOpacity
                className=""
                onPress={() => setOpenLanguage(true)}
              >
                <Text className="text-primary text-xl">
                  Language
                </Text>
                {user?.language ?
                  <Text className="text-white text-md">
                    {user.language.name}
                  </Text>
                  :
                  <Text className="text-white/50 text-md">
                    None
                  </Text>
                }
              </TouchableOpacity>

            </View>
            <TouchableOpacity
              className="relative h-14 w-14 mx-3 items-center justify-center"
              onPress={() => setOpenLanguage(true)}
            >
              <Ionicons name="pencil" size={20} color="#DD171E" />
            </TouchableOpacity>
            <LanguageModal
              visible={openLanguage}
              setVisible={setOpenLanguage}
            />
          </View>

          <View
            className="flex-row items-center justify-between bg-gray rounded-xl py-4 shadow-md mx-2 gap-5"
          >
            <View className="flex-row items-center gap-4 mx-4">
              <Ionicons name="log-out-outline" size={28} color="#dd171e" />
              <TouchableOpacity
                className="items-center gap-1"
                onPress={handleLogout}
                disabled={isLoggingOut}
              >
                <Text className="text-primary">
                  {isLoggingOut ? 'Signing out...' : 'Sign Out'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
          <View className="mb-16 px-8">
            <Text className="text-white/50 text-sm">
              Version 1.0.0 (464665) (093873)
            </Text>
            <Text className="text-white/50 text-sm">
              Copyright {currentYear()}. Muvie Live. All Rights Reserved.
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
