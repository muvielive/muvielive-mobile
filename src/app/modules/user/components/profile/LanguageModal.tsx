import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Pressable,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';

import Alert from '../../../../components/ui/Alert';
import Modal from '../../../../components/ui/Modal';
import ResponseNotifier from '../../../../components/ui/ResponseNotifier';
import { getApiErrorMessage2 } from '../../../../lib/utils';
import { useAuthStore } from '../../../auth/store/auth.store';
import { useProfile } from '../../hooks';
import SelectDropdown from '../../../../components/form/SelectDropdown';
import { useLanguage } from '../../../location/hooks/useLanguage';

interface Props {
    visible: boolean;
    setVisible: (visible: boolean) => void;
}

export function LanguageModal({ visible, setVisible }: Props) {
    const user = useAuthStore(state => state.user);
    const [language, setLanguage] = useState(user?.language_id ??'');
    const [alert, setAlert] = useState<{ title: string; message: string } | null>(
        null,
    );
    const [successMessage, setSuccessMessage] = useState('');
    const [successVisible, setSuccessVisible] = useState(false);
    const profile = useProfile();
      const {
        languages,
        isLoading: isLoadingLanguages,
        isError: isLanguagesError,
      } = useLanguage();

    useEffect(() => {
        if (visible) {
            const currentUser = useAuthStore.getState().user;
            setLanguage(currentUser?.language_id ?? '');
        }
    }, [visible]);

    const currentLanguage = user?.language?.id ?? '';
    const hasChanges = language !== currentLanguage

    const saveProfile = async () => {
        const nextLanguage = language;

        if (!hasChanges) {
            return;
        }

        const languageChanged = nextLanguage !== currentLanguage;

        try {
            if (languageChanged) {
                await profile.mutateAsync({
                    fieldName: 'language',
                    fieldValue: nextLanguage,
                });
            }

            const updatedFields = [
                languageChanged ? 'language' : ''
            ]
                .filter(Boolean)
                .join(' and ');

            const verb = 'has';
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
                height="55%"
                backgroundColor="#00000000"
                showCloseButton={false}
                spaceUp={80}
            >
                <View className="flex-1 mt-8 gap-6">
                    <Text className="text-white text-xl">Your preferred language or other languages you may preferred.</Text>
                    <Text className="text-primary text-xl">Preferred language</Text>
                    <View className="p-5 bg-[#1C1C1E] rounded-2xl">
                        <SelectDropdown
                            placeholder="Preferred Language"
                            modalTitle="Select your preferred language"
                            options={languages}
                            value={language}
                            onChange={(selectedLanguage) => {
                                setLanguage(selectedLanguage);
                            }}
                            searchable
                            searchPlaceholder="Search languages"
                            emptyMessage={
                                isLoadingLanguages
                                    ? 'Loading languages...'
                                    : isLanguagesError
                                        ? 'Unable to load languages'
                                        : 'No languages found'
                            }
                            containerClass="w-full"
                            placeholderClass="text-base py-2"
                        />
                    </View>

                    <View className="items-start py-4 pr-12">
                        <Text className="text-xl text-white">Let people know it's your birthday</Text>
                        <View className="flex-row gap-4">
                            <Text className="text-md leading-5 text-white">
                                If you make your birthday visible, you can also choose to have it
                                highlighted across <Text className="text-primary">Muvie Live</Text>.
                            </Text>
                        </View>
                    </View>

                    <View className="flex-row gap-3">
                        <Pressable
                            accessibilityRole="button"
                            accessibilityLabel="Save profile details"
                            accessibilityState={{
                                disabled: profile.isPending || !hasChanges,
                                busy: profile.isPending,
                            }}
                            className={`w-1/2 h-12 flex-1 overflow-hidden rounded-full ${profile.isPending || !hasChanges ? 'opacity-50' : ''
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
                            className="w-1/2 h-12 items-center justify-center rounded-full bg-white/10"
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
