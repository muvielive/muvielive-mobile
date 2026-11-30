import { apiClient } from '../../../api/api-client';
import { ENDPOINTS } from '../../../api/endpoints';
import type { Asset } from 'react-native-image-picker';

import type {
    ProfileResponse,
    ProfileRequest,
    ChangePasswordRequest,
    UserImageResponse,
    RemoveImageRequest,
    ReportUserRequest,
    ReportResponse,
} from './profile.types';

export const ProfileApi = {

    updateProfile: (payload: ProfileRequest) =>
        apiClient.put<ProfileResponse>(ENDPOINTS.ACCOUNT.UPDATE(payload.field_name, payload.field_value), payload),

    changePassword: (payload: ChangePasswordRequest) =>
        apiClient.put<ProfileResponse>(ENDPOINTS.ACCOUNT.CHANGE_PASSWORD, payload),

    getUserImageUrl: (imageName: string) =>
        apiClient.getUri({ url: ENDPOINTS.ACCOUNT.USER_IMAGE(imageName) }),

    uploadUserImage: (imageName: string, image: Asset) => {
        if (!image.uri) {
            throw new Error('The selected image has no file URI.');
        }

        const extension = image.type?.split('/')[1] ?? 'jpg';
        const formData = new FormData();
        formData.append('avatar', {
            uri: image.uri,
            name: image.fileName ?? `${imageName}.${extension}`,
            type: image.type ?? 'image/jpeg',
        });

        return apiClient.post<UserImageResponse>(
            ENDPOINTS.ACCOUNT.UPLOAD_USER_IMAGE(imageName),
            formData,
            { headers: { 'Content-Type': 'multipart/form-data' } },
        );
    },

    removeUserImage: (payload: RemoveImageRequest) =>
        apiClient.put<ProfileResponse>(ENDPOINTS.ACCOUNT.REMOVE_USER_IMAGE(payload.image_name), payload),

    createReport: (payload: ReportUserRequest) =>
        apiClient.post<ReportResponse>(ENDPOINTS.ACCOUNT.REPORT_USER, payload),
};