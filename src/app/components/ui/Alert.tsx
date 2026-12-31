import Ionicons from 'react-native-vector-icons/Ionicons';
import React from 'react';
import { Modal, View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import GradientButton from './GradientButton';

type typeVariant = "success" | "warning" | "error" | "info";

interface AlertProps {
    visible?: boolean;
    title?: string;
    message?: string;
    type?: typeVariant | string;
    showCancel?: boolean;
    showConfirm?: boolean;
    cancelText?: string;
    confirmText?: string;
    onClose?: () => void;
    onConfirm?: () => void;
    iconSize?: number;
}

export default function Alert({ visible, title, message, type, showCancel, showConfirm, cancelText, confirmText, onClose, onConfirm, iconSize=40 }: AlertProps) {
    let typeIcon = 'warning-outline';
    let typeColor = '#FFA500';

    if (type === 'warning') {
        typeIcon = 'warning-outline';
        typeColor = '#FFA500';
    } else if (type === 'success') {
        typeIcon = 'checkmark-circle-outline'
        typeColor = '#057c34';

    } else if (type === 'error') {
        typeIcon = 'alert-circle-outline'
        typeColor = '#c5092b';
    } else if (type === 'info') {
        typeIcon = 'information-circle-outline'
        typeColor = '#2e3ade';
    }

    return (
        <Modal
            transparent={true}
            animationType="fade"
            visible={visible}
            onRequestClose={onClose}
        >
            <View className="flex-1 items-center justify-center bg-[#00000080">
                <View style={styles.alertBox} className="w-[300px] items-center p-6 rounded-xl bg-[#282626]">
                    <Ionicons name={typeIcon} size={iconSize} color={typeColor} />
                    <Text style={styles.title}>{title}</Text>
                    <Text style={styles.message}>{message}</Text>

                    <View style={styles.buttonContainer}>
                        {showCancel &&
                            <TouchableOpacity style={[styles.button, styles.cancelButton]} onPress={onClose}>
                                <Text style={styles.cancelText}>{cancelText ? cancelText : 'Cancel'}</Text>
                            </TouchableOpacity>
                        }

                        {showConfirm &&
                        <View className="w-full flex self-center items-center justify-center">
                            <GradientButton
                                title={confirmText ? confirmText : 'OK'}
                                onPress={onConfirm ? onConfirm : () => {}}
                                iconPosition="right"
                                className="w-full rounded-lg"
                                textClassName="text-xl"
                                size="md"
                            />
                        </View>
                        }
                    </View>
                </View>
            </View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: '#00000080',
        justifyContent: 'center',
        alignItems: 'center',
    },
    alertBox: {
        shadowColor: '#000',
        shadowOpacity: 0.25,
        shadowRadius: 4,
        elevation: 5,
    },
    title: {
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: 10,
        color: '#fff',
    },
    message: {
        fontSize: 14,
        color: '#c6c4c4',
        textAlign: 'center',
        marginBottom: 20,
    },
    buttonContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        width: '100%',
    },
    button: {
        flex: 1,
        paddingVertical: 10,
        borderRadius: 6,
        alignItems: 'center',
        marginHorizontal: 5,
    },
    cancelButton: {
        backgroundColor: '#686767',
    },
    confirmButton: {
        backgroundColor: '#DD171E',
    },
    cancelText: {
        color: '#c7c5c5',
        fontWeight: '600',
    },
    confirmText: {
        color: '#fff',
        fontWeight: '600',
    },
});
