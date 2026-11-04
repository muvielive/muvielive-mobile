import React, { useState } from 'react';

import {
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  View,
  Text,
  Image,
  Pressable,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { Asset, ImagePickerResponse, launchCamera, launchImageLibrary } from 'react-native-image-picker';
import Share from 'react-native-share';

import Avatar from '../../../../../assets/icons/profile-avatar.jpg';
import ShareLink from '../../../../../assets/icons/share-link.png';

import { useRemoveImage, useUploadUserImage, useUserImage } from '../hooks';
import { TopScreen } from '../../../components/ui/TopScreen';
import BottomSheetModal from '../../../components/ui/BottomSheetModal';
import { useAuthStore } from '../../auth/store/auth.store';
import { fetchImage, getApiErrorMessage, getApiErrorMessage2 } from '../../../lib/utils';
import Alert from '../../../components/ui/Alert';
import { ProfileService } from '../../../../../services/profile.service';

export function ProfilePictureScreen() {
  const user = useAuthStore(state => state.user);
  const accessToken = useAuthStore(state => state.accessToken);
  const [visible, setVisible] = useState(false);
  const [shareVisible, setShareVisible] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);
  const avatar = useUserImage('avatar');
  const [avatarVersion, setAvatarVersion] = useState(0);
  const [active, setActive] = useState('');
  const [removingImage, setRemovingImage] = useState(false);
  const [alert, setAlert] = useState<{ title: string; message: string } | null>(
    null,
  );
  const [alertType, setAlertType] = useState('');

  const [selectedImage, setSelectedImage] = useState<Asset | null>(null);
  const {
    uploadUserImage,
    isLoading,
  } = useUploadUserImage();
  const removeImage = useRemoveImage();

  const handleRemoveImage = async () => {
    setRemovingImage(true);

    try {
      await removeImage.mutateAsync({
        imageName: 'avatar'
      });

      setRemovingImage(false);
    } catch (error: unknown) {
      setAlert({
        title: 'Profile update failed',
        message:
          getApiErrorMessage2(error, 'Please try again in a moment.') ??
          'Please try again in a moment.',
      });

    } finally {
      setRemovingImage(false);
    }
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

      setSelectedImage(asset);
    }
  };

  const handleUpload = async () => {
    if (!selectedImage?.uri || isLoading) {
      return;
    }

    try {
      const res = await uploadUserImage('avatar', selectedImage);

      setSelectedImage(null);
      setAvatarVersion(version => version + 1);
      setImageFailed(false);
      setVisible(false);
    } catch (err) {
      setAlert({
        title: 'Image upload failed',
        message:
          getApiErrorMessage2(err, 'Could not upload your profile picture.') ??
          'Please try again in a moment.',
      });
      setAlertType("error");
    }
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

  const shareMore = async () => {
    const shareOptions = {
      title: 'Share Image',
      message: 'Take a look at this picture!',
      // For files/images, use a local URI or base64 data string
      url: 'http://muvielive.com',
      type: 'image/png',
    };

    try {
      const ShareResponse = await Share.open(shareOptions);
     
      setAlert({
        title: 'Successful',
        message: 'You have successfully shared your profile.',
      });
      setAlertType("success");
    } catch (error) {
      // Handles user canceling the share sheet gracefully
      
      throw new Error("Error sharing: " + error)
    }
  };

  const avatarUri = `${avatar.uri}`;

  return (
    <SafeAreaView className="flex-1 bg-black pt-12">
      <ScrollView showsVerticalScrollIndicator={false}>
        <TopScreen
          title="Profile Picture"
          titlePosition="left"
          rightIcon1="pencil-sharp"
          rightIcon2="arrow-redo"
          showShare={true}
          icon1Click={() => setVisible(true)}
          icon2Click={() => setShareVisible(true)}
          icon1Color={visible ? "#DD171E" : "#fff"}
          icon2Color={shareVisible ? "#DD171E" : "#fff"}
        />
        <View className="flex-1 justify-center items-center h-[400px] min-w-[200px] gap-2 px-4 mt-24">
          {(user?.avatar || avatarVersion > 0) && !imageFailed ?
            <Image
              key={avatarVersion}
              source={{
                ...avatar,
                uri: avatarUri,
                cache: 'reload',
                headers: accessToken
                  ? { Authorization: `Bearer ${accessToken}` }
                  : undefined,
              }}
              resizeMode="cover"
              className="h-full w-full justify-center"
              onError={event => {
                console.error(
                  'Failed to load profile picture',
                  event.nativeEvent.error,
                );
                setImageFailed(true);
              }}
            />
            :
            <Image
              source={Avatar}
              resizeMode="contain"
              className="h-full w-full justify-center"
            />
          }
        </View>
        <BottomSheetModal
          visible={visible}
          onClose={() => setVisible(false)}
          height={`${selectedImage?.uri ? "38%" : "20%"}`}
          backgroundColor="#282626"
          showCloseButton={false}
          spaceDown={60}
        >
          <View className="flex-1 gap-6">
            {selectedImage?.uri && (
              <Image
                source={{ uri: selectedImage.uri }}
                resizeMode="contain"
                className="h-32 w-full self-center"
              />
            )}
            <View className="flex-row items-center justify-between gap-1">
              <Pressable
                onPress={() => {
                  setVisible(false);
                  setSelectedImage(null);
                }}
              >
                <Ionicons name="close" size={24} color="#fff" />
              </Pressable>
              <Text className="text-white text-xl font-bold">Profile Picture</Text>
              <Pressable
                onPress={() => setVisible(false)}
              >
                <Ionicons name="trash" size={24} color="#fff" />
              </Pressable>
            </View>
            <TouchableOpacity
              className="flex-row items-center justify-start gap-4"
              onPress={takePhoto}
              disabled={isLoading}
            >
              <Ionicons name="camera" size={24} color="#fff" />
              <Text className="text-white/80 text-xl font-bold">Camera</Text>
            </TouchableOpacity>
            <TouchableOpacity
              className="flex-row items-center justify-start gap-4"
              onPress={openGallery}
              disabled={isLoading}
            >
              <Ionicons name="image" size={24} color="#fff" />
              <Text className="text-white/80 text-xl font-bold">Gallery</Text>
            </TouchableOpacity>
            {selectedImage && (
              <TouchableOpacity
                className="items-center justify-center rounded-lg bg-[#DD171E] py-3"
                onPress={handleUpload}
                disabled={isLoading}
              >
                <Text className="text-white text-lg font-bold">
                  {isLoading ? 'Uploading...' : 'Upload'}
                </Text>
              </TouchableOpacity>
            )}
          </View>
        </BottomSheetModal>

        <BottomSheetModal
          visible={shareVisible}
          onClose={() => {
            setShareVisible(false);
            setActive('');
          }}
          height="20%"
          backgroundColor="#282626"
          showCloseButton={false}
        >
          <View className="flex-row items-center justify-between gap-3 px-10 mt-6">
            <TouchableOpacity
              className="flex items-center justify-center gap-2"
              onPress={() => { setActive('friends') }}
            >
              <View className={`w-14 h-14 items-center justify-center rounded-full ${active === 'friends' ? 'bg-primary' : 'bg-[#585757]'}`}>
                <Ionicons name="people-outline" size={32} color="#fff" />
              </View>
              <Text className="text-white/80 text-md font-bold">Friends</Text>
            </TouchableOpacity>
            <TouchableOpacity
              className="flex items-center justify-center gap-2"
              onPress={() => { setActive('share') }}
            >
              <View className={`w-14 h-14 items-center justify-center rounded-full ${active === 'share' ? 'bg-primary' : 'bg-[#585757]'}`}>
                <Image
                  source={ShareLink}
                  resizeMode='contain'
                  className="w-7 h-7"
                />
              </View>
              <Text className="text-white/80 text-md font-bold">Share Link</Text>
            </TouchableOpacity>
            <TouchableOpacity
              className="flex items-center justify-center gap-2"
              onPress={() => { setActive('copy') }}
            >
              <View className={`w-14 h-14 items-center justify-center rounded-full ${active === 'copy' ? 'bg-primary' : 'bg-[#585757]'}`}>
                <Ionicons name="link" size={24} color="#fff" />
              </View>
              <Text className="text-white/80 text-md font-bold">Copy Link</Text>
            </TouchableOpacity>
            <TouchableOpacity
              className="flex items-center justify-center gap-2"
              onPress={() => {
                shareMore();
                setActive('more');
              }}
            >
              <View className={`w-14 h-14 items-center justify-center rounded-full ${active === 'more' ? 'bg-primary' : 'bg-[#585757]'}`}>
                <Ionicons name="ellipsis-horizontal" size={24} color="#fff" />
              </View>
              <Text className="text-white/80 text-md font-bold">More</Text>
            </TouchableOpacity>
          </View>
        </BottomSheetModal>
        <Alert
          visible={alert !== null}
          title={alert?.title}
          message={alert?.message}
          type={alertType}
          showConfirm
          onClose={() => setAlert(null)}
          onConfirm={() => setAlert(null)}
        />
      </ScrollView>
    </SafeAreaView>
  );
}
