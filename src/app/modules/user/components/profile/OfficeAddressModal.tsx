import React, { useEffect, useState } from 'react';
import {
    Pressable,
    Text,
    View,
} from 'react-native';
import Modal from '../../../../components/ui/Modal';
import { useAuthStore } from '../../../auth/store/auth.store';
import FloatingInput from '../../../../components/form/FloatingInput';
import { getApiErrorMessage2 } from '../../../../lib/utils';
import { useProfile } from '../../hooks';
import GradientButton from '../../../../components/ui/GradientButton';
import Alert from '../../../../components/ui/Alert';
import ResponseNotifier from '../../../../components/ui/ResponseNotifier';

interface Props {
    visible: boolean;
    setVisible: (visible: boolean) => void;
}

export function OfficeAddressModal({ visible, setVisible }: Props) {
    const user = useAuthStore(state => state.user);
    const [address, setAddress] = useState(user?.office_address ?? '');
    const [alert, setAlert] = useState<{ title: string; message: string } | null>(
        null,
    );
    const [successMessage, setSuccessMessage] = useState('');
    const [successVisible, setSuccessVisible] = useState(false);
    const profile = useProfile();

    useEffect(() => {
        if (visible) {
            const currentUser = useAuthStore.getState().user;
            setAddress(currentUser?.office_address ?? '');
        }
    }, [visible]);

    const hasChanges =
        address.trim() !== (user?.office_address ?? '').trim();

    const saveProfile = async () => {
        const nextAddress = address.trim();
        if (!hasChanges) {
            return;
        }

        const addressChanged = nextAddress !== (user?.office_address ?? '').trim();

        try {
            if (addressChanged) {
                await profile.mutateAsync({
                    fieldName: 'office_address',
                    fieldValue: nextAddress,
                });
            }

            setSuccessMessage('Your address has been updated.');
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
                height="70%"
                backgroundColor="#00000000"
                spaceUp={80}
                showCloseButton={false}
            >
                <View className="flex-1 mt-8 gap-6">
                    <Text className="text-white text-xl mb-1">Update Office Address</Text>
                    <View className="px-5 py-4 bg-[#1C1C1E] rounded-2xl">
                        <View className="flex gap-6 mb-4">
                            <Text className="text-md leading-5 text-white">
                                Your home and work addresses are used to personalize your
                                experiences across <Text className="text-primary">Muvie Live</Text> products
                                and for security purposes as described
                                in <Text className="text-primary">Muvie Live Privacy Policy</Text>, you can
                                update them anytime.
                            </Text>

                            <Text className="text-primary text-xl mb-1">Notice!</Text>
                            <Text className="text-md leading-5 text-white">
                                It is compulsory for all Logistics and Errand Runners
                                to update their current home and work addresses
                                on <Text className="text-primary">Muvie Live</Text>.
                            </Text>

                            <Text className="text-md leading-5 text-white">
                                Failure to update your address details will lead to
                                account <Text className="text-primary">restriction</Text> and
                                temporary <Text className="text-primary">suspension</Text> from
                                receiving delivery tasks.
                            </Text>
                        </View>
                    </View>
                    <View className="gap-6">
                        <FloatingInput
                            label="Address"
                            value={address}
                            onChangeText={setAddress}
                            containerClassName="w-full bg-black border border-white rounded-xl py-2 mb-1"
                            inputClassName="px-4 py-4 text-base text-white/50"
                        />
                        <View className="flex-row gap-3">
                            <GradientButton
                                title="Update"
                                disabled={profile.isPending || !hasChanges}
                                onPress={saveProfile}
                                className={`w-1/2 h-12 flex-1 overflow-hidden rounded-full ${profile.isPending || !hasChanges ? 'opacity-50' : ''
                                    }`}
                                size="sm"
                                textClassName="text-base font-semibold"
                                loading={profile.isPending}
                            />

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
