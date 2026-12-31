import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Pressable,
    StyleSheet,
    Text,
    View,
} from 'react-native';

import Alert from './Alert';
import Modal from './Modal';
import ResponseNotifier from './ResponseNotifier';
import { getApiErrorMessage2 } from '../../lib/utils';
import { useSubmitSupport } from '../../hooks';
import Ionicons from 'react-native-vector-icons/Ionicons';
import Textarea from '../form/Textarea';
import GradientButton from './GradientButton';

interface Props {
    visible: boolean;
    setVisible: (visible: boolean) => void;
}

export function SupportModal({ visible, setVisible }: Props) {
    const [support, setSupport] = useState('');
    const [entity, setEntity] = useState('');
    const [supportError, setSupportError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [alert, setAlert] = useState<{ title: string; message: string } | null>(
        null,
    );
    const [successMessage, setSuccessMessage] = useState('');
    const [successVisible, setSuccessVisible] = useState(false);
    const useSubmit = useSubmitSupport();

    const validateSupport = (value: string) => {
        const trimmedSupport = value.trim();
        if (!trimmedSupport) {
            return 'Support cannot be empty.';
        }
        if (trimmedSupport.length <= 5) {
            return 'Support must be more than 5 characters.';
        }
        return '';
    };

    const saveSupport = async () => {
        setIsSubmitting(true);
        const nextSupport = support.trim();
        const nextSupportError = validateSupport(support);

        setSupportError(nextSupportError);

        if (nextSupportError) {
            return;
        }

        try {

            await useSubmit.mutateAsync({
                message: nextSupport,
                message_type: "text",
                type: 'support'
            });


            setSuccessMessage(`Your support enquiry has been successfully submitted.`);
            setSuccessVisible(true);
            setVisible(false);
            setIsSubmitting(false)
            setSupport('')
        } catch (error: unknown) {
            setAlert({
                title: 'Support submission failed',
                message:
                    getApiErrorMessage2(error, 'Please try again in a moment.') ??
                    'Please try again in a moment.',
            });
            setIsSubmitting(false)
        }
    };

    return (
        <>
            <Modal
                visible={visible}
                onClose={() => setVisible(false)}
                position="center"
                height="53%"
                backgroundColor="#1C1C1E"
                showCloseButton={false}
                // spaceUp={50}
                backdropOpacity={0.8}
            >
                <View className="flex-1 mt-8">
                    <View className="px-5 py-6 bg-[#1C1C1E] rounded-2xl">
                        <View className="flex items-center justify-between pr-4 gap-4">
                            <Textarea
                                label="Support Details"
                                required
                                placeholder="Write about your enquiry clearly..."
                                value={support}
                                onChangeText={(text) => {
                                    setSupport(text);
                                    setSupportError(validateSupport(text));
                                }}
                                error={supportError}
                                helperText="Provide a detailed info of your complaint."
                                maxLength={500}
                                showCharacterCount
                                minHeight={150}
                            />
                          
                        </View>

                        <View className="mt-5 items-start py-4 pr-12">
                            <View className="flex-row gap-4">
                                <Ionicons name="flag-outline" size={28} color="#fff" />
                                <Text className="text-md leading-5 text-white">
                                    Every support enquiry on <Text className="text-primary">Muvie Live</Text> is
                                    considered as priority. Make sure you write your complaint
                                    clearly.
                                </Text>
                            </View>
                        </View>
                    </View>

                    <View className="mt-auto flex-row gap-3 mb-10 mx-4">

                        <View className="w-1/2 flex self-center items-center justify-center">
                            <GradientButton
                                title={isSubmitting ? 'Submitting...' : 'Submit'}
                                onPress={saveSupport}
                                iconPosition="right"
                                className="w-full rounded-lg"
                                textClassName="text-xl"
                                size="sm"
                            />
                        </View>

                        <Pressable
                            accessibilityRole="button"
                            className="h-12 flex-1 items-center justify-center rounded-lg bg-white/10"
                            disabled={isSubmitting}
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
                title="Successfully Submitted"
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
