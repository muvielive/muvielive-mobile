
import React, { useState, useCallback } from 'react';

import {
  ScrollView,
  ScrollViewProps,
  RefreshControl,
} from 'react-native';

import { useQueryClient } from '@tanstack/react-query';

interface GlobalScrollViewProps extends ScrollViewProps {
  refreshEnabled?: boolean;
  onRefresh?: () => Promise<void> | void;
}

export function GlobalScrollView({
  refreshEnabled = true,
  onRefresh,
  children,
  ...props
}: GlobalScrollViewProps) {
  const queryClient = useQueryClient();
  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = useCallback(async () => {
    if (refreshing || !refreshEnabled) return;

    setRefreshing(true);

    try {
      if (onRefresh) {
        await onRefresh();
      } else {
        await queryClient.invalidateQueries({
          refetchType: 'active',
        });
      }
    } finally {
      setRefreshing(false);
    }
  }, [refreshing, refreshEnabled, onRefresh, queryClient]);

  return (
    <ScrollView
      {...props}
      refreshControl={
        refreshEnabled ? (
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor="#EF233C"
            colors={['#EF233C']}
            progressBackgroundColor="#222"
          />
        ) : undefined
      }
    >
      {children}
    </ScrollView>
  );
}
