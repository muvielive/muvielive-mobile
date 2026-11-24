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
import { formatDateToYMD, getApiErrorMessage2 } from '../../../../lib/utils';
import { useAuthStore } from '../../../auth/store/auth.store';
import { useProfile } from '../../hooks';
import Ionicons from 'react-native-vector-icons/Ionicons';
import DateInput from '../../../../components/form/DateInput';

interface Props {
    visible: boolean;
    setVisible: (visible: boolean) => void;
}

const parseDob = (value: string | undefined): Date | null => {
    if (!value) {
        return null;
    }

    const dateOnlyMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
    if (dateOnlyMatch) {
        const [, year, month, day] = dateOnlyMatch;
        const parsedDate = new Date(Number(year), Number(month) - 1, Number(day));

        if (
            parsedDate.getFullYear() !== Number(year) ||
            parsedDate.getMonth() !== Number(month) - 1 ||
            parsedDate.getDate() !== Number(day)
        ) {
            return null;
        }

        return parsedDate;
    }

    const parsedDate = new Date(value);
    return Number.isNaN(parsedDate.getTime()) ? null : parsedDate;
};

const getDobValue = (value: Date | null): string | null => {
    if (!value || Number.isNaN(value.getTime())) {
        return null;
    }

    return formatDateToYMD(value);
};

export function BirthdayModal({ visible, setVisible }: Props) {
    const user = useAuthStore(state => state.user);
    const [dob, setDob] = useState<Date | null>(null);
    const [whoCanSeeDob, setWhoCanSeeDob] = useState(user?.who_can_see_dob ?? '');
    const [alert, setAlert] = useState<{ title: string; message: string } | null>(
        null,
    );
    const [successMessage, setSuccessMessage] = useState('');
    const [successVisible, setSuccessVisible] = useState(false);
    const profile = useProfile();

    useEffect(() => {
        if (visible) {
            const currentUser = useAuthStore.getState().user;
            setDob(parseDob(currentUser?.dob));
            setWhoCanSeeDob(currentUser?.who_can_see_dob ?? '');
        }
    }, [visible]);

    const currentDob = parseDob(user?.dob);
    const hasChanges =
        getDobValue(dob) !== getDobValue(currentDob) ||
        whoCanSeeDob.trim() !== (user?.who_can_see_dob ?? '');

    const saveProfile = async () => {
        const nextDob = dob;
        const nextWhoCanSeeDob = whoCanSeeDob.trim();

        if (!hasChanges) {
            return;
        }

        const dobChanged = getDobValue(nextDob) !== getDobValue(currentDob);
        const whoCanSeeDobChanged = nextWhoCanSeeDob !== (user?.who_can_see_dob ?? '');

        try {
            if (dobChanged) {
                await profile.mutateAsync({
                    fieldName: 'dob',
                    fieldValue: formatDateToYMD(nextDob),
                });
            }

            if (whoCanSeeDobChanged) {
                await profile.mutateAsync({
                    fieldName: 'who_can_see_dob',
                    fieldValue: nextWhoCanSeeDob,
                });
            }

            const updatedFields = [
                dobChanged ? 'date of birth' : '',
                whoCanSeeDobChanged ? 'who can see date of birth' : '',
            ]
                .filter(Boolean)
                .join(' and ');

            const verb = dobChanged && whoCanSeeDobChanged ? 'have' : 'has';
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
                backdropOpacity={1}
            >
                <View className="flex-1 mt-8 gap-6">
                    <View className="px-5 py-4 bg-[#1C1C1E] rounded-2xl">
                        <DateInput
                            label="Birthday"
                            value={dob}
                            onChange={setDob}
                            placeholder="DD / MM / YYYY"
                            maximumDate={new Date()}
                        />
                    </View>

                    <View className="px-5 py-4 bg-[#1C1C1E] rounded-2xl">
                        <Text className="text-white text-xl">Choose who can see your birthday</Text>
                        <View className="mt-auto flex-row gap-3 pt-4">
                            <Pressable
                                accessibilityRole="button"
                                accessibilityLabel="Save profile details"
                                className={`w-1/2 h-12 flex-1 overflow-hidden rounded-xl`}
                                onPress={() => setWhoCanSeeDob('only-me')}
                            >
                                {whoCanSeeDob === 'only-me' ?
                                    <LinearGradient
                                        colors={['#DD171E', '#FF323E']}
                                        start={{ x: 0, y: 1 }}
                                        end={{ x: 1, y: 0 }}
                                        style={styles.gradient}
                                    >
                                        <Ionicons name="lock-closed" size={18} color="#fff" />
                                        <Text className="font-bold text-base text-white mx-2">Only Me</Text>
                                    </LinearGradient>
                                    :
                                    <View className="w-full h-full flex-row items-center justify-center rounded-xl bg-black border border-white">
                                        <Ionicons name="people-outline" size={18} color="#fff" />
                                        <Text className="font-semibold text-base text-white mx-2">Only Me</Text>
                                    </View>
                                }
                            </Pressable>

                            <Pressable
                                accessibilityRole="button"
                                className="w-1/2 h-12 overflow-hidden rounded-xl"
                                onPress={() => setWhoCanSeeDob('anyone')}
                            >
                                {whoCanSeeDob === 'anyone' ?
                                    <LinearGradient
                                        colors={['#DD171E', '#FF323E']}
                                        start={{ x: 0, y: 1 }}
                                        end={{ x: 1, y: 0 }}
                                        style={styles.gradient}
                                    >
                                        <Ionicons name="lock-closed" size={18} color="#fff" />
                                        <Text className="font-bold text-base text-white mx-2">Anyone</Text>
                                    </LinearGradient>
                                    :
                                    <View className="w-full h-full flex-row items-center justify-center rounded-xl bg-black border border-white">
                                        <Ionicons name="people-outline" size={18} color="#fff" />
                                        <Text className="font-semibold text-base text-white mx-2">Anyone</Text>
                                    </View>
                                }
                            </Pressable>
                        </View>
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
