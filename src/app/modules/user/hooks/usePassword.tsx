import { useMutation } from '@tanstack/react-query';
import { ProfileApi } from '../api/profile.api';

export const usePassword = () => {
    return useMutation({
        mutationFn: async ({
            oldPassword,
            newPassword,
        }: {
            oldPassword: string;
            newPassword: string;
        }) => {
            const response = await ProfileApi.changePassword({
                old_password: oldPassword,
                new_password: newPassword,
            });

            if (!response.data.success) {
                throw new Error(response.data.message || 'Password change failed');
            }

            return response.data.data;
        },
    });
};
