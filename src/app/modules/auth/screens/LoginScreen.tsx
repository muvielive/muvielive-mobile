import React, {
  useState,
} from 'react';

import {
  SafeAreaView,
  ScrollView,
  View,
  Text,
  ActivityIndicator,
  Alert,
  Image,
  useWindowDimensions,
  TouchableOpacity,
  Pressable,
} from 'react-native';
import { useNavigation } from "@react-navigation/native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Ionicons from "react-native-vector-icons/Ionicons";
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type {
  AuthStackParamList,
  UserStackParamList,
} from '../../../navigation/type';
import Logo from "../../../../../assets/logos/red-white-icon.png";
import Agreement from "../../../../../assets/icons/agreement.png";
import Google from "../../../../../assets/icons/google.png";
import Apple from "../../../../../assets/icons/apple.png";
import { useLogin } from '../hooks';

import FloatingInput from '../../../components/form/FloatingInput';
import GradButton from '../../../components/utils/GradButton';
import { useToast } from "../../../components/ui/ToastProvider";
import { getApiErrorMessage } from "../../../lib/utils";
import LinearGradient from 'react-native-linear-gradient';
import AppActivityIndicator from '../../../components/ui/AppActivityIndicator';

type HomeNavigationProp = NativeStackNavigationProp<AuthStackParamList>;

export function LoginScreen() {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<HomeNavigationProp>();

  const login = useLogin();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const toast = useToast();

  const handleLogin =
    async () => {
      if (!username.trim()) {
        toast.warning("Email or Phone No is required", {
          title: "Validation Error",
        });
        return;
      }

      if (!password.trim()) {
        toast.warning("Password is required", {
          title: "Validation Error",
        });
        return;
      }

      try {
        await login.mutateAsync({
          username,
          password,
        });

        navigation.navigate('Home');
      } catch (error: any) {
        const message =
          error?.response?.data?.message ??
          'Login failed';

        toast.error(
          getApiErrorMessage(error, "Login failed")
        );
      }
    };

  return (
    <SafeAreaView className="flex-1 bg-black pt-8">
      <ScrollView showsVerticalScrollIndicator={false}>
        <View
          className="flex-row justify-between pl-2"
          style={{
            paddingTop: insets.top + 1,
          }}
        >
          <View></View>
          <TouchableOpacity
            className="h-11 w-11 items-center justify-center rounded-full bg-white/20"
            onPress={() => navigation.navigate('Settings')}
          >
            <Ionicons
              name="close"
              size={28}
              color="#fff"
            />
          </TouchableOpacity>
        </View>
        <View className="flex-col items-center gap-1 px-6 pt-6">
          <Image
            source={Logo}
            resizeMode="contain"
            className="h-24 w-24"
          />

          <View className="items-center gap-3 mb-4">
            <Text className="text-white text-3xl font-bold">Continue with Email</Text>
            <Text className="text-white/70 text-center text-[1.3rem]">
              Enter your Email to sign in with an existing account or
              or create a new one.
            </Text>
          </View>
          <FloatingInput
            label="Email or Phone or Username"
            value={username}
            onChangeText={setUsername}
            containerClassName="w-full bg-black border border-white rounded-xl py-2 mb-1"
            inputClassName='px-4 py-3.5 text-base text-white'
          />
          <FloatingInput
            label="Password"
            secureTextEntry={true}
            showPasswordToggle
            value={password}
            onChangeText={setPassword}
            containerClassName="w-full bg-black border border-white rounded-xl py-2"
            inputClassName='px-4 py-3.5 text-base text-white'
          />

          {login.isPending ? (
            <AppActivityIndicator
              visible={login.isPending}
              fullScreen
              message="Signing in to your account..."
            />
          ) : (
            <View className="mt-3 flex-row gap-3">
              <Pressable
                className="h-14 flex-1 overflow-hidden rounded-lg"
                onPress={handleLogin}
              >
                <LinearGradient
                  colors={['#DD171E', '#FF323E']}
                  start={{ x: 0, y: 1 }}
                  end={{ x: 1, y: 0 }}
                  style={{
                    flex: 1,
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Text className="ml-2 font-bold text-xl text-white">
                    Sign In
                  </Text>
                </LinearGradient>
              </Pressable>
            </View>
          )}
          <View className="flex-row items-center justify-between w-full my-3">
            <Text></Text>
            <TouchableOpacity className="justify-end"
              onPress={() => navigation.navigate('ForgotPassword')}
            >
              <Text className="text-primary text-xl">Forgot Password?</Text>
            </TouchableOpacity>
          </View>
          <View className="flex-row items-center mx-8 gap-2">
            <View className="border border-white/20 w-full"></View>
            <Text className="text-white text-xl">Or</Text>
            <View className="border border-white/20 w-full"></View>
          </View>
          <View className="flex flex-row items-center justify-between gap-2">
          <TouchableOpacity
            className="flex-row items-center gap-2 my-3 p-[14px] bg-[#282626] rounded-xl"
            onPress={() => navigation.navigate('Register')}
          >
            <Image
              source={Google}
              resizeMode="contain"
              className="h-6 w-6"
            />
            <Text className="text-white text-lg font-bold">Login with Google</Text>
          </TouchableOpacity>
          <TouchableOpacity
            className="flex-row items-center gap-2 my-3 p-3.5 bg-[#282626] rounded-xl"
            onPress={() => navigation.navigate('Register')}
          >
            
            <Image
              source={Apple}
              resizeMode="contain"
              className="h-8 w-8 rounded-full"
            />
          
            <Text className="text-white text-lg font-bold">Login with Apple</Text>
          </TouchableOpacity>
          </View>
          <View className="flex-row items-center gap-2">
            <Text className="text-white text-xl">Don't have an account?</Text>
            <TouchableOpacity onPress={() => navigation.navigate('Register')}>
              <Text className="text-primary text-xl">Register</Text>
            </TouchableOpacity>
          </View>
          <View className="gap-3 mt-3 mb-5">
            <Image
              source={Agreement}
              resizeMode="contain"
              className="h-20 w-20"
            />
            <Text className='text-white text-[1.1rem]'>
              Your Muvie Live  Account information is used to allow
              you to sign in securely and  access your data.
              Muvie Live records certain data for security, support
              and reporting purposes. if you agree, Muvie Live may
              also use your Muvie Live Account to send you marketing
              emails and communications, including based on your
              use of Muvie Live services.
            </Text>
            <Text className="text-white">
              See how your data is managed...
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}