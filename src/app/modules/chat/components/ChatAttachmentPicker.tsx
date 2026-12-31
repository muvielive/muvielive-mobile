
import React, { useCallback, useEffect, useRef, useState } from 'react';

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
    ScrollView,
    ActivityIndicator,
} from 'react-native';

import {
    Album,
    CameraRoll,
    PhotoIdentifier,
} from '@react-native-camera-roll/camera-roll';

import Ionicons from 'react-native-vector-icons/Ionicons';

import BottomSheetModal, {
    BottomSheetModalRef,
} from '../../../components/ui/BottomSheetModal';

import {
    ImagePickerResponse,
    launchCamera,
    launchImageLibrary,
} from 'react-native-image-picker';

import { getApiErrorMessage2 } from '../../../lib/utils';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface Props {
    visible: boolean;
    setVisible: () => void;
}

type AlbumType = Album & {
    count: number;
};

const PAGE_SIZE = 100;
const INITIAL_ALBUM_LIMIT = 6;

const ChatAttachmentPicker: React.FC<Props> = ({
    visible,
    setVisible,
}) => {
    const insets = useSafeAreaInsets();

    const bottomSheetRef = useRef<BottomSheetModalRef>(null);

    // Gallery state
    const [images, setImages] = useState<PhotoIdentifier[]>([]);
    const [selectedImages, setSelectedImages] = useState<string[]>([]);
    const [loading, setLoading] = useState(false);
    const [loadingMore, setLoadingMore] = useState(false);

    // Album state
    const [albums, setAlbums] = useState<AlbumType[]>([]);
    const [albumThumbnails, setAlbumThumbnails] = useState<
        Record<string, string>
    >({});

    const [selectedAlbum, setSelectedAlbum] = useState('Recent');
    const [openRecent, setOpenRecent] = useState(false);
    const [showAllAlbums, setShowAllAlbums] = useState(false);

    // Pagination
    const [endCursor, setEndCursor] = useState<string | undefined>();
    const [hasNextPage, setHasNextPage] = useState(false);

    // Other existing state
    const [recentUri, setRecentUri] = useState('');
    const [bottomSheetHeight, setBottomSheetHeight] = useState(0);

    // const [sheetHeightPercent, setSheetHeightPercent] = useState('35%');

    const [alert, setAlert] = useState<{
        title: string;
        message: string;
    } | null>(null);

    const [alertType, setAlertType] = useState('');

    // Android permissions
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
                    PermissionsAndroid.PERMISSIONS.READ_MEDIA_VIDEO,
                    READ_MEDIA_VISUAL_USER_SELECTED,
                ];

                const results =
                    await PermissionsAndroid.requestMultiple(permissions);

                const hasFullAccess =
                    results[
                    PermissionsAndroid.PERMISSIONS.READ_MEDIA_IMAGES
                    ] === PermissionsAndroid.RESULTS.GRANTED ||
                    results[
                    PermissionsAndroid.PERMISSIONS.READ_MEDIA_VIDEO
                    ] === PermissionsAndroid.RESULTS.GRANTED;

                const hasPartialAccess =
                    results[READ_MEDIA_VISUAL_USER_SELECTED] ===
                    PermissionsAndroid.RESULTS.GRANTED;

                return hasFullAccess || hasPartialAccess;
            }

            // Android 13
            if (androidVersion >= 33) {
                const permissions = [
                    PermissionsAndroid.PERMISSIONS.READ_MEDIA_IMAGES,
                    PermissionsAndroid.PERMISSIONS.READ_MEDIA_VIDEO,
                ];

                const results =
                    await PermissionsAndroid.requestMultiple(permissions);

                return (
                    results[
                    PermissionsAndroid.PERMISSIONS.READ_MEDIA_IMAGES
                    ] === PermissionsAndroid.RESULTS.GRANTED ||
                    results[
                    PermissionsAndroid.PERMISSIONS.READ_MEDIA_VIDEO
                    ] === PermissionsAndroid.RESULTS.GRANTED
                );
            }

            // Android 12 and below
            const result = await PermissionsAndroid.request(
                PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE,
            );

            return result === PermissionsAndroid.RESULTS.GRANTED;
        } catch (error) {
            console.log('Gallery permission error:', error);
            return false;
        }
    };

    // Load gallery media, optionally filtered by album.
    const loadImages = useCallback(
        async (albumTitle?: string) => {
            try {
                setLoading(true);

                setImages([]);
                setEndCursor(undefined);
                setHasNextPage(false);

                const hasPermission = await requestGalleryPermission();

                if (!hasPermission) {
                    console.log('Gallery permission denied');
                    setImages([]);
                    return;
                }

                const result = await CameraRoll.getPhotos({
                    first: PAGE_SIZE,
                    assetType: 'All',
                    ...(albumTitle ? { groupName: albumTitle } : {}),
                });

                const loadedImages = result.edges as PhotoIdentifier[];

                setImages(loadedImages);

                setEndCursor(
                    result.page_info.end_cursor ?? undefined,
                );

                setHasNextPage(result.page_info.has_next_page);

                // Keep the first recent media as the Recents thumbnail.
                if (!albumTitle && loadedImages.length > 0) {
                    setRecentUri(
                        loadedImages[0].node.image.uri,
                    );
                }
            } catch (error) {
                console.log('Failed to load gallery images:', error);
                setImages([]);
            } finally {
                setLoading(false);
            }
        },
        [],
    );

    // Load additional media when scrolling to the bottom.
    const loadMoreImages = async () => {
        if (loading || loadingMore || !hasNextPage || !endCursor) {
            return;
        }

        try {
            setLoadingMore(true);

            const result = await CameraRoll.getPhotos({
                first: PAGE_SIZE,
                after: endCursor,
                assetType: 'All',
                ...(selectedAlbum !== 'Recent'
                    ? { groupName: selectedAlbum }
                    : {}),
            });

            const newImages = result.edges as PhotoIdentifier[];

            setImages(previous => {
                const existingUris = new Set(
                    previous.map(item => item.node.image.uri),
                );

                return [
                    ...previous,
                    ...newImages.filter(
                        item => !existingUris.has(item.node.image.uri),
                    ),
                ];
            });

            setEndCursor(
                result.page_info.end_cursor ?? undefined,
            );

            setHasNextPage(result.page_info.has_next_page);
        } catch (error) {
            console.log('Failed to load more media:', error);
        } finally {
            setLoadingMore(false);
        }
    };

    // Load albums and fetch the first media item of each album.
    const loadAlbums = async () => {
        try {
            const result = await CameraRoll.getAlbums({
                assetType: 'All',
            });

            setAlbums(result as AlbumType[]);

            const thumbnails: Record<string, string> = {};

            await Promise.all(
                result.map(async album => {
                    try {
                        const albumResult = await CameraRoll.getPhotos({
                            first: 1,
                            assetType: 'All',
                            groupName: album.title,
                        });

                        const firstMedia =
                            albumResult.edges[0]?.node.image.uri;

                        if (firstMedia) {
                            thumbnails[album.title] = firstMedia;
                        }
                    } catch (error) {
                        console.log(
                            `Failed to load ${album.title} thumbnail:`,
                            error,
                        );
                    }
                }),
            );

            setAlbumThumbnails(thumbnails);
        } catch (error) {
            console.error('Failed to load albums:', error);
        }
    };

    // Initialize gallery.
    useEffect(() => {
        if (visible) {
            setSelectedAlbum('Recent');
            setShowAllAlbums(false);

            loadImages();
            loadAlbums();
        } else {
            setSelectedImages([]);
            setSelectedAlbum('Recent');
            setOpenRecent(false);
            setShowAllAlbums(false);
        }
    }, [visible, loadImages]);

    // Album thumbnail.
    const getAlbumThumbnail = (album: AlbumType): string => {
        return albumThumbnails[album.title] || '';
    };

    // Select an album.
    const selectAlbum = async (albumTitle: string) => {
        setSelectedAlbum(albumTitle);
        setOpenRecent(false);

        await loadImages(
            albumTitle === 'Recent' ? undefined : albumTitle,
        );
    };

    // Image selection.
    const toggleImage = (uri: string) => {
        setSelectedImages(previous =>
            previous.includes(uri)
                ? previous.filter(item => item !== uri)
                : [...previous, uri],
        );
    };

    // Handle camera/gallery response.
    const handleResponse = (response: ImagePickerResponse) => {
        if (response.didCancel) {
            console.log('User cancelled image picker');
        } else if (response.errorCode) {
            console.log('ImagePicker Error:', response.errorMessage);

            setAlert({
                title: 'Image upload failed',
                message:
                    getApiErrorMessage2(
                        response.errorMessage,
                        'Please try again in a moment.',
                    ) ?? 'Please try again in a moment.',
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

            // Add the selected image without removing previous selections.
            setSelectedImages(previous =>
                previous.includes(asset.uri!)
                    ? previous
                    : [...previous, asset.uri!],
            );
        }
    };

    // Existing upload placeholder.
    const handleUpload = async () => {
        // Keep your existing upload implementation here.
    };

    // Camera.
    const takePhoto = () => {
        launchCamera(
            {
                mediaType: 'photo',
                quality: 0.8,
            },
            handleResponse,
        );
    };

    // Native gallery.
    const openGallery = () => {
        launchImageLibrary(
            {
                mediaType: 'mixed',
                quality: 0.8,
                selectionLimit: 1,
            },
            handleResponse,
        );
    };

    // Return to Recents.
    const goBackToRecent = () => {
        if (selectedAlbum !== 'Recent') {
            selectAlbum('Recent');
        }

        setVisible();
    };

    return (
        <BottomSheetModal
            ref={bottomSheetRef}
            visible={visible}
            onClose={setVisible}
            height="35%"
            backgroundColor="#3a3a3a"
            showCloseButton={false}
            handleClass="bg-white/30 w-12 h-1.5 rounded-full self-center mt-2 mb-4"
            topRadius={44}
            bodyClose={false}
            onHeightChange={setBottomSheetHeight}
        >
            <View className="flex-1 px-2 mt-2">

                {/* EXPANDED GALLERY HEADER */}
                {bottomSheetHeight > 500 ? (
                    <View className="flex-row items-center justify-between px-4 mb-6">

                        <View className="flex-1">
                            <TouchableOpacity
                                className="flex justify-start"
                                onPress={goBackToRecent}
                            >
                                <Ionicons
                                    name="chevron-back"
                                    size={24}
                                    color="#fff"
                                />
                            </TouchableOpacity>
                        </View>

                        <View className="flex-1">
                            <TouchableOpacity
                                className="flex-row items-center justify-start gap-2"
                                onPress={() => setOpenRecent(true)}
                            >
                                <Text
                                    className="text-white/80 text-xl font-bold"
                                    numberOfLines={1}
                                >
                                    {selectedAlbum === 'Recent'
                                        ? 'Recents'
                                        : selectedAlbum}
                                </Text>

                                <Ionicons
                                    name="chevron-down"
                                    size={20}
                                    color="#fff"
                                />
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
                                        <ScrollView
                                            showsVerticalScrollIndicator={false}
                                            contentContainerStyle={styles.albumContent}
                                        >
                                            {/* RECENTS */}
                                            <TouchableOpacity
                                                activeOpacity={0.7}
                                                onPress={() => selectAlbum('Recent')}
                                                style={styles.menuItem}
                                            >
                                                <View style={styles.albumThumbnail}>
                                                    {recentUri ? (
                                                        <Image
                                                            source={{ uri: recentUri }}
                                                            style={styles.thumbnailImage}
                                                        />
                                                    ) : (
                                                        <Ionicons name="images" size={25} color="#888" />
                                                    )}
                                                </View>

                                                <View style={styles.albumInfo}>
                                                    <Text style={styles.albumTitle}>Recents</Text>
                                                    <Text style={styles.albumCount}>
                                                        {images.length} items
                                                    </Text>
                                                </View>

                                                {selectedAlbum === 'Recent' && (
                                                    <Ionicons
                                                        name="checkmark"
                                                        size={25}
                                                        color="#fff"
                                                    />
                                                )}
                                            </TouchableOpacity>

                                            {/* DEVICE ALBUMS */}
                                            {albums.slice(0, showAllAlbums ? albums.length : 6).map(item => (
                                                <TouchableOpacity
                                                    key={item.id ?? item.title}
                                                    activeOpacity={0.7}
                                                    onPress={() => selectAlbum(item.title)}
                                                    style={styles.menuItem}
                                                >
                                                    <View style={styles.albumThumbnail}>
                                                        {albumThumbnails[item.title] ? (
                                                            <Image
                                                                source={{
                                                                    uri: albumThumbnails[item.title],
                                                                }}
                                                                style={styles.thumbnailImage}
                                                            />
                                                        ) : (
                                                            <Ionicons
                                                                name="images-outline"
                                                                size={25}
                                                                color="#888"
                                                            />
                                                        )}
                                                    </View>

                                                    <View style={styles.albumInfo}>
                                                        <Text
                                                            style={styles.albumTitle}
                                                            numberOfLines={1}
                                                        >
                                                            {item.title}
                                                        </Text>

                                                        <Text style={styles.albumCount}>
                                                            {item.count} items
                                                        </Text>
                                                    </View>

                                                    {selectedAlbum === item.title && (
                                                        <Ionicons
                                                            name="checkmark"
                                                            size={25}
                                                            color="#fff"
                                                        />
                                                    )}
                                                </TouchableOpacity>
                                            ))}

                                            {/* MORE APPS */}
                                            <TouchableOpacity
                                                activeOpacity={0.7}
                                                onPress={() => {
                                                    setOpenRecent(false);
                                                    launchImageLibrary(
                                                        {
                                                            mediaType: 'mixed',
                                                            quality: 0.8,
                                                            selectionLimit: 1,
                                                        },
                                                        handleResponse,
                                                    );
                                                }}
                                                style={styles.menuItem}
                                            >
                                                <View style={styles.actionIcon}>
                                                    <Ionicons
                                                        name="folder"
                                                        size={24}
                                                        color="#fff"
                                                    />
                                                </View>

                                                <View style={styles.albumInfo}>
                                                    <Text style={styles.albumTitle}>
                                                        More apps
                                                    </Text>
                                                    <Text style={styles.albumCount}>
                                                        Files, +5
                                                    </Text>
                                                </View>

                                                <Ionicons
                                                    name="caret-forward"
                                                    size={16}
                                                    color="#888"
                                                />
                                            </TouchableOpacity>

                                            {/* SEE MORE */}
                                            <TouchableOpacity
                                                activeOpacity={0.7}
                                                onPress={() => {
                                                    setShowAllAlbums(previous => !previous);
                                                }}
                                                style={styles.menuItem}
                                            >
                                                <View style={styles.seeMoreIcon}>
                                                    <Ionicons
                                                        name="albums-outline"
                                                        size={24}
                                                        color="#fff"
                                                    />
                                                </View>

                                                <View style={styles.albumInfo}>
                                                    <Text style={styles.albumTitle}>
                                                        {showAllAlbums ? 'See less' : 'See more'}
                                                    </Text>
                                                </View>

                                                {showAllAlbums && (
                                                    <Ionicons
                                                        name="chevron-up"
                                                        size={18}
                                                        color="#aaa"
                                                    />
                                                )}
                                            </TouchableOpacity>
                                        </ScrollView>
                                    </View>
                                </View>
                            </Modal>

                        </View>

                        <View className="flex-1" />
                    </View>
                ) : (

                    /* COLLAPSED ATTACHMENT OPTIONS */
                    <View className="flex-row items-center justify-between px-6 mb-8">

                        {/* DOCUMENT */}
                        <View className="flex-1">
                            <TouchableOpacity
                                className="flex items-center justify-start gap-2"
                                onPress={() => {
                                    Alert.alert(
                                        'Documents',
                                        'Connect your document picker to select files.',
                                    );
                                }}
                            >
                                <View className="flex items-center justify-center w-24 h-12 border border-white/20 rounded-full">
                                    <Ionicons
                                        name="attach-sharp"
                                        size={24}
                                        color="#fff"
                                    />
                                </View>

                                <Text className="text-white/80 text-md font-bold">
                                    Document
                                </Text>
                            </TouchableOpacity>
                        </View>

                        {/* GALLERY */}
                        <View className="flex-1">
                            <TouchableOpacity
                                className="flex items-center justify-start gap-2"
                                onPress={openGallery}
                            >
                                <View className="flex items-center justify-center w-24 h-12 border border-white/20 rounded-full">
                                    <Ionicons
                                        name="image"
                                        size={24}
                                        color="#fff"
                                    />
                                </View>

                                <Text className="text-white/80 text-md font-bold">
                                    Gallery
                                </Text>
                            </TouchableOpacity>
                        </View>

                        {/* CAMERA */}
                        <View className="flex-1">
                            <TouchableOpacity
                                className="flex items-center justify-start gap-2"
                                onPress={takePhoto}
                            >
                                <View className="flex items-center justify-center w-24 h-12 border border-white/20 rounded-full">
                                    <Ionicons
                                        name="camera"
                                        size={24}
                                        color="#fff"
                                    />
                                </View>

                                <Text className="text-white/80 text-md font-bold">
                                    Camera
                                </Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                )}

                {/* GALLERY MEDIA */}
                <FlatList
                    data={images}
                    keyExtractor={item => item.node.image.uri}
                    numColumns={3}
                    showsVerticalScrollIndicator={false}
                    onEndReached={loadMoreImages}
                    onEndReachedThreshold={0.5}
                    keyboardShouldPersistTaps="handled"
                    renderItem={({ item }) => {
                        const uri = item.node.image.uri;
                        const selected = selectedImages.includes(uri);
                        const isVideo = item.node.type?.startsWith('video');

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

                                    {/* VIDEO INDICATOR */}
                                    {isVideo && (
                                        <View className="absolute bottom-2 left-2 flex-row items-center">
                                            <Ionicons
                                                name="videocam"
                                                size={16}
                                                color="#fff"
                                            />
                                        </View>
                                    )}

                                    {/* SELECTION INDICATOR */}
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
                                : 'No media found'}
                        </Text>
                    }
                    ListFooterComponent={
                        loadingMore ? (
                            <View className="py-5">
                                <ActivityIndicator color="#fff" />
                            </View>
                        ) : undefined
                    }
                />

                {/* SELECTED MEDIA */}
                {selectedImages.length > 0 && (
                    <TouchableOpacity
                        className="bg-red-600 rounded-xl p-4 my-3"
                        activeOpacity={0.8}
                        onPress={() => {
                            console.log('Selected media:', selectedImages);
                            setVisible();
                        }}
                    >
                        <Text className="text-white text-center font-bold">
                            Send {selectedImages.length}{' '}
                            {selectedImages.length === 1 ? 'item' : 'items'}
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
        position: 'absolute',
        left: '16%',
        right: '5%',
        maxHeight: '70%',
        minWidth: 240,
        paddingVertical: 15,
        borderRadius: 10,
        backgroundColor: '#1c1c1e',
        elevation: 12,
        shadowColor: '#000',
        shadowOffset: {
            width: 0,
            height: 4,
        },
        shadowOpacity: 0.3,
        shadowRadius: 8,
    },

    albumScroll: {
        maxHeight: 450,
    },

    menuItem: {
        minHeight: 60,
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        gap: 20,
    },

    albumContent: {
        paddingHorizontal: 8,
        paddingVertical: 2,
    },

    albumThumbnail: {
        width: 38,
        height: 38,
        borderRadius: 6,
        overflow: 'hidden',
        backgroundColor: '#111',
        alignItems: 'center',
        justifyContent: 'center',
    },

    thumbnailImage: {
        width: '100%',
        height: '100%',
        borderRadius: 6,
    },

    albumInfo: {
        flex: 1,
        justifyContent: 'center',
    },

    albumTitle: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '400',
    },

    albumCount: {
        color: '#92999d',
        fontSize: 15,
        marginTop: 3,
    },

    actionIcon: {
        width: 38,
        height: 38,
        borderRadius: 6,
        backgroundColor: '#3478e5',
        alignItems: 'center',
        justifyContent: 'center',
    },

    seeMoreIcon: {
        width: 38,
        height: 38,
        borderRadius: 6,
        backgroundColor: '#293437',
        alignItems: 'center',
        justifyContent: 'center',
    },

});
