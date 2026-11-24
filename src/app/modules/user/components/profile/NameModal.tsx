import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';

import BorderlessInput from '../../../../components/form/BorderlessInput';
import Alert from '../../../../components/ui/Alert';
import Modal from '../../../../components/ui/Modal';
import ResponseNotifier from '../../../../components/ui/ResponseNotifier';
import { getApiErrorMessage2 } from '../../../../lib/utils';
import { useAuthStore } from '../../../auth/store/auth.store';
import { useProfile } from '../../hooks';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { Divider } from '../../../../components/utils/Divider';

interface Props {
  visible: boolean;
  setVisible: (visible: boolean) => void;
}

export function NameModal({ visible, setVisible }: Props) {
  const user = useAuthStore(state => state.user);
  const [name, setName] = useState(user?.name ?? '');
  const [username, setUsername] = useState(user?.username ?? '');
  const [nameError, setNameError] = useState('');
  const [usernameError, setUsernameError] = useState('');
  const [alert, setAlert] = useState<{ title: string; message: string } | null>(
    null,
  );
  const [successMessage, setSuccessMessage] = useState('');
  const [successVisible, setSuccessVisible] = useState(false);
  const profile = useProfile();

  useEffect(() => {
    if (visible) {
      const currentUser = useAuthStore.getState().user;
      setName(currentUser?.name ?? '');
      setUsername(currentUser?.username ?? '');
      setNameError('');
      setUsernameError('');
    }
  }, [visible]);

  const hasChanges =
    name.trim() !== (user?.name ?? '') ||
    username.trim() !== (user?.username ?? '');

  const validateName = (value: string) => {
    const trimmedName = value.trim();
    if (!trimmedName) {
      return 'Name cannot be empty.';
    }
    if (trimmedName.length > 60) {
      return 'Name must be 60 characters or fewer.';
    }
    return '';
  };

  const validateUsername = (value: string) => {
    const trimmedUsername = value.trim();
    if (!trimmedUsername) {
      return 'Username cannot be empty.';
    }
    if (trimmedUsername.length < 3) {
      return 'Username must contain at least 3 characters.';
    }
    if (trimmedUsername.length > 30) {
      return 'Username must be 30 characters or fewer.';
    }
    if (!/^[a-zA-Z0-9]+$/.test(trimmedUsername)) {
      return 'Username must contain only letters and numbers.';
    }
    return '';
  };

  const saveProfile = async () => {
    const nextName = name.trim();
    const nextUsername = username.trim();
    const nextNameError = validateName(name);
    const nextUsernameError = validateUsername(username);

    setNameError(nextNameError);
    setUsernameError(nextUsernameError);

    if (nextNameError || nextUsernameError || !hasChanges) {
      return;
    }

    const nameChanged = nextName !== (user?.name ?? '');
    const usernameChanged = nextUsername !== (user?.username ?? '');

    try {
      if (nameChanged) {
        await profile.mutateAsync({
          fieldName: 'name',
          fieldValue: nextName,
        });
      }

      if (usernameChanged) {
        await profile.mutateAsync({
          fieldName: 'username',
          fieldValue: nextUsername,
        });
      }

      const updatedFields = [
        nameChanged ? 'name' : '',
        usernameChanged ? 'username' : '',
      ]
        .filter(Boolean)
        .join(' and ');

      const verb = nameChanged && usernameChanged ? 'have' : 'has';
      setSuccessMessage(`Your ${updatedFields} ${verb} been updated.`);
      setSuccessVisible(true);
      setVisible(false);
    } catch (error: unknown) {
      setAlert({
        title: 'Profile update failed',
        message:
          getApiErrorMessage2(error, 'Please try again in a moment.') ??
          'Please try again in a moment.',
      });
    }
  };

  return (
    <>
      <Modal
        visible={visible}
        onClose={() => setVisible(false)}
        position="top"
        height="50%"
        backgroundColor="#00000000"
        showCloseButton={false}
        spaceUp={100}
        backdropOpacity={1}
      >
        <View className="flex-1 mt-8">
          <View className="px-5 py-6 bg-[#1C1C1E] rounded-2xl">
          <View className="flex-row items-center justify-between pr-4">
            <BorderlessInput
              label="Name"
              value={name}
              onChangeText={value => {
                setName(value);
                setNameError(validateName(value));
              }}
              error={nameError}
              containerClassName="mb-5"
              inputClassName="text-base"
              placeholder="Your name"
              autoCapitalize="words"
              autoCorrect={false}
              maxLength={60}
              returnKeyType="next"
              accessibilityLabel="Name"
            />
            <Ionicons name="chevron-forward" size={24} color="#fff" />
          </View>
          <Divider /> 
          <View className="flex-row items-center justify-between pr-4">
            <BorderlessInput
              label="Username"
              value={username}
              onChangeText={value => {
                setUsername(value);
                setUsernameError(validateUsername(value));
              }}
              error={usernameError}
              inputClassName="text-base"
              placeholder="Your username"
              autoCapitalize="none"
              autoCorrect={false}
              maxLength={30}
              returnKeyType="done"
              accessibilityLabel="Username"
            />
            <Ionicons name="chevron-forward" size={24} color="#fff" />
          </View>

          <View className="mt-5 items-start py-4 pr-12">
            <Text className="text-xl text-white">Who can see your name</Text>
            <View className="flex-row gap-4">
              <Ionicons name="people-outline" size={28} color="#fff" />
              <Text className="text-md leading-5 text-white">
                Anyone can see this info when they communicate with you or view the
                content you create on <Text className="text-primary">Muvie Live</Text>.
              </Text>
            </View>
          </View>
          </View>

          <View className="mt-auto flex-row gap-3 pt-4">
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Save profile details"
              accessibilityState={{
                disabled: profile.isPending || !hasChanges,
                busy: profile.isPending,
              }}
              className={`h-12 flex-1 overflow-hidden rounded-full ${profile.isPending || !hasChanges ? 'opacity-50' : ''
                }`}
              disabled={profile.isPending || !hasChanges}
              onPress={saveProfile}
            >
              <LinearGradient
                colors={['#DD171E', '#FF323E']}
                start={{ x: 0, y: 1 }}
                end={{ x: 1, y: 0 }}
                style={styles.gradient}
              >
                {profile.isPending ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <Text className="font-bold text-base text-white">Update</Text>
                )}
              </LinearGradient>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              className="h-12 flex-1 items-center justify-center rounded-full bg-white/10"
              disabled={profile.isPending}
              onPress={() => setVisible(false)}
            >
              <Text className="font-semibold text-base text-white">Cancel</Text>
            </Pressable>
          </View>
        </View>
      </Modal>

      <Alert
        visible={alert !== null}
        title={alert?.title}
        message={alert?.message}
        showConfirm
        onClose={() => setAlert(null)}
        onConfirm={() => setAlert(null)}
      />

      <ResponseNotifier
        visible={successVisible}
        type="success"
        title="Profile updated"
        message={successMessage}
        onClose={() => setSuccessVisible(false)}
      />
    </>
  );
}

const styles = StyleSheet.create({
  gradient: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
