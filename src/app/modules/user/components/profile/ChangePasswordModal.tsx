import React, { useEffect, useMemo, useState } from 'react';
import {
    ActivityIndicator,
    Pressable,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';

import Alert from '../../../../components/ui/Alert';
import Modal from '../../../../components/ui/Modal';
import ResponseNotifier from '../../../../components/ui/ResponseNotifier';
import { formatDateToYMD, getApiErrorMessage2 } from '../../../../lib/utils';
import { useAuthStore } from '../../../auth/store/auth.store';
import { usePassword } from '../../hooks';
import Ionicons from 'react-native-vector-icons/Ionicons';
import DateInput from '../../../../components/form/DateInput';
import GradientButton from '../../../../components/ui/GradientButton';

interface Props {
    visible: boolean;
    setVisible: (visible: boolean) => void;
}

interface ChangePasswordScreenProps {
    onGoBack?: () => void;
    onForgotPassword?: () => void;
    onChangePassword: (
        oldPassword: string,
        newPassword: string,
    ) => Promise<void>;
}

interface PasswordInputProps {
    label: string;
    value: string;
    onChangeText: (value: string) => void;
    placeholder?: string;
    showPassword: boolean;
    onToggleVisibility: () => void;
    error?: boolean;
}

const PASSWORD_RULES = [
    {
        label: 'One uppercase character',
        test: (value: string) => /[A-Z]/.test(value),
    },
    {
        label: 'One number',
        test: (value: string) => /\d/.test(value),
    },
    {
        label: 'One special character',
        test: (value: string) => /[^A-Za-z0-9\s]/.test(value),
    },
    {
        label: 'Minimum character 8',
        test: (value: string) => value.length >= 8,
    },
];

const PasswordInput: React.FC<PasswordInputProps> = ({
    label,
    value,
    onChangeText,
    placeholder,
    showPassword,
    onToggleVisibility,
    error = false,
}) => {
    const [focused, setFocused] = useState(false);

    return (
        <View>
            <Text className="mb-4 text-[17px] text-white">
                {label}
            </Text>

            <View
                className={`h-[54px] flex-row items-center rounded-xl border bg-[#171717] px-4 ${error
                    ? 'border-[#FF303B]'
                    : focused
                        ? 'border-white'
                        : 'border-white'
                    }`}
            >
                <TextInput
                    value={value}
                    onChangeText={onChangeText}
                    placeholder={placeholder}
                    placeholderTextColor="#777777"
                    secureTextEntry={!showPassword}
                    autoCapitalize="none"
                    autoCorrect={false}
                    onFocus={() => setFocused(true)}
                    onBlur={() => setFocused(false)}
                    className="h-full flex-1 p-0 text-[17px] text-white"
                    selectionColor="#FF303B"
                    accessibilityLabel={label}
                    returnKeyType="next"
                />

                <Pressable
                    onPress={onToggleVisibility}
                    hitSlop={10}
                    accessibilityRole="button"
                    accessibilityLabel={
                        showPassword ? 'Hide password' : 'Show password'
                    }
                    className="ml-3 h-10 w-10 items-center justify-center"
                >
                    <Ionicons
                        name={showPassword ? 'eye' : 'eye-off'}
                        size={25}
                        color="#E5E5E5"
                    />
                </Pressable>
            </View>
        </View>
    );
};

export function ChangePasswordModal({ visible, setVisible }: Props) {
    const user = useAuthStore(state => state.user);
    const [oldPassword, setOldPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');

    const [showOldPassword, setShowOldPassword] = useState(false);
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const password = usePassword();
    const [alert, setAlert] = useState<{ title: string; message: string } | null>(
        null,
    );

    const [loading, setLoading] = useState(false);
    const [submitted, setSubmitted] = useState(false);
    const [successMessage, setSuccessMessage] = useState('');
    const [successVisible, setSuccessVisible] = useState(false);

    const passwordRules = useMemo(
        () =>
            PASSWORD_RULES.map(rule => ({
                ...rule,
                valid: rule.test(newPassword),
            })),
        [newPassword],
    );

    const isPasswordValid = passwordRules.every(rule => rule.valid);

    const passwordsMatch =
        newPassword.length > 0 &&
        confirmPassword.length > 0 &&
        newPassword === confirmPassword;

    const canSubmit =
        oldPassword.trim().length > 0 &&
        isPasswordValid &&
        passwordsMatch &&
        !loading;

    const handleChangePassword = async () => {
        setSubmitted(true);

        if (!oldPassword.trim()) {
            setAlert({
                title: 'Old Password is Required',
                message: 'Please enter your old password.'
            });
            return;
        }

        if (!isPasswordValid) {
            setAlert({
                title: 'Invalid password',
                message: 'Please satisfy all password requirements.',
            });
            return;
        }

        if (!passwordsMatch) {
            setAlert({
                title: 'Password mismatch',
                message: 'Your new password and confirmation do not match.',
            });
            return;
        }

        try {
            setLoading(true);
            
            if (canSubmit) {
                await password.mutateAsync({
                    oldPassword: oldPassword,
                    newPassword: newPassword,
                });
            }

            setSuccessMessage(`Your password has been changed successfully`);
            setSuccessVisible(true);
            setVisible(false);

            setOldPassword('');
            setNewPassword('');
            setConfirmPassword('');
            setSubmitted(false);
        } catch (error: unknown) {
            setAlert({
                title: 'Profile update failed',
                message:
                    getApiErrorMessage2(error, 'Please try again in a moment.') ??
                    'Please try again in a moment.',
            });

        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            <Modal
                visible={visible}
                onClose={() => setVisible(false)}
                position="top"
                height="90%"
                backgroundColor="#00000000"
                showCloseButton={false}
                spaceUp={20}
                backdropOpacity={1}
            >
                <View className="flex-1 mt-8 gap-6">
                    <Text className="text-white text-xl mb-1">Change Password</Text>
                    <View className="px-5 py-4 bg-[#1C1C1E] rounded-2xl">
                        <PasswordInput
                            label="Old password"
                            value={oldPassword}
                            onChangeText={setOldPassword}
                            placeholder="Enter old password"
                            showPassword={showOldPassword}
                            onToggleVisibility={() =>
                                setShowOldPassword(previous => !previous)
                            }
                        />

                        <View className="mt-10">
                            <PasswordInput
                                label="New password"
                                value={newPassword}
                                onChangeText={setNewPassword}
                                placeholder="Enter new password"
                                showPassword={showNewPassword}
                                onToggleVisibility={() =>
                                    setShowNewPassword(previous => !previous)
                                }
                                error={
                                    newPassword.length > 0 && !isPasswordValid
                                }
                            />
                        </View>

                        {/* Live password requirements */}
                        <View className="mt-5">
                            <Text className="mb-5 text-[14px] leading-6 text-white">
                                Please add all necessary characters to create a
                                safe password
                            </Text>

                            {passwordRules.map(rule => (
                                <View
                                    key={rule.label}
                                    className="mb-4 flex-row items-center"
                                >
                                    <View
                                        className={`mr-4 h-[10px] w-[10px] rounded-full ${rule.valid ? 'bg-green-500' : 'bg-[#EF303B]'
                                            }`}
                                    />

                                    <Text
                                        className={`flex-1 text-[15px] ${rule.valid ? 'text-green-400' : 'text-white'
                                            }`}
                                    >
                                        {rule.label}
                                    </Text>

                                    {rule.valid && (
                                        <Ionicons
                                            name="checkmark-circle"
                                            size={17}
                                            color="#22C55E"
                                        />
                                    )}
                                </View>
                            ))}
                        </View>

                        {/* Confirm password */}
                        <View className="mt-5">
                            <PasswordInput
                                label="Confirm new password"
                                value={confirmPassword}
                                onChangeText={setConfirmPassword}
                                placeholder="Confirm new password"
                                showPassword={showConfirmPassword}
                                onToggleVisibility={() =>
                                    setShowConfirmPassword(previous => !previous)
                                }
                                error={
                                    submitted &&
                                    confirmPassword.length > 0 &&
                                    !passwordsMatch
                                }
                            />

                            {submitted &&
                                confirmPassword.length > 0 &&
                                !passwordsMatch && (
                                    <Text className="mt-2 text-sm text-[#FF303B]">
                                        Passwords do not match.
                                    </Text>
                                )}
                        </View>
                    </View>
                    <View className="flex-row items-center justify-center gap-3">
                        <GradientButton
                            title="Change Password"
                            disabled={password.isPending || !canSubmit}
                            onPress={handleChangePassword}
                            className={`w-1/2 flex-1 overflow-hidden rounded-full ${password.isPending || !canSubmit ? 'opacity-50' : ''
                                }`}
                            size="md"
                            textClassName="text-base font-semibold"
                        />

                        <Pressable
                            accessibilityRole="button"
                            className="w-1/2 h-14 items-center justify-center rounded-full bg-white/10"
                            disabled={password.isPending}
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
