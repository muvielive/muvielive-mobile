
import React, { useEffect, useRef, useState } from 'react';

import {
    FlatList,
    Image,
    PermissionsAndroid,
    Platform,
    type Permission,
    Pressable,
    Text,
    TouchableOpacity,
    View,
    Alert,
    Modal,
    StyleSheet,
} from 'react-native';

import { Album, CameraRoll, PhotoIdentifier } from '@react-native-camera-roll/camera-roll';
import Ionicons from 'react-native-vector-icons/Ionicons';

import BottomSheetModal, { BottomSheetModalRef } from '../../../components/ui/BottomSheetModal';
import { ImagePickerResponse, launchCamera, launchImageLibrary } from 'react-native-image-picker';
import { getApiErrorMessage2, subString } from '../../../lib/utils';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface Props {
    visible: boolean;
    setVisible: () => void;
}

const ChatAttachmentPicker: React.FC<Props> = ({
    visible,
    setVisible,
}) => {
    const insets = useSafeAreaInsets();
    const [images, setImages] = useState<any[]>([]);
    const [selectedImages, setSelectedImages] = useState<string[]>([]);
    const [loading, setLoading] = useState(false);
    const [albums, setAlbums] = useState<Album[]>([]);
    const [photos, setPhotos] = useState<PhotoIdentifier[]>([]);

    const [selectedAlbum, setSelectedAlbum] = useState('Recent');
    const [openRecent, setOpenRecent] = useState(false);
    const [recentUri, setRecentUri] = useState('');
    const [shareVisible, setShareVisible] = useState(false);
    const [imageFailed, setImageFailed] = useState(false);
    const [avatarVersion, setAvatarVersion] = useState(0);
    const [active, setActive] = useState('');
    const [removingImage, setRemovingImage] = useState(false);
    const [alert, setAlert] = useState<{ title: string; message: string } | null>(
        null,
    );
    const [alertType, setAlertType] = useState('');

    const READ_MEDIA_VISUAL_USER_SELECTED =
        'android.permission.READ_MEDIA_VISUAL_USER_SELECTED' as Permission;

    const requestGalleryPermission = async (): Promise<boolean> => {
        if (Platform.OS !== 'android') {
            return true;
        }

        const androidVersion = Number(Platform.Version);

        try {
            // Android 14+
            if (androidVersion >= 34) {
                const permissions = [
                    PermissionsAndroid.PERMISSIONS.READ_MEDIA_IMAGES,
                    READ_MEDIA_VISUAL_USER_SELECTED,
                ];

                const results = await PermissionsAndroid.requestMultiple(
                    permissions
                );

                const hasFullAccess =
                    results[PermissionsAndroid.PERMISSIONS.READ_MEDIA_IMAGES] ===
                    PermissionsAndroid.RESULTS.GRANTED;

                const hasPartialAccess =
                    results[READ_MEDIA_VISUAL_USER_SELECTED] ===
                    PermissionsAndroid.RESULTS.GRANTED;

                return hasFullAccess || hasPartialAccess;
            }

            // Android 13
            if (androidVersion >= 33) {
                const result = await PermissionsAndroid.request(
                    PermissionsAndroid.PERMISSIONS.READ_MEDIA_IMAGES
                );

                return result === PermissionsAndroid.RESULTS.GRANTED;
            }

            // Android 12 and below
            const result = await PermissionsAndroid.request(
                PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE
            );

            return result === PermissionsAndroid.RESULTS.GRANTED;

        } catch (error) {
            console.log('Gallery permission error:', error);
            return false;
        }
    };

    const loadImages = async () => {
        try {
            setLoading(true);

            const hasPermission = await requestGalleryPermission();

            if (!hasPermission) {
                console.log('Gallery permission denied');
                setImages([]);
                return;
            }

            const result = await CameraRoll.getPhotos({
                first: 100,
                assetType: 'Photos',
            });

            console.log('Gallery result:', result.edges.length);
            console.log('First gallery image:', result.edges[0]?.node.image);
            setRecentUri(result.edges[0]?.node.image.uri);

            setImages(result.edges);

        } catch (error) {
            console.log('Failed to load gallery images:', error);
        } finally {
            setLoading(false);
        }
    };

    const loadAlbums = async () => {
        try {
            const result = await CameraRoll.getAlbums({
                assetType: 'All',
            });

            console.log('Device albums:', result);
            setAlbums(result);
        } catch (error) {
            console.error('Failed to load albums:', error);
        }
    };

    useEffect(() => {
        if (visible) {
            loadImages();
            loadAlbums();
        } else {
            setSelectedImages([]);
        }
    }, [visible]);

    const toggleImage = (uri: string) => {
        setSelectedImages(previous =>
            previous.includes(uri)
                ? previous.filter(item => item !== uri)
                : [...previous, uri]
        );
    };

    const handleResponse = (response: ImagePickerResponse) => {
        if (response.didCancel) {
            console.log('User cancelled image picker');
        } else if (response.errorCode) {
            console.log('ImagePicker Error: ', response.errorMessage);
            setAlert({
                title: 'Image upload failed',
                message:
                    getApiErrorMessage2(response.errorMessage, 'Please try again in a moment.') ??
                    'Please try again in a moment.',
            });
        } else if (response.assets && response.assets.length > 0) {
            const asset = response.assets[0];

            if (!asset.uri) {
                setAlert({
                    title: 'Image upload failed',
                    message: 'The selected image could not be opened.',
                });
                return;
            }
        }
    };

    const handleUpload = async () => {
        // if (!selectedImage?.uri || isLoading) {
        //     return;
        // }

        // try {
        //     await uploadUserImage('avatar', selectedImage);

        //     setSelectedImage(null);
        //     setAvatarVersion(version => version + 1);
        //     setImageFailed(false);
        //     setVisible(false);
        // } catch (err) {
        //     setAlert({
        //         title: 'Image upload failed',
        //         message:
        //             getApiErrorMessage2(err, 'Could not upload your profile picture.') ??
        //             'Please try again in a moment.',
        //     });
        //     setAlertType("error");
        // }
    };

    const takePhoto = () => {
        launchCamera(
            {
                mediaType: 'photo',
                quality: 0.8,
            },
            handleResponse
        );
    };

    const openGallery = () => {
        launchImageLibrary(
            {
                mediaType: 'photo',
                quality: 0.8,
                selectionLimit: 1, // Change to 0 for unlimited selection if needed
            },
            handleResponse
        );
    };

    const bottomSheetRef = useRef<BottomSheetModalRef>(null);

    const checkHeight = () => {
        const height = bottomSheetRef.current?.getCurrentHeight();

        Alert.alert('Current sheet height:' + height);
    };
    const [bottomSheetHeight, setBottomSheetHeight] = useState(0);
    return (
        <BottomSheetModal
            ref={bottomSheetRef}
            visible={visible}
            onClose={setVisible}
            height="35%"
            backgroundColor="#3a3a3a"
            showCloseButton={false}
            handleClass="bg-white/30 w-12 h-1.5 rounded-full self-center mt-2 mb-4"
            topRadius={48}
            bodyClose={false}
            onHeightChange={setBottomSheetHeight}
        >
            <View className="flex-1 px-2 mt-2">
                {bottomSheetHeight && bottomSheetHeight > 500 ?
                    <View className="flex-row items-center justify-between px-4 mb-8">
                        <View className="flex-1">
                            <TouchableOpacity
                                className="flex justify-start gap-2"
                                // onPress={openGallery}
                                onPress={checkHeight}
                            >
                                <Ionicons name="chevron-back" size={24} color="#fff" />
                            </TouchableOpacity>
                        </View>
                        <View className="flex-1">
                            <TouchableOpacity
                                className="flex-row items-center justify-start gap-2"
                                onPress={() => setOpenRecent(true)}
                            >
                                <Text className="text-white/80 text-lg font-bold">Recents</Text>
                                <Ionicons name="chevron-down" size={20} color="#fff" />
                            </TouchableOpacity>
                            <Modal
                                transparent
                                animationType="fade"
                                visible={openRecent}
                                statusBarTranslucent
                                onRequestClose={() => setOpenRecent(false)}
                            >
                                <View style={styles.menuOverlay}>
                                    <Pressable
                                        accessibilityLabel="Close menu"
                                        onPress={() => setOpenRecent(false)}
                                        style={StyleSheet.absoluteFill}
                                    />
                                    <View style={[styles.menu, { top: insets.top + 170 }]}>
                                        <View className="flex-1 min-h-50 flex gap-4 px-4">
                                            <TouchableOpacity
                                                accessibilityRole="button"
                                                accessibilityLabel="Recents"
                                                activeOpacity={0.7}
                                                onPress={() => { }}
                                                className="flex-row items-center justify-between"
                                            >
                                                <View className="flex-row items-center gap-3">
                                                    <View className="aspect-square w-10">
                                                        <Image
                                                            source={{ uri: recentUri }}
                                                            className="w-full h-full rounded-lg"
                                                            resizeMode="cover"
                                                        />
                                                    </View>
                                                    <View className="flex">
                                                        <Text className="flex-1 w-[80%] text-white font-bold">Recents</Text>
                                                        <Text className="text-white/50">167 items</Text>
                                                    </View>
                                                </View>
                                                <Ionicons name="checkmark-sharp" size={20} color="#fff" />
                                            </TouchableOpacity>
                                            {albums.map(item => (
                                                <TouchableOpacity
                                                    key={item.id}
                                                    accessibilityRole="button"
                                                    accessibilityLabel="Recents"
                                                    activeOpacity={0.7}
                                                    onPress={() => { }}
                                                    className="flex-row items-center justify-between"
                                                >
                                                    <View className="flex-row items-center gap-3">
                                                        <View className="aspect-square w-10">
                                                            <Image
                                                                source={{ uri: recentUri }}
                                                                className="w-full h-full rounded-lg"
                                                                resizeMode="cover"
                                                            />
                                                        </View>
                                                        <View className="flex">
                                                            <Text className="flex-1 w-[80%] text-white font-bold">
                                                                {item.title}
                                                            </Text>
                                                            <Text className="text-white/50">167 items</Text>
                                                        </View>
                                                    </View>
                                                    {/* <Ionicons name="checkmark-sharp" size={20} color="#fff" /> */}
                                                </TouchableOpacity>
                                            ))}

                                        </View>
                                    </View>
                                </View>
                            </Modal>
                        </View>
                        <View className="flex-1">

                        </View>
                    </View>
                    :
                    <View className="flex-row items-center justify-between px-6 mb-8">
                        <View className="flex-1">
                            <TouchableOpacity
                                className="flex items-center justify-start gap-2"
                                // onPress={openGallery}
                                onPress={checkHeight}
                            >
                                <View className="flex items-center justify-center w-24 h-12 border border-white/20 rounded-full">
                                    <Ionicons name="attach-sharp" size={24} color="#fff" />
                                </View>
                                <Text className="text-white/80 text-md font-bold">Document</Text>
                            </TouchableOpacity>
                        </View>
                        <View className="flex-1">
                            <TouchableOpacity
                                className="flex items-center justify-start gap-2"
                                onPress={openGallery}
                            >
                                <View className="flex items-center justify-center w-24 h-12 border border-white/20 rounded-full">
                                    <Ionicons name="image" size={24} color="#fff" />
                                </View>
                                <Text className="text-white/80 text-md font-bold">Gallery</Text>
                            </TouchableOpacity>
                        </View>
                        <View className="flex-1">
                            <TouchableOpacity
                                className="flex items-center justify-start gap-2"
                                onPress={takePhoto}
                            >
                                <View className="flex items-center justify-center w-24 h-12 border border-white/20 rounded-full">
                                    <Ionicons name="camera" size={24} color="#fff" />
                                </View>
                                <Text className="text-white/80 text-md font-bold">Camera</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                }

                {/* Gallery images */}
                <FlatList
                    data={images}
                    keyExtractor={item => item.node.image.uri}
                    numColumns={3}
                    showsVerticalScrollIndicator={false}
                    renderItem={({ item }) => {
                        const uri = item.node.image.uri;

                        const selected = selectedImages.includes(uri);

                        return (
                            <Pressable
                                onPress={() => toggleImage(uri)}
                                className="w-1/3 p-1"
                            >
                                <View className="aspect-square">
                                    <Image
                                        source={{ uri }}
                                        className="w-full h-full rounded-lg"
                                        resizeMode="cover"
                                    />

                                    {selected && (
                                        <View className="absolute top-2 right-2 bg-red-500 w-6 h-6 rounded-full items-center justify-center">
                                            <Ionicons
                                                name="checkmark"
                                                size={16}
                                                color="#fff"
                                            />
                                        </View>
                                    )}
                                </View>
                            </Pressable>
                        );
                    }}
                    ListEmptyComponent={
                        <Text className="text-white/60 text-center mt-10">
                            {loading
                                ? 'Loading gallery...'
                                : 'No images found'}
                        </Text>
                    }
                />

                {/* Selected images */}
                {selectedImages.length > 0 && (
                    <TouchableOpacity
                        className="bg-red-600 rounded-xl p-4 my-3"
                        onPress={() => {
                            console.log(selectedImages);
                            setVisible();
                        }}
                    >
                        <Text className="text-white text-center font-bold">
                            Send {selectedImages.length} image(s)
                        </Text>
                    </TouchableOpacity>
                )}

            </View>
        </BottomSheetModal>
    );
};

export default ChatAttachmentPicker;

const styles = StyleSheet.create({
    menuOverlay: {
        flex: 1,
    },
    menu: {
        position: "absolute",
        left: "18%",
        minWidth: 250,
        paddingVertical: 15,
        borderRadius: 10,
        backgroundColor: "#1c1c1e",
        elevation: 12,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
    },
    menuItem: {
        minHeight: 68,
        flexDirection: "row",
        alignItems: "center",
        gap: 30,
        paddingHorizontal: 16,
    },
    menuItemText: {
        color: "#fff",
        fontSize: 15,
    },
});
