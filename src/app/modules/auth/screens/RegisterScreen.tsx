import React, {
  useState,
} from 'react';

import {
  SafeAreaView,
  ScrollView,
  View,
  Text,
  TextInput,
  ActivityIndicator,
  StyleSheet,
  Image,
  useWindowDimensions,
  TouchableOpacity,
  Pressable,
} from 'react-native';
import { useNavigation } from "@react-navigation/native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Ionicons from "react-native-vector-icons/Ionicons";

import Logo from "../../../../../assets/logos/red-white-icon.png";
import Agreement from "../../../../../assets/icons/agreement.png";
import { useLogin, useRegister } from '../hooks';
import Input from '../../../components/form/Input';
import FloatingInput from '../../../components/form/FloatingInput';
import Alert from '../../../components/ui/Alert';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AuthStackParamList } from '../../../navigation/type';
import SelectDropdown from '../../../components/form/SelectDropdown';
import AppActivityIndicator from '../../../components/ui/AppActivityIndicator';
import LinearGradient from 'react-native-linear-gradient';
import { useCountries } from '../../location/hooks/useCountry';
import { useCities } from '../../location/hooks/useCity';
import { getApiErrorMessage, isAlpha, validatePassword } from '../../../lib/utils';
import { ResponseNotifier } from '../../../components/ui/ResponseNotifier';
import type { ResponseType } from '../../../components/ui/ResponseNotifier';

type HomeNavigationProp = NativeStackNavigationProp<AuthStackParamList>;

export function RegisterScreen() {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<HomeNavigationProp>();

  const register = useRegister();
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [country, setCountry] = useState('');
  const [city, setCity] = useState('');
  const [referralCode, setReferralCode] = useState('');
  const [passwordError, setPasswordError] = useState(false);
  const [passwordErrorMsg, setPasswordErrorMsg] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState('');
  const [confirmPasswordError, setConfirmPasswordError] = useState('');
  const [confirmPasswordSuccess, setConfirmPasswordSuccess] = useState('');
  const [usernameErrorMsg, setUsernameErrorMsg] = useState('');
  const [alert, setAlert] = useState<{
    title: string;
    message: string;
    showConfirm: boolean;
  } | null>(null);
  const {
    countries,
    isLoading: isLoadingCountries,
    isError: isCountriesError,
  } = useCountries(1, 300);
  const {
    cities,
    isLoading: isLoadingCities,
    isError: isCitiesError,
  } = useCities(country);
  const [notifier, setNotifier] = useState<{
    visible: boolean;
    type: ResponseType;
    title: string;
    message: string;
  }>({
    visible: false,
    type: 'info',
    title: '',
    message: '',
  });

  const showNotifier = (
    type: ResponseType,
    title: string,
    message: string,
  ) => {
    setNotifier({ visible: true, type, title, message });
  };

  function handlePassword(password: string) {
    const valPassword = validatePassword(password);
    const isValid = valPassword.isValid;
    const message = valPassword.message;
    if (!isValid) {
      setPasswordError(true);
      setPasswordErrorMsg(message)
      setPasswordSuccess('')
    } else {
      setPasswordError(false);
      setPasswordSuccess(message)
      setPasswordErrorMsg('')
    }
  }

  function handleConfirmPassword(confirmPassword: string) {

    if (password.trim() !== confirmPassword) {
      setConfirmPasswordError('Password and confirmation password mismatch.');
      setConfirmPasswordSuccess('')
    } else {
      setConfirmPasswordError('');
      setConfirmPasswordSuccess('Password match')
    }
  }

  function handleUsername(username: string) {
    if (username && username.length < 3) {
      setUsernameErrorMsg('Username must be at least 3 characters');
      return;
    }
    
    if (!isAlpha(username)) {
      setUsernameErrorMsg('Username must only contain letters and number');
      return;
    } 

    setUsernameErrorMsg('');
    setUsernameErrorMsg('');
  }

  function showAlert(title: string, message: string, showConfirm: boolean) {
    setAlert({ title, message, showConfirm });
  }


  const handleRegister =
    async () => {
      if (!name.trim()) {
        showAlert(
          'Name is required!',
          'Please provide your full name.',
          true
        );
        return;
      }
      if (!email.trim()) {
        showAlert(
          'Email is required!',
          'Please provide your email address',
          true
        );
        return;
      }

      const validPassword = validatePassword(password);
      const isValid = validPassword.isValid;
      const message = validPassword.message;

      if (!isValid) {
        showAlert(
          'Password Error',
          message,
          true
        )
        return;
      }

      try {
        await register.mutateAsync({
          name,
          username,
          email,
          phone,
          password,
          confirm_password: confirmPassword,
          city_id: city.replace(/^'|'$/g, ''),
          referral_code: referralCode.replace(/^'|'$/g, ''),
        });
        showNotifier(
          'success',
          'Account Created',
          'Your account has been created successfully. Kindly check your email for verification code.',
        );

      } catch (error: any) {
        const message =
          getApiErrorMessage(error, "Registration failed") ??
          'Register failed';

        showAlert(
          'Registration Error',
          message,
          true
        );
      }
    };

  return (
    <SafeAreaView className="flex-1 bg-black pt-4">
      <ScrollView showsVerticalScrollIndicator={false}>
        <View
          className="flex-row justify-between pl-2"
          style={{
            paddingTop: insets.top + 1,
          }}
        >
          <View></View>
          <TouchableOpacity
            className="h-10 w-10 items-center justify-center rounded-full bg-white/20"
            onPress={() => navigation.navigate('Login')}
          >
            <Ionicons
              name="close"
              size={24}
              color="#fff"
            />
          </TouchableOpacity>
        </View>
        <View className="flex-col items-center gap-1 px-6 pt-3">
          <Image
            source={Logo}
            resizeMode="contain"
            className="h-20 w-20"
          />
          <View className="items-center gap-3 mb-4 mt-2">
            <Text className="text-white text-3xl font-bold">Create New Account</Text>
            <Text className="text-white text-center text-[1.3rem]">
              Enter your details to create a new account.
            </Text>
          </View>
          <View className="mb-2">
            <View className="flex-row items-center justify-between gap-2">
              <FloatingInput
                label="Full Name"
                value={name}
                onChangeText={setName}
                containerClassName="w-1/2 bg-black border border-white/70 rounded-xl py-2"
                inputClassName='px-4 py-3.5 text-base text-white'
              />

              <FloatingInput
                label="Username"
                value={username}
                onChangeText={(username) => {
                  setUsername(username);
                  handleUsername(username)
                }}
                containerClassName="w-1/2 bg-black border border-white/70 rounded-xl py-2"
                inputClassName='px-4 py-3.5 text-base text-white'
              />
            </View>
            {usernameErrorMsg &&
              <View className="flex-row items-center justify-between mt-1">
                <View className="w-1/2"></View>
                <View className="w-1/2">
                  <Text className="text-red-500 px-2 text-sm">{usernameErrorMsg}</Text>
                </View>
              </View>
            }
          </View>
          <View className="flex-row items-center justify-between gap-2 mb-2">

            <SelectDropdown
              placeholder="Country"
              modalTitle="Select your country"
              options={countries}
              value={country}
              onChange={(selectedCountryId) => {
                setCountry(selectedCountryId);
                setCity('');
              }}
              searchable
              searchPlaceholder="Search countries"
              emptyMessage={
                isLoadingCountries
                  ? 'Loading countries...'
                  : isCountriesError
                    ? 'Unable to load countries'
                    : 'No countries found'
              }
              containerClass="w-1/2"
            />

            <SelectDropdown
              placeholder="City"
              modalTitle="Select your city"
              options={cities.map(({ id, name: cityName }) => ({
                label: cityName,
                value: id,
              }))}
              value={city}
              onChange={setCity}
              searchable
              searchPlaceholder="Search cities"
              emptyMessage={
                !country
                  ? 'Select a country first'
                  : isLoadingCities
                    ? 'Loading cities...'
                    : isCitiesError
                      ? 'Unable to load cities'
                      : 'No cities found'
              }
              disabled={!country || isLoadingCities}
              containerClass="w-1/2"
            />
          </View>

          <FloatingInput
            label="Email"
            value={email}
            onChangeText={setEmail}
            containerClassName="w-full bg-black border border-white/70 rounded-xl py-2 mb-2"
            inputClassName='px-4 py-3.5 text-base text-white'
          />
          <FloatingInput
            label="Phone Number"
            value={phone}
            onChangeText={setPhone}
            containerClassName="w-full bg-black border border-white/70 rounded-xl py-2 mb-2"
            inputClassName='px-4 py-3.5 text-base text-white'
          />
          <View className="w-full mb-2">
            <FloatingInput
              label="Password"
              secureTextEntry={true}
              showPasswordToggle
              value={password}
              onChangeText={(password) => {
                setPassword(password);
                handlePassword(password);
              }}
              containerClassName="w-full bg-black border border-white/70 rounded-xl py-2 mb-1"
              inputClassName='px-4 py-3.5 text-base text-white'
            />
            {passwordError &&
              <Text className="text-primary/50 px-2 text-sm">{passwordErrorMsg}</Text>
            }
            {passwordSuccess &&
              <Text className="text-success px-2 text-sm">{passwordSuccess}</Text>
            }
          </View>
          <View className="w-full mb-2">
            <FloatingInput
              label="Confirm Password"
              secureTextEntry={true}
              showPasswordToggle
              value={confirmPassword}
              onChangeText={(confirmPassword) => {
                setConfirmPassword(confirmPassword);
                handleConfirmPassword(confirmPassword);
              }}
              containerClassName="w-full bg-black border border-white/70 rounded-xl py-2 mb-1"
              inputClassName='px-4 py-3.5 text-base text-white'
            />
            {confirmPasswordError &&
              <Text className="text-primary/90 px-2 text-sm">{confirmPasswordError}</Text>
            }
            {confirmPasswordSuccess &&
              <Text className="text-success/90 px-2 text-sm">{confirmPasswordSuccess}</Text>
            }
          </View>
          <FloatingInput
            label="Referral Code"
            value={referralCode}
            onChangeText={setReferralCode}
            containerClassName="w-full bg-black border border-white/70 rounded-xl py-2 mb-2"
            inputClassName='px-4 py-3.5 text-base text-white'
          />


          {register.isPending ? (
            <AppActivityIndicator
              visible={register.isPending}
              fullScreen
              message="Creating your account..."
            />
          ) : (
            <View className="mt-3 flex-row gap-3">
              <Pressable
                className="h-14 flex-1 overflow-hidden rounded-lg"
                onPress={handleRegister}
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
                    Sign Up
                  </Text>
                </LinearGradient>
              </Pressable>
            </View>
          )}

          <View className="flex-row items-center gap-2 mt-2">
            <Text className="text-white text-xl">Already have an account?</Text>
            <TouchableOpacity onPress={() => navigation.navigate('Login')}>
              <Text className="text-primary text-xl">Login</Text>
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
      <Alert
        visible={alert !== null}
        title={alert?.title}
        message={alert?.message}
        showConfirm={true}
        onClose={() => setAlert(null)}
        onConfirm={() => setAlert(null)}
      />
      <ResponseNotifier
        visible={notifier.visible}
        type={notifier.type}
        title={notifier.title}
        message={notifier.message}
        onClose={() =>
          setNotifier(previous => ({
            ...previous,
            visible: false,
          }))
        }
      />
    </SafeAreaView>
  );
}
