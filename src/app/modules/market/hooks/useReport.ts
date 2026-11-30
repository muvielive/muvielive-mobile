import { useMutation, useQuery } from '@tanstack/react-query';

import { MarketApi } from '../api/market.api';
import type { CreateReportRequest, EditReportRequest, Report, ReportFilters, ReportsData } from '../api/market.types';

export const useCreateReport = () => {
    return useMutation({
        mutationFn: async (payload: CreateReportRequest) => {
            const response = await MarketApi.createReport(payload);

            if (!response.data.success || !response.data.data?.id) {
                throw new Error(response.data.message || 'Report creation failed.');
            }

            return response.data.data;
        },
    });
};

export const useEditReport = () => {
    return useMutation({
        mutationFn: async (payload: EditReportRequest) => {
            const response = await MarketApi.editReport(payload);

            if (!response.data.success || !response.data.data?.id) {
                throw new Error(response.data.message || 'Report update failed.');
            }

            return response.data.data;
        },
    });
};

export const useOwnedReports = (page = 1, size = 20,) => {
    const query = useQuery({
        queryKey: ['market-owned-reports', page, size],

        queryFn: async () => {
            const response = await MarketApi.ownedReports({ page, size });

            if (!response.data.success) {
                throw new Error(response.data.message || 'Failed to load reports.');
            }

            const items = response.data.data.items;

            return items;
        },

        staleTime: 1000 * 60 * 5,

        placeholderData: (previousData) => previousData,
    });

    return {
        reports: query.data ?? [],

        isLoading: query.isLoading,
        isFetching: query.isFetching,
        isError: query.isError,
        error: query.error,

        refetch: query.refetch,
        isRefetching: query.isRefetching
    };
};

export const useOwnedReport = (reportId: string) => {
    const query = useQuery({
        queryKey: ['market-owned-report', reportId],

        queryFn: async () => {
            const response = await MarketApi.ownedReport(reportId);

            if (!response.data.success) {
                throw new Error(response.data.message || 'Failed to load report details.');
            }

            const report = response.data.data;


            return report;
        },

        staleTime: 1000 * 60 * 5,

        placeholderData: (previousData) => previousData,
    });

    return {
        report: query.data,

        isLoading2: query.isLoading,
        isFetching2: query.isFetching,
        isError2: query.isError,
        error2: query.error,

        refetch: query.refetch,
        isRefetching: query.isRefetching
    };
};

export const useReport = (reportId: string) => {
    const query = useQuery({
        queryKey: ['market-report', reportId],

        queryFn: async () => {
            const response = await MarketApi.report(reportId);

            if (!response.data.success) {
                throw new Error(response.data.message || 'Failed to load report details.');
            }

            const report = response.data.data;


            return report;
        },

        staleTime: 1000 * 60 * 5,

        placeholderData: (previousData) => previousData,
    });

    return {
        report: query.data,

        isLoading2: query.isLoading,
        isFetching2: query.isFetching,
        isError2: query.isError,
        error2: query.error,

        refetch: query.refetch,
        isRefetching: query.isRefetching
    };
};

export const useDeleteReport = () => {
    return useMutation({
        mutationFn: async ({
            reportId,
        }: {
            reportId: string;
        }) => {
            const response = await MarketApi.deleteReport(reportId);

            if (!response.data.success) {
                throw new Error(response.data.message || 'Failed to delete marketplace report');
            }

            return response.data.data;
        },
    });
};
