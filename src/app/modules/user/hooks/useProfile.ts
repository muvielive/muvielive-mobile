import { useMutation } from '@tanstack/react-query';
import { AuthStorage } from '../../../storage/async-storage';
import { useAuthStore } from '../../auth/store/auth.store';
import { ProfileApi } from '../api/profile.api';
import type {
  ReportUserRequest,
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
        const user = { ...data.user, wallet: data.wallet };
        await AuthStorage.persist(
          accessToken,
          refreshToken,
          user,
          data.online_status,
          data.wallet,
        );
        setAuth(accessToken, refreshToken, user, data.online_status, data.wallet);
      }
    },
  });
};

export const useUserImage = (imageName: string) => {
  const avatarUrl = useAuthStore(state => state.user?.avatar_url);

  return {
    uri: avatarUrl || ProfileApi.getUserImageUrl(imageName)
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

        const avatarUrl = response.data.data?.avatar_url?.trim();
        const { user, updateUser } = useAuthStore.getState();

        if (avatarUrl && user) {
          const updatedUser = {
            ...user,
            avatar_url: avatarUrl,
          };

          await AuthStorage.persistUser(updatedUser);
          updateUser(updatedUser);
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

export const useCreateReport = () => {
    return useMutation({
        mutationFn: async (payload: ReportUserRequest) => {
            const response = await ProfileApi.createReport(payload);

            if (!response.data.success || !response.data.data?.id) {
                throw new Error(response.data.message || 'Report creation failed.');
            }

            return response.data.data;
        },
    });
};
