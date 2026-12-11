import React from 'react';

import { MovieRow } from '../../movie/components/MovieRow';

import { useFilterMovies } from '../../movie/hooks';
import { HorizontalMovieSkeleton } from '../../../components/ui/loaders/MovieSkeleton';
import { Text, View } from 'react-native';

export function Action() {

    const {
        movies,
        isLoading,
        isError,
    } = useFilterMovies('action', 20);
    return (
        isLoading ?
            <>
                <View className="mb-4 flex-row items-center px-4 mt-6"
                >
                    <Text className="text-3xl font-sf-pro text-white"
                    >
                        Action Movies
                    </Text>

                    <Text className="ml-2 text-4xl text-white">
                        ›
                    </Text>
                </View>
                <HorizontalMovieSkeleton
                    count={5}
                    posterWidth={125}
                    posterHeight={185}
                    showTitle={false}
                />
            </>
            :
            <MovieRow
                title="Action Movies"
                movies={movies}
                isLoading={isLoading}
            />
    )

}