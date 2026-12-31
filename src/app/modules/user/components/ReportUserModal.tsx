import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Pressable,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';

import BorderlessInput from '../../../components/form/BorderlessInput';
import Alert from '../../../components/ui/Alert';
import Modal from '../../../components/ui/Modal';
import ResponseNotifier from '../../../components/ui/ResponseNotifier';
import { getApiErrorMessage2 } from '../../../lib/utils';
import { useAuthStore } from '../../auth/store/auth.store';
import { useCreateReport } from '../hooks';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { Divider } from '../../../components/utils/Divider';
import Textarea from '../../../components/form/Textarea';
import GradientButton from '../../../components/ui/GradientButton';
import SelectDropdown from '../../../components/form/SelectDropdown';
import { entities } from '../../../lib/constants';

interface Props {
    visible: boolean;
    setVisible: (visible: boolean) => void;
    userId?: string;
}

export function ReportUserModal({ visible, setVisible, userId }: Props) {
    const user = useAuthStore(state => state.user);
    const [report, setReport] = useState('');
    const [entity, setEntity] = useState('');
    const [reportError, setReportError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [alert, setAlert] = useState<{ title: string; message: string } | null>(
        null,
    );
    const [successMessage, setSuccessMessage] = useState('');
    const [successVisible, setSuccessVisible] = useState(false);
    const useReport = useCreateReport();

    const validateReport = (value: string) => {
        const trimmedReport = value.trim();
        if (!trimmedReport) {
            return 'Report cannot be empty.';
        }
        if (trimmedReport.length <= 5) {
            return 'Report must be more than 5 characters.';
        }
        return '';
    };

    const saveReport = async () => {
        setIsSubmitting(true);
        const nextReport = report.trim();
        const nextReportError = validateReport(report);

        setReportError(nextReportError);

        if (nextReportError) {
            return;
        }

        try {

            await useReport.mutateAsync({
                user_id: userId,
                report: nextReport,
            });


            setSuccessMessage(`Your report has been successfully submitted.`);
            setSuccessVisible(true);
            setVisible(false);
            setIsSubmitting(false)
            setReport('')
        } catch (error: unknown) {
            setAlert({
                title: 'Report submission failed',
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
                height="65%"
                backgroundColor="#1C1C1E"
                showCloseButton={false}
                // spaceUp={50}
                backdropOpacity={0.8}
            >
                <View className="flex-1 mt-8">
                    <View className="px-5 py-6 bg-[#1C1C1E] rounded-2xl">
                        <View className="flex items-center justify-between pr-4 gap-4">
                            <Textarea
                                label="Report Details"
                                required
                                placeholder="Write about your report clearly..."
                                value={report}
                                onChangeText={(text) => {
                                    setReport(text);
                                    setReportError(validateReport(text));
                                }}
                                error={reportError}
                                helperText="Provide a detailed report of your complaint."
                                maxLength={500}
                                showCharacterCount
                                minHeight={150}
                            />
                            <SelectDropdown
                                label="Entity"
                                labelClass="text-white text-xl font-bold"
                                placeholder="Entity"
                                modalTitle="Select entity"
                                required
                                options={entities}
                                value={entity}
                                onChange={(selectedEntity) => {
                                    setEntity(selectedEntity);
                                }}
                                searchable={false}
                                containerClass="w-full"
                                triggerClass="bg-gray p-3.5"
                                showFooter={false}
                            />
                        </View>

                        <View className="mt-5 items-start py-4 pr-12">
                            <View className="flex-row gap-4">
                                <Ionicons name="flag-outline" size={28} color="#fff" />
                                <Text className="text-md leading-5 text-white">
                                    Every report on <Text className="text-primary">Muvie Live</Text> is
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
                                onPress={saveReport}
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
                title="Submitted Successfully"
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
