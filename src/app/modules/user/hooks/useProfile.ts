import { useMutation } from '@tanstack/react-query';
import { AuthStorage } from '../../../storage/async-storage';
import { useAuthStore } from '../../auth/store/auth.store';
import { ProfileApi } from '../api/profile.api';
import type {
    UserData,
    UserImageResponse,
    UseUploadUserImageReturn,
} from '../api/profile.types';
import type { Asset } from 'react-native-image-picker';
import { useState, useCallback } from 'react';

import { getApiErrorMessage } from '../../../lib/utils';

export const useProfile = () => {
    return useMutation({
        mutationFn: async ({
            fieldName,
            fieldValue,
        }: {
            fieldName: 'name' | 'username' | 'gender' | 'who_can_see_dob' | 'dob' 
            | 'home_address' | 'office_address' | 'language' | 'country' | 'city';
            fieldValue: string | Date | null;
        }) => {
            const response = await ProfileApi.updateProfile({
                field_name: fieldName,
                field_value: fieldValue,
            });

            if (!response.data.success) {
                throw new Error(response.data.message || 'Profile update failed');
            }

            return response.data.data;
        },

        onSuccess: async (data: UserData) => {
            const { accessToken, refreshToken, setAuth } = useAuthStore.getState();

            if (accessToken && refreshToken) {
                await AuthStorage.persist(
                    accessToken,
                    refreshToken,
                    data.user,
                    data.wallet,
                );
                setAuth(accessToken, refreshToken, data.user, data.wallet);
            }
        },
    });
};

export const useUserImage = (imageName: string) => {

  return {
    uri: ProfileApi.getUserImageUrl(imageName)
  };
};

export const useUploadUserImage = (): UseUploadUserImageReturn => {
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const uploadUserImage = useCallback(
      async (imageName: string, image: Asset): Promise<UserImageResponse> => {
        setIsLoading(true);
        setError(null);

        try {
          const response = await ProfileApi.uploadUserImage(
            imageName,
            image,
          );

          if (!response.data.success) {
            throw new Error(response.data.message || 'Image upload failed.');
          }

          return response.data;
        } catch (err: unknown) {
          const message = getApiErrorMessage(
            err,
            'Failed to upload user image.',
          );

          setError(message);
          throw err;
        } finally {
          setIsLoading(false);
        }
      },
      [],
    );

    return {
      uploadUserImage,
      isLoading,
      error,
    };
  };

  export const useRemoveImage = () => {
    return useMutation({
        mutationFn: async ({
            imageName,
        }: {
            imageName: string;
        }) => {
            const response = await ProfileApi.removeUserImage({
                image_name: imageName,
            });

            if (!response.data.success) {
                throw new Error(response.data.message || 'Image removal failed');
            }

            return response.data.data;
        },
    });
};
