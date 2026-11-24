
import React from 'react';

import {
    Modal,
    View,
    Text,
    TouchableOpacity,
    Pressable,
} from 'react-native';

import Ionicons from 'react-native-vector-icons/Ionicons';

interface ListingMediaModalProps {
    visible: boolean;
    onClose: () => void;
    onTakePhoto: () => void;
    onRecordVideo: () => void;
    onChooseGallery: () => void;
    disabled?: boolean;
}

const ListingMediaModal: React.FC<ListingMediaModalProps> = ({
    visible,
    onClose,
    onTakePhoto,
    onRecordVideo,
    onChooseGallery,
    disabled = false,
}) => {
    return (
        <Modal
            visible={visible}
            transparent
            animationType="fade"
            statusBarTranslucent
            onRequestClose={onClose}
        >
            <Pressable
                onPress={onClose}
                className="flex-1 items-center justify-center bg-black/70 px-5"
            >
                <Pressable
                    onPress={() => {}}
                    className="w-full rounded-2xl bg-[#282626] p-5"
                >

                    {/* Header */}
                    <View className="flex-row items-center justify-between mb-7">

                        <Text className="text-white text-xl font-bold">
                            Add Listing Media
                        </Text>

                        <TouchableOpacity
                            onPress={onClose}
                            disabled={disabled}
                        >
                            <Ionicons
                                name="close"
                                size={26}
                                color="#fff"
                            />
                        </TouchableOpacity>

                    </View>

                    {/* Take photo */}
                    <TouchableOpacity
                        activeOpacity={0.7}
                        onPress={onTakePhoto}
                        disabled={disabled}
                        className="flex-row items-center gap-4 mb-6"
                    >
                        <View className="h-12 w-12 rounded-full bg-white/10 items-center justify-center">
                            <Ionicons
                                name="camera"
                                size={25}
                                color="#fff"
                            />
                        </View>

                        <View className="flex-1">
                            <Text className="text-white text-lg font-bold">
                                Take Photo
                            </Text>

                            <Text className="text-white/50 text-sm">
                                Capture a product photo
                            </Text>
                        </View>
                    </TouchableOpacity>

                    {/* Record video */}
                    <TouchableOpacity
                        activeOpacity={0.7}
                        onPress={onRecordVideo}
                        disabled={disabled}
                        className="flex-row items-center gap-4 mb-6"
                    >
                        <View className="h-12 w-12 rounded-full bg-white/10 items-center justify-center">
                            <Ionicons
                                name="videocam"
                                size={25}
                                color="#fff"
                            />
                        </View>

                        <View className="flex-1">
                            <Text className="text-white text-lg font-bold">
                                Record Video
                            </Text>

                            <Text className="text-white/50 text-sm">
                                Record a video up to 60 seconds
                            </Text>
                        </View>
                    </TouchableOpacity>

                    {/* Gallery */}
                    <TouchableOpacity
                        activeOpacity={0.7}
                        onPress={onChooseGallery}
                        disabled={disabled}
                        className="flex-row items-center gap-4"
                    >
                        <View className="h-12 w-12 rounded-full bg-white/10 items-center justify-center">
                            <Ionicons
                                name="images"
                                size={25}
                                color="#fff"
                            />
                        </View>

                        <View className="flex-1">
                            <Text className="text-white text-lg font-bold">
                                Choose from Gallery
                            </Text>

                            <Text className="text-white/50 text-sm">
                                Select multiple photos and videos
                            </Text>
                        </View>
                    </TouchableOpacity>

                    {/* Note */}
                    <View className="mt-7">
                        <Text className="text-orange-500 text-sm">
                            <Text className="text-white font-bold">
                                Note: 
                            </Text>
                            {' '}Your first photo will be used as the listing cover image.
                        </Text>
                    </View>

                </Pressable>
            </Pressable>
        </Modal>
    );
};

export default ListingMediaModal;