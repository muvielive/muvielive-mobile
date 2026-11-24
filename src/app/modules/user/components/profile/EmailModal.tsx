import React, { useEffect, useState } from 'react';
import {
    Text,
    View,
} from 'react-native';
import Modal from '../../../../components/ui/Modal';
import { useAuthStore } from '../../../auth/store/auth.store';
import Ionicons from 'react-native-vector-icons/Ionicons';

interface Props {
    visible: boolean;
    setVisible: (visible: boolean) => void;
}

export function EmailModal({ visible, setVisible }: Props) {
    const user = useAuthStore(state => state.user);
    const [email, setEmail] = useState(user?.email ?? '');

    useEffect(() => {
        if (visible) {
            const currentUser = useAuthStore.getState().user;
            setEmail(currentUser?.email ?? '');
        }
    }, [visible]);

    return (
        <Modal
            visible={visible}
            onClose={() => setVisible(false)}
            position="top"
            height="38%"
            backgroundColor="#1C1C1E"
            spaceUp={100}
            backdropOpacity={1}
        >
            <View className="flex-1 px-4">
                <View className="mt-5 items-start">
                     <View className="mb-8">
                        <Text className="text-xl leading-5 text-white">
                            Muvie Live Account Email
                        </Text>
                        <Text className="text-primary">{user?.email}</Text>
                    </View>
                    <View className="flex gap-6 mb-4">
                        <Text className="text-md leading-5 text-white">
                             <Text className="text-primary">Why user can't add multiple email</Text>: 1-to-1 account identity 
                             to a single verified email address. Allowing multiple emails can complicate identity verification, 
                             subscription management and users data.
                        </Text>

                        <Text className="text-md leading-5 text-white">
                             Platform link payment payouts, subscription and digital assets directly
                             to one main email to avoid fraud and unauthorized token transfer.
                        </Text>
                    </View>
                </View>

            </View>
        </Modal>
    );
}


