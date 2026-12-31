import { useMutation } from '@tanstack/react-query';
import { SubmitSupportRequest } from '../types/support.types';
import { SupportApi } from '../api/support.api';


export const useSubmitSupport = () => {
    return useMutation({
        mutationFn: async (payload: SubmitSupportRequest) => {
            const response = await SupportApi.submit(payload);

            if (!response.data.success || !response.data.data?.id) {
                throw new Error(response.data.message || 'Support submit failed.');
            }

            return response.data.data;
        },
    });
};
