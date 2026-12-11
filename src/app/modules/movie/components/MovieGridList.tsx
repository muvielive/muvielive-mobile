
import React from 'react';
import {
    FlatList,
    View,
    type ListRenderItem,
} from 'react-native';

import { MovieGrid } from './MovieGrid';
import type { Movie } from '../api/movie.types';

interface MovieGridListProps {
    movies: Movie[];
    onMoviePress?: (movie: Movie) => void;
    refreshing?: boolean;
    onRefresh?: () => void;
    ListEmptyComponent?: React.ReactElement | null;
    contentContainerStyle?: object;
}

export function MovieGridList({
    movies,
    onMoviePress,
    refreshing = false,
    onRefresh,
    ListEmptyComponent,
    contentContainerStyle,
}: MovieGridListProps) {

    const renderItem: ListRenderItem<Movie> = ({ item }) => (
        <MovieGrid
            movie={item}
            onMoviePress={onMoviePress}
        />
    );

    return (
        <FlatList
            data={movies}
            renderItem={renderItem}
            keyExtractor={item => item.id}
            numColumns={3}
            showsVerticalScrollIndicator={false}
            columnWrapperStyle={{
                justifyContent: 'flex-start',
            }}
            // contentContainerStyle={contentContainerStyle}
            contentContainerStyle={{
                paddingHorizontal: 16,
                paddingBottom: 30,
            }}
            refreshing={refreshing}
            onRefresh={onRefresh}
            ListEmptyComponent={ListEmptyComponent ?? undefined}
            initialNumToRender={9}
            maxToRenderPerBatch={9}
            windowSize={7}
            removeClippedSubviews
        />
    );
}
