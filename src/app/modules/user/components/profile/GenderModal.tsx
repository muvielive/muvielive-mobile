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
import Ionicons from 'react-native-vector-icons/Ionicons';
import RadioInput, { type RadioOption } from "../../../../components/form/RadioInput";

type Gender = "Male" | "Female" | "Others";

interface Props {
    visible: boolean;
    setVisible: (visible: boolean) => void;
}

export function GenderModal({ visible, setVisible }: Props) {
    const user = useAuthStore(state => state.user);
    const [gender, setGender] = useState(user?.gender ?? '');
    const [genderError, setGenderError] = useState('');
    const [alert, setAlert] = useState<{ title: string; message: string } | null>(
        null,
    );
    const [successMessage, setSuccessMessage] = useState('');
    const [successVisible, setSuccessVisible] = useState(false);
    const profile = useProfile();

    useEffect(() => {
        if (visible) {
            const currentUser = useAuthStore.getState().user;
            setGender(currentUser?.gender ?? '');
            setGenderError('');
        }
    }, [visible]);

    const genderOptions: RadioOption<Gender>[] = [
        {
            label: "Male",
            value: "Male"
        },
        {
            label: "Female",
            value: "Female"
        },
        {
            label: "Rather not say",
            value: "Others"
        },
    ];

    const hasChanges =
        gender.trim() !== (user?.gender ?? '')

    const validateGender = (value: string): string => {
        const trimmedGender = value.trim();
        if (trimmedGender && !['Male', 'Female', 'Others'].includes(trimmedGender)) {
            return 'Please select a valid gender.';
        }
        return '';
    };

    const saveProfile = async () => {
        const nextGender = gender.trim();
        const nextGenderError = validateGender(gender);

        setGenderError(nextGenderError);

        if (nextGenderError || !hasChanges) {
            return;
        }

        const genderChanged = nextGender !== (user?.gender ?? '');

        try {
            if (genderChanged) {
                await profile.mutateAsync({
                    fieldName: 'gender',
                    fieldValue: nextGender,
                });
            }

            const updatedFields = [
                genderChanged ? 'gender' : '',
            ]
                .filter(Boolean)
                .join(' and ');

            const verb = genderChanged ? 'have' : 'has';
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
                height="40%"
                backgroundColor="#00000000"
                showCloseButton={false}
                spaceUp={100}
            >
                <View className="flex-1 mx-4 mt-8">
                    <View className="bg-[#1C1C1E]">
                        <RadioInput
                            label="Gender"
                            value={gender}
                            options={genderOptions}
                            onChange={setGender}
                        />

                        <View className="mt-5 items-start py-4 pr-12">
                            <View className="flex-row gap-4">
                                <Ionicons name="people-outline" size={28} color="#fff" />
                                <Text className="text-md leading-5 text-white">
                                    Your gender may be used for personalization
                                    across <Text className="text-primary">Muvie Live</Text> services,
                                    including how we refer to you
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
